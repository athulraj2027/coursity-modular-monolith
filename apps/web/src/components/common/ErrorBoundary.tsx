import React from "react"
import { AlertTriangle, Home, RefreshCw, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  resetKey?: string | number
  fullScreen?: boolean
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

function isChunkLoadError(error: Error | null): boolean {
  if (!error) return false
  const message = error.message.toLowerCase()
  return (
    error.name === "ChunkLoadError" ||
    message.includes("failed to fetch dynamically imported module") ||
    message.includes("importing a module script failed") ||
    message.includes("loading chunk")
  )
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary] Uncaught render error:", error, errorInfo)
    }
    this.props.onError?.(error, errorInfo)
  }

  override componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null })
  }

  private handleReload = (): void => {
    window.location.reload()
  }

  override render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children
    }

    if (this.props.fallback) {
      return this.props.fallback
    }

    const chunkError = isChunkLoadError(this.state.error)

    return (
      <div
        className={
          this.props.fullScreen
            ? "min-h-screen w-full flex items-center justify-center px-4 py-12 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white"
            : "min-h-[60vh] w-full flex items-center justify-center px-4 py-12"
        }
      >
        <div className="max-w-md w-full text-center space-y-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 p-8 shadow-sm">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#F42A18]/10 border border-[#F42A18]/20 flex items-center justify-center text-[#F42A18]">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold tracking-widest uppercase text-[#F42A18] bg-[#F42A18]/10 px-3 py-1 rounded-full border border-[#F42A18]/20">
              {chunkError ? "Update Available" : "Something Went Wrong"}
            </span>
            <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
              {chunkError ? "A newer version is available" : "Unexpected Page Error"}
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {chunkError
                ? "The application was updated while you were browsing. Please reload the page to fetch the latest assets."
                : "An unexpected error occurred while rendering this view. You can retry or return to the home page."}
            </p>
            {import.meta.env.DEV && this.state.error?.message && (
              <p className="mt-2 rounded-lg bg-neutral-100 dark:bg-neutral-950 px-3 py-2 text-left font-mono text-xs text-rose-500 break-words">
                {this.state.error.message}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {chunkError ? (
              <Button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto bg-[#F42A18] hover:bg-[#d92211] text-white rounded-xl cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                <span>Reload Page</span>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={this.handleReset}
                className="w-full sm:w-auto bg-[#F42A18] hover:bg-[#d92211] text-white rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                <span>Try Again</span>
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                window.location.assign("/")
              }}
              className="w-full sm:w-auto rounded-xl border-neutral-200 dark:border-neutral-800 cursor-pointer"
            >
              <Home className="w-4 h-4 mr-2" />
              <span>Go Home</span>
            </Button>
          </div>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
