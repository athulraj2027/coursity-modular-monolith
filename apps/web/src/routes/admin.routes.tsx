import type { RouteObject } from "react-router-dom"
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute"
import { RoleGuard } from "@/features/auth/components/RoleGuard"
import { lazyPage } from "./lazy-page"
import { createRedirectRoutes, type RedirectAlias } from "./redirects"
import { ChangePasswordPage, DashboardLayout } from "./shared-pages"

const AdminDashboardPage = lazyPage(
  () => import("@/features/dashboard/pages/AdminDashboard"),
  "AdminDashboardPage"
)
const AdminTeachersPage = lazyPage(
  () => import("@/features/dashboard/pages/AdminTeachers"),
  "AdminTeachersPage"
)
const AdminStudentsPage = lazyPage(
  () => import("@/features/dashboard/pages/AdminStudents"),
  "AdminStudentsPage"
)
const AdminUserDetailPage = lazyPage(
  () => import("@/features/dashboard/pages/AdminUserDetailPage"),
  "AdminUserDetailPage"
)
const AdminProfilePage = lazyPage(
  () => import("@/features/profile/pages/AdminProfilePage"),
  "AdminProfilePage"
)
const AdminWalletsPage = lazyPage(
  () => import("@/features/wallet/pages/AdminWalletsPage"),
  "AdminWalletsPage"
)
const AdminPayoutsPage = lazyPage(
  () => import("@/features/wallet/pages/AdminPayoutsPage"),
  "AdminPayoutsPage"
)
const AdminBanksPage = lazyPage(
  () => import("@/features/bank-details/pages/AdminBanksPage"),
  "AdminBanksPage"
)
const AdminBankDetailPage = lazyPage(
  () => import("@/features/bank-details/pages/AdminBankDetailPage"),
  "AdminBankDetailPage"
)
const AdminCoursesPage = lazyPage(
  () => import("@/features/course/pages/AdminCoursesPage"),
  "AdminCoursesPage"
)
const AdminCourseDetailPage = lazyPage(
  () => import("@/features/course/pages/AdminCourseDetailPage"),
  "AdminCourseDetailPage"
)
const AdminLecturesPage = lazyPage(
  () => import("@/features/lecture/pages/AdminLecturesPage"),
  "AdminLecturesPage"
)
const AdminLectureDetailPage = lazyPage(
  () => import("@/features/lecture/pages/AdminLectureDetailPage"),
  "AdminLectureDetailPage"
)
const AdminNotesPage = lazyPage(
  () => import("@/features/note/pages/AdminNotesPage"),
  "AdminNotesPage"
)
const AdminHomeworkPage = lazyPage(
  () => import("@/features/homework/pages/AdminHomeworkPage"),
  "AdminHomeworkPage"
)
const AdminEnrollmentsPage = lazyPage(
  () => import("@/features/enrollment/pages/AdminEnrollmentsPage"),
  "AdminEnrollmentsPage"
)
const AdminPlansPage = lazyPage(
  () => import("@/features/plans/pages/AdminPlansPage"),
  "AdminPlansPage"
)
const AdminPlanDetailsPage = lazyPage(
  () => import("@/features/plans/pages/AdminPlanDetailsPage"),
  "AdminPlanDetailsPage"
)
const AdminPlanFormPage = lazyPage(
  () => import("@/features/plans/pages/AdminPlanFormPage"),
  "AdminPlanFormPage"
)
const AdminSubscriptionsPage = lazyPage(
  () => import("@/features/plans/pages/AdminSubscriptionsPage"),
  "AdminSubscriptionsPage"
)
const AdminSubscriptionDetailPage = lazyPage(
  () => import("@/features/plans/pages/AdminSubscriptionDetailPage"),
  "AdminSubscriptionDetailPage"
)
const AdminCouponsPage = lazyPage(
  () => import("@/features/coupons/pages/AdminCouponsPage"),
  "AdminCouponsPage"
)
const AdminOffersPage = lazyPage(
  () => import("@/features/offers/pages/AdminOffersPage"),
  "AdminOffersPage"
)
const AdminCategoriesPage = lazyPage(
  () => import("@/features/categories/pages/AdminCategoriesPage"),
  "AdminCategoriesPage"
)
const AdminAIConfigPage = lazyPage(
  () => import("@/features/ai-config/pages/AdminAIConfigPage"),
  "AdminAIConfigPage"
)
const AdminInterviewsPage = lazyPage(
  () => import("@/features/interview/pages/AdminInterviewsPage"),
  "AdminInterviewsPage"
)
const AdminInterviewDetailPage = lazyPage(
  () => import("@/features/interview/pages/AdminInterviewDetailPage"),
  "AdminInterviewDetailPage"
)

