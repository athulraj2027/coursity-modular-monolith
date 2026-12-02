export const AUTH_API_ROUTES = {
  SIGNIN: "/auth/signin",
  SIGNUP: "/auth/signup",
  LOGOUT: "/auth/logout",
  VERIFY_OTP: "/auth/verify-otp",
  RESEND_OTP: "/auth/resend-otp",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  ME: "/auth/me",
  REFRESH: "/auth/refresh",
  GOOGLE: "/auth/google",
  GOOGLE_CALLBACK: "/auth/google/callback",
} as const

export const CURRENT_USER_QUERY_KEY = ["currentUser"] as const
