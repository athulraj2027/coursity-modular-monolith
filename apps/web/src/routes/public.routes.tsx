import type { RouteObject } from "react-router-dom"
import { MainLayout } from "@/components/layout/MainLayout"
import { PublicRouteGuard } from "@/features/auth/components/PublicRouteGuard"
import { GuestGuard } from "@/features/auth/components/GuestGuard"
import { lazyPage } from "./lazy-page"

const HomePage = lazyPage(() => import("@/features/home/pages/Home"), "HomePage")
const TeachersPage = lazyPage(() => import("@/features/teachers/pages/Teachers"), "TeachersPage")
const PublicCoursesPage = lazyPage(
  () => import("@/features/course/pages/PublicCoursesPage"),
  "PublicCoursesPage"
)
const PublicCourseDetailPage = lazyPage(
  () => import("@/features/course/pages/PublicCourseDetailPage"),
  "PublicCourseDetailPage"
)
const WishlistPage = lazyPage(
  () => import("@/features/wishlist/pages/WishlistPage"),
  "WishlistPage"
)
const CertificateViewPage = lazyPage(
  () => import("@/features/enrollment/pages/CertificateViewPage"),
  "CertificateViewPage"
)
const UnauthorizedPage = lazyPage(() => import("@/pages/Unauthorized"), "UnauthorizedPage")

const SigninPage = lazyPage(() => import("@/features/auth/pages/Signin"), "SigninPage")
const SignupPage = lazyPage(() => import("@/features/auth/pages/Signup"), "SignupPage")
const VerifyOtpPage = lazyPage(() => import("@/features/auth/pages/VerifyOtp"), "VerifyOtpPage")
const ForgotPasswordPage = lazyPage(
  () => import("@/features/auth/pages/ForgotPassword"),
  "ForgotPasswordPage"
)
const ResetPasswordPage = lazyPage(
  () => import("@/features/auth/pages/ResetPassword"),
  "ResetPasswordPage"
)
const AuthCallbackPage = lazyPage(
  () => import("@/features/auth/pages/AuthCallback"),
  "AuthCallbackPage"
)

export const publicRoutes: RouteObject[] = [
  {
    element: <PublicRouteGuard />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: "/", element: <HomePage /> },
          { path: "/courses", element: <PublicCoursesPage /> },
          { path: "/courses/:slug", element: <PublicCourseDetailPage /> },
          { path: "/wishlist", element: <WishlistPage /> },
          { path: "/teachers", element: <TeachersPage /> },
          { path: "/certificates/:code", element: <CertificateViewPage /> },
          { path: "/unauthorized", element: <UnauthorizedPage /> },
          { path: "/auth/callback", element: <AuthCallbackPage /> },
          {
            element: <GuestGuard />,
            children: [
              // Student Auth Routes
              { path: "/signin", element: <SigninPage role="student" /> },
              { path: "/signup", element: <SignupPage /> },
              { path: "/verify-otp", element: <VerifyOtpPage role="student" /> },
              { path: "/forgot-password", element: <ForgotPasswordPage role="student" /> },
              { path: "/reset-password", element: <ResetPasswordPage role="student" /> },

              // Teacher Auth Routes
              { path: "/teachers/signin", element: <SigninPage role="teacher" /> },
              { path: "/teachers/signup", element: <SignupPage /> },
              { path: "/teachers/verify-otp", element: <VerifyOtpPage role="teacher" /> },
              { path: "/teachers/forgot-password", element: <ForgotPasswordPage role="teacher" /> },
              { path: "/teachers/reset-password", element: <ResetPasswordPage role="teacher" /> },

              // Admin Signin Route
              { path: "/admin/signin", element: <SigninPage role="admin" /> },
            ],
          },
        ],
      },
    ],
  },
]
