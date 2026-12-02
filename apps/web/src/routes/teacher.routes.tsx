import { Navigate, type RouteObject } from "react-router-dom"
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

const TeacherOnboardingLayout = lazyPage(
  () => import("@/components/layout/TeacherOnboardingLayout"),
  "TeacherOnboardingLayout"
)
const TeacherOnboardingGuard = lazyPage(
  () => import("@/features/auth/components/TeacherOnboardingGuard"),
  "TeacherOnboardingGuard"
)

const TeacherOnboardingProfilePage = lazyPage(
  () => import("@/features/profile/pages/TeacherOnboardingProfilePage"),
  "TeacherOnboardingProfilePage"
)
const TeacherApplicationReviewPage = lazyPage(
  () => import("@/features/profile/pages/TeacherApplicationReviewPage"),
  "TeacherApplicationReviewPage"
)
const TeacherInterviewVettingPage = lazyPage(
  () => import("@/features/profile/pages/TeacherInterviewVettingPage"),
  "TeacherInterviewVettingPage"
)
const TeacherOnboardingBankDetailsPage = lazyPage(
  () => import("@/features/profile/pages/TeacherOnboardingBankDetailsPage"),
  "TeacherOnboardingBankDetailsPage"
)
const TeacherDashboardPage = lazyPage(
  () => import("@/features/dashboard/pages/TeacherDashboard"),
  "TeacherDashboardPage"
)
const TeacherProfilePage = lazyPage(
  () => import("@/features/profile/pages/TeacherProfile"),
  "TeacherProfilePage"
)
const TeacherCoursesPage = lazyPage(
  () => import("@/features/course/pages/TeacherCoursesPage"),
  "TeacherCoursesPage"
)
const TeacherCourseDetailPage = lazyPage(
  () => import("@/features/course/pages/TeacherCourseDetailPage"),
  "TeacherCourseDetailPage"
)
const TeacherCurriculumPage = lazyPage(
  () => import("@/features/course/pages/TeacherCurriculumPage"),
  "TeacherCurriculumPage"
)
const TeacherLecturesPage = lazyPage(
  () => import("@/features/lecture/pages/TeacherLecturesPage"),
  "TeacherLecturesPage"
)
const TeacherLectureDetailPage = lazyPage(
  () => import("@/features/lecture/pages/TeacherLectureDetailPage"),
  "TeacherLectureDetailPage"
)
const TeacherEnrollmentsPage = lazyPage(
  () => import("@/features/enrollment/pages/TeacherEnrollmentsPage"),
  "TeacherEnrollmentsPage"
)
const TeacherEnrollmentDetailPage = lazyPage(
  () => import("@/features/enrollment/pages/TeacherEnrollmentDetailPage"),
  "TeacherEnrollmentDetailPage"
)
const TeacherCouponsPage = lazyPage(
  () => import("@/features/coupons/pages/TeacherCouponsPage"),
  "TeacherCouponsPage"
)
const TeacherCouponDetailPage = lazyPage(
  () => import("@/features/coupons/pages/TeacherCouponDetailPage"),
  "TeacherCouponDetailPage"
)
const TeacherPlansPage = lazyPage(
  () => import("@/features/plans/pages/TeacherPlansPage"),
  "TeacherPlansPage"
)
const TeacherPlansBrowsePage = lazyPage(
  () => import("@/features/plans/pages/TeacherPlansBrowsePage"),
  "TeacherPlansBrowsePage"
)
const TeacherPlanCheckoutPage = lazyPage(
  () => import("@/features/plans/pages/TeacherPlanCheckoutPage"),
  "TeacherPlanCheckoutPage"
)
const TeacherPlanSuccessPage = lazyPage(
  () => import("@/features/plans/pages/TeacherPlanSuccessPage"),
  "TeacherPlanSuccessPage"
)
const TeacherPlanFailedPage = lazyPage(
  () => import("@/features/plans/pages/TeacherPlanFailedPage"),
  "TeacherPlanFailedPage"
)