const ADMIN_REDIRECTS: RedirectAlias[] = [
  ["/admin/enrollment", "/admin/enrollments"],
  ["/admin/coupon", "/admin/coupons"],
  ["/admin/teacher-coupons", "/admin/coupons"],
  ["/admin/wallet", "/admin/wallets"],
  ["/admin/payout", "/admin/payouts"],
  ["/admin/banks", "/admin/bank-details"],
  ["/admin/profile/password", "/admin/password"],
  ["/admin/promos", "/admin/offers"],
  ["/admin/offer", "/admin/offers"],
  ["/admin/students", "/admin/users"],
  ["/admin/course", "/admin/courses"],
  ["/courses/admin", "/admin/courses"],
  ["/admin/lecture-notes", "/admin/notes"],
  ["/admin/materials", "/admin/notes"],
]

export const adminRoutes: RouteObject[] = [
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleGuard allowedRoles={["admin"]} />,
        children: [
          {
            path: "/admin/dashboard",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminDashboardPage /> }],
          },
          {
            path: "/admin/profile",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminProfilePage /> }],
          },
          {
            path: "/admin/password",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <ChangePasswordPage role="admin" /> }],
          },
          {
            path: "/admin/teachers",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminTeachersPage /> },
              { path: ":id", element: <AdminUserDetailPage /> },
            ],
          },
          {
            path: "/admin/users",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminStudentsPage /> },
              { path: ":id", element: <AdminUserDetailPage /> },
            ],
          },
          {
            path: "/admin/wallets",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminWalletsPage /> }],
          },
          {
            path: "/admin/payouts",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminPayoutsPage /> }],
          },
          {
            path: "/admin/bank-details",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminBanksPage /> },
              { path: ":id", element: <AdminBankDetailPage /> },
            ],
          },
          {
            path: "/admin/courses",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminCoursesPage /> },
              { path: ":id", element: <AdminCourseDetailPage /> },
            ],
          },
          {
            path: "/admin/lectures",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminLecturesPage /> },
              { path: ":id", element: <AdminLectureDetailPage /> },
            ],
          },
          {
            path: "/admin/notes",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminNotesPage /> }],
          },
          {
            path: "/admin/homework",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminHomeworkPage /> }],
          },
          {
            path: "/admin/enrollments",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminEnrollmentsPage /> }],
          },
          {
            path: "/admin/plans",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminPlansPage /> },
              { path: "new", element: <AdminPlanFormPage /> },
              { path: ":id", element: <AdminPlanDetailsPage /> },
              { path: ":id/edit", element: <AdminPlanFormPage /> },
            ],
          },
          {
            path: "/admin/subscriptions",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminSubscriptionsPage /> },
              { path: ":id", element: <AdminSubscriptionDetailPage /> },
            ],
          },
          {
            path: "/admin/coupons",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminCouponsPage /> }],
          },
          {
            path: "/admin/offers",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminOffersPage /> }],
          },
          {
            path: "/admin/categories",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminCategoriesPage /> }],
          },
          {
            path: "/admin/ai-config",
            element: <DashboardLayout role="admin" />,
            children: [{ index: true, element: <AdminAIConfigPage /> }],
          },
          {
            path: "/admin/interviews",
            element: <DashboardLayout role="admin" />,
            children: [
              { index: true, element: <AdminInterviewsPage /> },
              { path: ":id", element: <AdminInterviewDetailPage /> },
            ],
          },
          ...createRedirectRoutes(ADMIN_REDIRECTS),
        ],
      },
    ],
  },
]
