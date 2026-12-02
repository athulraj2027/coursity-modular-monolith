import type { RouteObject } from "react-router-dom"
import { MainLayout } from "@/components/layout/MainLayout"
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute"
import { RoleGuard } from "@/features/auth/components/RoleGuard"
import { lazyPage } from "./lazy-page"
import { createRedirectRoutes, type RedirectAlias } from "./redirects"
import {
  ChangePasswordPage,
  DashboardLayout,
  UserBankDetailsPage,
  UserWalletPage,
} from "./shared-pages"

const CourseCheckoutPage = lazyPage(
  () => import("@/features/enrollment/pages/CourseCheckoutPage"),
  "CourseCheckoutPage"
)
const CourseCheckoutSuccessPage = lazyPage(
  () => import("@/features/enrollment/pages/CourseCheckoutSuccessPage"),
  "CourseCheckoutSuccessPage"
)
const CourseCheckoutFailedPage = lazyPage(
  () => import("@/features/enrollment/pages/CourseCheckoutFailedPage"),
  "CourseCheckoutFailedPage"
)
const StudentDashboardPage = lazyPage(
  () => import("@/features/dashboard/pages/StudentDashboard"),
  "StudentDashboardPage"
)
const StudentCoursesPage = lazyPage(
  () => import("@/features/enrollment/pages/StudentCoursesPage"),
  "StudentCoursesPage"
)
const CourseClassroomPage = lazyPage(
  () => import("@/features/enrollment/pages/CourseClassroomPage"),
  "CourseClassroomPage"
)
const StudentLecturesPage = lazyPage(
  () => import("@/features/lecture/pages/StudentLecturesPage"),
  "StudentLecturesPage"
)
const StudentLectureDetailPage = lazyPage(
  () => import("@/features/lecture/pages/StudentLectureDetailPage"),
  "StudentLectureDetailPage"
)
const StudentProfilePage = lazyPage(
  () => import("@/features/profile/pages/StudentProfile"),
  "StudentProfilePage"
)

const STUDENT_REDIRECTS: RedirectAlias[] = [
  ["/student/dashboard", "/students/dashboard"],
  ["/dashboard", "/students/dashboard"],
  ["/my-courses", "/students/courses"],
  ["/my-learning", "/students/courses"],
  ["/student/courses", "/students/courses"],
  ["/profile", "/students/profile"],
  ["/student/profile", "/students/profile"],
  ["/student/wallet", "/students/wallet"],
  ["/students/wallets", "/students/wallet"],
  ["/student/wallets", "/students/wallet"],
  ["/wallet", "/students/wallet"],
  ["/student/bank-details", "/students/bank-details"],
  ["/students/banks", "/students/bank-details"],
  ["/student/banks", "/students/bank-details"],
  ["/students/profile/password", "/students/password"],
  ["/student/password", "/students/password"],
  ["/password", "/students/password"],
  ["/students/interviews", "/students/dashboard"],
  ["/students/my-interviews", "/students/dashboard"],
]

export const studentRoutes: RouteObject[] = [
  // Student Course Checkout
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleGuard allowedRoles={["student"]} />,
        children: [
          {
            element: <MainLayout />,
            children: [
              { path: "/courses/:slug/checkout", element: <CourseCheckoutPage /> },
              { path: "/courses/:slug/checkout/success", element: <CourseCheckoutSuccessPage /> },
              { path: "/courses/:slug/checkout/failed", element: <CourseCheckoutFailedPage /> },
              { path: "/checkout/:slug", element: <CourseCheckoutPage /> },
              { path: "/checkout/:slug/success", element: <CourseCheckoutSuccessPage /> },
              { path: "/checkout/:slug/failed", element: <CourseCheckoutFailedPage /> },
            ],
          },
        ],
      },
    ],
  },
  // Student Portal & Classroom
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleGuard allowedRoles={["student"]} />,
        children: [
          {
            path: "/students/dashboard",
            element: <DashboardLayout role="student" />,
            children: [{ index: true, element: <StudentDashboardPage /> }],
          },
          {
            path: "/students/courses",
            element: <DashboardLayout role="student" />,
            children: [
              { index: true, element: <StudentCoursesPage /> },
              { path: ":slug", element: <CourseClassroomPage /> },
            ],
          },
          {
            path: "/students/lectures",
            element: <DashboardLayout role="student" />,
            children: [
              { index: true, element: <StudentLecturesPage /> },
              { path: ":id", element: <StudentLectureDetailPage /> },
            ],
          },
          {
            path: "/students/profile",
            element: <DashboardLayout role="student" />,
            children: [{ index: true, element: <StudentProfilePage /> }],
          },
          {
            path: "/students/wallet",
            element: <DashboardLayout role="student" />,
            children: [{ index: true, element: <UserWalletPage /> }],
          },
          {
            path: "/students/bank-details",
            element: <DashboardLayout role="student" />,
            children: [{ index: true, element: <UserBankDetailsPage /> }],
          },
          {
            path: "/students/password",
            element: <DashboardLayout role="student" />,
            children: [{ index: true, element: <ChangePasswordPage role="student" /> }],
          },
          { path: "/learn/:slug", element: <CourseClassroomPage /> },
          { path: "/classroom/:slug", element: <CourseClassroomPage /> },
          ...createRedirectRoutes(STUDENT_REDIRECTS),
        ],
      },
    ],
  },
]