const TEACHER_REDIRECTS: RedirectAlias[] = [
  ["/teachers/interviews", "/teachers/dashboard"],
  ["/teacher/dashboard", "/teachers/dashboard"],
  ["/teacher/courses", "/teachers/courses"],
  ["/courses/teacher", "/teachers/courses"],
  ["/courses/teachers", "/teachers/courses"],
  ["/teacher/enrollment", "/teachers/enrollments"],
  ["/teachers/enrollment", "/teachers/enrollments"],
  ["/teacher/students", "/teachers/enrollments"],
  ["/teachers/students", "/teachers/enrollments"],
  ["/teacher/wallet", "/teachers/wallet"],
  ["/teachers/wallets", "/teachers/wallet"],
  ["/teacher/wallets", "/teachers/wallet"],
  ["/teachers/earnings", "/teachers/wallet"],
  ["/teachers/payouts", "/teachers/wallet"],
  ["/teacher/payouts", "/teachers/wallet"],
  ["/teacher/profile", "/teachers/profile"],
  ["/teacher/bank-details", "/teachers/bank-details"],
  ["/teachers/banks", "/teachers/bank-details"],
  ["/teacher/banks", "/teachers/bank-details"],
  ["/teacher/onboarding", "/teachers/onboarding/profile"],
  ["/teachers/profile/password", "/teachers/password"],
  ["/teacher/password", "/teachers/password"],
  ["/teacher/plans", "/teachers/plans"],
  ["/teacher/plans/browse", "/teachers/plans/browse"],
  ["/teacher/plans/checkout", "/teachers/plans/checkout"],
  ["/teacher/plans/success", "/teachers/plans/success"],
  ["/teacher/plans/failed", "/teachers/plans/failed"],
  ["/teachers/billing", "/teachers/plans"],
  ["/teachers/my-interviews", "/teachers/dashboard"],
  ["/teacher/interviews", "/teachers/dashboard"],
  ["/teacher/coupon", "/teachers/coupons"],
  ["/teachers/coupon", "/teachers/coupons"],
]

export const teacherRoutes: RouteObject[] = [
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleGuard allowedRoles={["teacher"]} />,
        children: [
          {
            element: <TeacherOnboardingGuard />,
            children: [
              // Focused Onboarding Flow
              {
                path: "/teachers/onboarding",
                element: <TeacherOnboardingLayout />,
                children: [
                  { index: true, element: <Navigate to="/teachers/onboarding/profile" replace /> },
                  { path: "profile", element: <TeacherOnboardingProfilePage /> },
                  { path: "review", element: <TeacherApplicationReviewPage /> },
                  { path: "interview", element: <TeacherInterviewVettingPage /> },
                  { path: "bank-details", element: <TeacherOnboardingBankDetailsPage /> },
                  { path: "payout", element: <TeacherOnboardingBankDetailsPage /> },
                ],
              },
              // Creator Studio Portal
              {
                path: "/teachers/dashboard",
                element: <DashboardLayout role="teacher" />,
                children: [{ index: true, element: <TeacherDashboardPage /> }],
              },
              {
                path: "/teachers/courses",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherCoursesPage /> },
                  { path: ":id", element: <TeacherCourseDetailPage /> },
                  { path: ":id/curriculum", element: <TeacherCurriculumPage /> },
                ],
              },
              {
                path: "/teachers/lectures",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherLecturesPage /> },
                  { path: ":id", element: <TeacherLectureDetailPage /> },
                ],
              },
              {
                path: "/teacher/lectures",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherLecturesPage /> },
                  { path: ":id", element: <TeacherLectureDetailPage /> },
                ],
              },
              {
                path: "/teachers/enrollments",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherEnrollmentsPage /> },
                  { path: ":id", element: <TeacherEnrollmentDetailPage /> },
                ],
              },
              {
                path: "/teacher/enrollments",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherEnrollmentsPage /> },
                  { path: ":id", element: <TeacherEnrollmentDetailPage /> },
                ],
              },
              {
                path: "/teachers/coupons",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherCouponsPage /> },
                  { path: ":id", element: <TeacherCouponDetailPage /> },
                ],
              },
              {
                path: "/teacher/coupons",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherCouponsPage /> },
                  { path: ":id", element: <TeacherCouponDetailPage /> },
                ],
              },
              {
                path: "/teachers/wallet",
                element: <DashboardLayout role="teacher" />,
                children: [{ index: true, element: <UserWalletPage /> }],
              },
              {
                path: "/teachers/profile",
                element: <DashboardLayout role="teacher" />,
                children: [{ index: true, element: <TeacherProfilePage /> }],
              },
              {
                path: "/teachers/bank-details",
                element: <DashboardLayout role="teacher" />,
                children: [{ index: true, element: <UserBankDetailsPage /> }],
              },
              {
                path: "/teachers/password",
                element: <DashboardLayout role="teacher" />,
                children: [{ index: true, element: <ChangePasswordPage role="teacher" /> }],
              },
              {
                path: "/teachers/plans",
                element: <DashboardLayout role="teacher" />,
                children: [
                  { index: true, element: <TeacherPlansPage /> },
                  { path: "browse", element: <TeacherPlansBrowsePage /> },
                  { path: "checkout", element: <TeacherPlanCheckoutPage /> },
                  { path: "success", element: <TeacherPlanSuccessPage /> },
                  { path: "failed", element: <TeacherPlanFailedPage /> },
                ],
              },
              ...createRedirectRoutes(TEACHER_REDIRECTS),
            ],
          },
        ],
      },
    ],
  },
]
