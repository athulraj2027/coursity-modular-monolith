import { env } from "./env"
import { queryClient } from "./query-client"
import { toast } from "./toast"
import { AUTH_API_ROUTES, CURRENT_USER_QUERY_KEY } from "@/constants/auth"

const API_BASE_URL = env.VITE_API_URL

export class ApiError<T = unknown> extends Error {
  public status: number
  public data?: T

  constructor(message: string, status: number, data?: T) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

export interface ApiClientOptions extends RequestInit {
  /**
   * Optional custom idempotency key to prevent duplicate requests.
   * If not provided for mutating methods (POST, PUT, PATCH, DELETE),
   * a unique UUID will be automatically generated.
   */
  idempotencyKey?: string
  /**
   * Set to true to disable automatic Idempotency-Key generation on mutations.
   */
  skipIdempotency?: boolean
  /**
   * Request timeout in milliseconds (defaults to 30000ms). Set to 0 to disable.
   */
  timeoutMs?: number
  /**
   * Internal flag to avoid infinite refresh retry loops.
   */
  _retry?: boolean
}

const DEFAULT_REQUEST_TIMEOUT_MS = 30_000

function createRequestSignal(
  callerSignal?: AbortSignal | null,
  timeoutMs: number = DEFAULT_REQUEST_TIMEOUT_MS
): {
  signal: AbortSignal | undefined
  didTimeout: () => boolean
  cleanup: () => void
} {
  let timedOut = false

  if (!callerSignal && timeoutMs <= 0) {
    return { signal: undefined, didTimeout: () => false, cleanup: () => {} }
  }

  const controller = new AbortController()
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const onCallerAbort = () => {
    controller.abort(callerSignal?.reason)
  }

  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort(callerSignal.reason)
    } else {
      callerSignal.addEventListener("abort", onCallerAbort, { once: true })
    }
  }

  if (timeoutMs > 0) {
    timeoutId = setTimeout(() => {
      timedOut = true
      controller.abort(new DOMException("Request timed out", "TimeoutError"))
    }, timeoutMs)
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId)
      }
      if (callerSignal) {
        callerSignal.removeEventListener("abort", onCallerAbort)
      }
    },
  }
}

/**
 * Generates a unique UUID v4 for request idempotency.
 */
export function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// Single active refresh promise to deduplicate concurrent 401 refresh requests
let activeRefreshPromise: Promise<boolean> | null = null

type RefreshStateListener = (isRefreshing: boolean) => void
const refreshListeners = new Set<RefreshStateListener>()

/**
 * Subscribes to changes in the active token refresh state.
 */
export function onTokenRefreshStateChange(listener: RefreshStateListener): () => void {
  refreshListeners.add(listener)
  return () => {
    refreshListeners.delete(listener)
  }
}

function notifyRefreshState(isRefreshing: boolean) {
  refreshListeners.forEach((listener) => {
    try {
      listener(isRefreshing)
    } catch {
      // ignore
    }
  })
}

/**
 * Checks if a token refresh network request is currently active.
 */
export function isTokenRefreshing(): boolean {
  return activeRefreshPromise !== null
}

/**
 * Attempts to refresh the session via the backend /auth/refresh endpoint using HTTP-only cookies.
 * Deduplicates concurrent calls so only one refresh network request occurs.
 */
export async function refreshAccessToken(): Promise<boolean> {
  if (activeRefreshPromise) {
    return activeRefreshPromise
  }

  notifyRefreshState(true)

  activeRefreshPromise = (async () => {
    try {
      const refreshUrl = `${API_BASE_URL}/auth/refresh`
      const response = await fetch(refreshUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}), // Backend automatically reads req.cookies.refreshToken
        credentials: "include",   // Transmits refreshToken cookie and receives new Set-Cookie headers
      })

      const success = response.ok
      if (success) {
        // Automatically sync current user in TanStack Query
        queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY })
      }
      return success
    } catch {
      return false
    } finally {
      activeRefreshPromise = null
      notifyRefreshState(false)
    }
  })()

  return activeRefreshPromise
}

// Routes where 401 should NOT trigger a token refresh
const AUTH_ENDPOINTS = [
  AUTH_API_ROUTES.SIGNIN,
  AUTH_API_ROUTES.SIGNUP,
  AUTH_API_ROUTES.REFRESH,
  AUTH_API_ROUTES.LOGOUT,
  AUTH_API_ROUTES.VERIFY_OTP,
  AUTH_API_ROUTES.RESEND_OTP,
  AUTH_API_ROUTES.FORGOT_PASSWORD,
  AUTH_API_ROUTES.RESET_PASSWORD,
]

function handleAuthFailure(errorMessage?: string, isBlocked?: boolean) {
  if (typeof window === "undefined") return

  // 1. Wipe client-side storage & TanStack Query auth cache
  try {
    localStorage.removeItem("user")
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    queryClient.setQueryData(CURRENT_USER_QUERY_KEY, null)
  } catch {
    // ignore
  }

  // 2. Show toast if blocked
  if (isBlocked) {
    toast.error(errorMessage || "Your account has been blocked. Please contact support.")
  }

  // Note: Route protection and smooth redirects are handled declaratively by React Router guards (ProtectedRoute / RoleGuard)
}


export async function apiClient<T>(
  endpoint: string,
  options: ApiClientOptions = {}
): Promise<T> {
  const {
    idempotencyKey,
    skipIdempotency,
    timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
    _retry,
    headers: rawHeaders,
    signal: callerSignal,
    ...fetchOptions
  } = options
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`

  const headers = new Headers(rawHeaders || {})
  if (!headers.has("Content-Type") && !(fetchOptions.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }

  // Inject Idempotency-Key for mutating requests (POST, PUT, PATCH, DELETE)
  const method = (fetchOptions.method || "GET").toUpperCase()
  const isMutating = ["POST", "PUT", "PATCH", "DELETE"].includes(method)

  if (isMutating && !skipIdempotency) {
    if (idempotencyKey) {
      headers.set("Idempotency-Key", idempotencyKey)
    } else if (!headers.has("Idempotency-Key") && !headers.has("x-idempotency-key")) {
      headers.set("Idempotency-Key", generateIdempotencyKey())
    }
  }

  const { signal, didTimeout, cleanup } = createRequestSignal(callerSignal, timeoutMs)

  let response: Response
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers,
      signal,
      credentials: "include", // For session / httpOnly cookies
    })
  } catch (networkErr: unknown) {
    if (didTimeout()) {
      throw new ApiError("Request timed out. Please try again.", 408, networkErr)
    }
    if (
      callerSignal?.aborted ||
      (networkErr instanceof DOMException && networkErr.name === "AbortError")
    ) {
      throw networkErr
    }
    throw new ApiError(
      "Unable to connect to the server. Please ensure the backend is running.",
      0,
      networkErr
    )
  } finally {
    cleanup()
  }

  // Check for 401 Unauthorized to trigger automatic cookie token refresh and retry
  const isAuthEndpoint = AUTH_ENDPOINTS.some((authPath) => endpoint.includes(authPath))
  if (response.status === 401 && !_retry && !isAuthEndpoint) {
    const success = await refreshAccessToken()

    if (success) {
      // Retry original request — browser automatically sends the new accessToken cookie
      return apiClient<T>(endpoint, {
        ...options,
        _retry: true,
        headers,
      })
    }
  }

  const contentType = response.headers.get("content-type")
  const responseData: unknown =
    contentType && contentType.includes("application/json")
      ? await response.json()
      : await response.text()

  if (!response.ok) {
    let errorMessage = ""

    const errorData = responseData as {
      errors?: Array<string | { message?: string; msg?: string }>
      message?: string
      error?: string
    } | null

    // 1. If backend returns an array of field errors, concatenate them
    if (errorData?.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
      const fieldMessages = errorData.errors
        .map((err) => (typeof err === "string" ? err : err.message || err.msg))
        .filter(Boolean)

      if (fieldMessages.length > 0) {
        errorMessage = fieldMessages.join(". ")
      }
    }

    // 2. Fall back to responseData.message or responseData.error
    if (!errorMessage) {
      errorMessage =
        errorData?.message ||
        errorData?.error ||
        `Request failed with status ${response.status}`
    }

    // Sanitize any raw database or internal trace messages if they leak
    if (
      typeof errorMessage === "string" &&
      (errorMessage.includes("Invalid `this.prisma") ||
        errorMessage.includes("PrismaClient") ||
        errorMessage.includes("invocation in") ||
        errorMessage.includes("does not exist"))
    ) {
      errorMessage = "A server configuration error occurred. Please try again later."
    }

    // 3. If unauthenticated (401 with failed refresh) or forbidden/blocked (403), remove auth state & redirect from protected routes
    const isBlocked =
      response.status === 403 &&
      (typeof errorMessage === "string" && errorMessage.toLowerCase().includes("block"))

    if ((response.status === 401 && !isAuthEndpoint) || isBlocked) {
      handleAuthFailure(errorMessage, isBlocked)
    }

    throw new ApiError(errorMessage, response.status, responseData)
  }

  return responseData as T
}

export default apiClient

