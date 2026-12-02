import { Suspense, lazy, type ComponentType, type LazyExoticComponent } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { LoadingScreen } from "@/components/common/LoadingScreen"
import { MainLayout } from "@/components/layout/MainLayout"
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute"
import { RoleGuard } from "@/features/auth/components/RoleGuard"
import { GuestGuard } from "@/features/auth/components/GuestGuard"
import { PublicRouteGuard } from "@/features/auth/components/PublicRouteGuard"
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser"

function lazyPage<K extends string, P = object>(
  factory: () => Promise<{ [Key in K]: ComponentType<P> }>,
  exportName: K
): LazyExoticComponent<ComponentType<P>> {
  return lazy(() => factory().then((mod) => ({ default: mod[exportName] })))
}

// Layouts & role-specific guards loaded on demand
const DashboardLayout = lazyPage(
  () => import("@/components/layout/DashboardLayout"),
  "DashboardLayout"
)
const TeacherOnboardingLayout = lazyPage(
  () => import("@/components/layout/TeacherOnboardingLayout"),
  "TeacherOnboardingLayout"
)
const TeacherOnboardingGuard = lazyPage(
  () => import("@/features/auth/components/TeacherOnboardingGuard"),
  "TeacherOnboardingGuard"
)

// Public & Auth Pages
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

// Checkout Pages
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

// Student Portal Pages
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

// Shared User Finance & Account Pages
const UserWalletPage = lazyPage(
  () => import("@/features/wallet/pages/UserWalletPage"),
  "UserWalletPage"
)
const UserBankDetailsPage = lazyPage(
  () => import("@/features/bank-details/pages/UserBankDetailsPage"),
  "UserBankDetailsPage"
)
const ChangePasswordPage = lazyPage(
  () => import("@/features/profile/pages/ChangePasswordPage"),
  "ChangePasswordPage"
)

// Teacher Onboarding & Studio Pages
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

// Admin Console Pages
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

// Real-Time AI Interview Studio Pages
const InterviewLandingPage = lazyPage(
  () => import("@/features/interview/pages/InterviewLandingPage"),
  "InterviewLandingPage"
)
const InterviewSetupPage = lazyPage(
  () => import("@/features/interview/pages/InterviewSetupPage"),
  "InterviewSetupPage"
)
const InterviewRoomPage = lazyPage(
  () => import("@/features/interview/pages/InterviewRoomPage"),
  "InterviewRoomPage"
)
const InterviewCompletedPage = lazyPage(
  () => import("@/features/interview/pages/InterviewCompletedPage"),
  "InterviewCompletedPage"
)

// System Pages
const NotFoundPage = lazyPage(() => import("@/pages/NotFound"), "NotFoundPage")
const UnauthorizedPage = lazyPage(() => import("@/pages/Unauthorized"), "UnauthorizedPage")

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
      {/* 1. Public Pages (Accessible to Guests & Students, strictly guarded from Teachers & Admins) */}
      <Route element={<PublicRouteGuard />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<PublicCoursesPage />} />
          <Route path="/courses/:slug" element={<PublicCourseDetailPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/teachers" element={<TeachersPage />} />
          <Route path="/certificates/:code" element={<CertificateViewPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />

          {/* 2. Guest-Only Auth Routes (Redirects to active dashboard if already logged in) */}
          <Route element={<GuestGuard />}>
            {/* Student Auth Routes */}
            <Route path="/signin" element={<SigninPage role="student" />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage role="student" />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage role="student" />} />
            <Route path="/reset-password" element={<ResetPasswordPage role="student" />} />

            {/* Teacher Auth Routes */}
            <Route path="/teachers/signin" element={<SigninPage role="teacher" />} />
            <Route path="/teachers/signup" element={<SignupPage />} />
            <Route path="/teachers/verify-otp" element={<VerifyOtpPage role="teacher" />} />
            <Route path="/teachers/forgot-password" element={<ForgotPasswordPage role="teacher" />} />
            <Route path="/teachers/reset-password" element={<ResetPasswordPage role="teacher" />} />

            {/* Admin Signin Routes */}
            <Route path="/admin/signin" element={<SigninPage role="admin" />} />
          </Route>
        </Route>
      </Route>

      {/* 2.1 Protected Student Course Checkout (Restricted strictly to Student Role) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard allowedRoles={["student"]} />}>
          <Route element={<MainLayout />}>
            <Route path="/courses/:slug/checkout" element={<CourseCheckoutPage />} />
            <Route path="/courses/:slug/checkout/success" element={<CourseCheckoutSuccessPage />} />
            <Route path="/courses/:slug/checkout/failed" element={<CourseCheckoutFailedPage />} />
            <Route path="/checkout/:slug" element={<CourseCheckoutPage />} />
            <Route path="/checkout/:slug/success" element={<CourseCheckoutSuccessPage />} />
            <Route path="/checkout/:slug/failed" element={<CourseCheckoutFailedPage />} />
          </Route>
        </Route>
      </Route>


      {/* 3. Protected Student Portal Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard allowedRoles={["student"]} />}>
          <Route path="/students/dashboard" element={<DashboardLayout role="student" />}>
            <Route index element={<StudentDashboardPage />} />
          </Route>
          <Route path="/students/courses" element={<DashboardLayout role="student" />}>
            <Route index element={<StudentCoursesPage />} />
            <Route path=":slug" element={<CourseClassroomPage />} />
          </Route>
          <Route path="/students/lectures" element={<DashboardLayout role="student" />}>
            <Route index element={<StudentLecturesPage />} />
            <Route path=":id" element={<StudentLectureDetailPage />} />
          </Route>
          <Route path="/students/profile" element={<DashboardLayout role="student" />}>
            <Route index element={<StudentProfilePage />} />
          </Route>
          <Route path="/students/wallet" element={<DashboardLayout role="student" />}>
            <Route index element={<UserWalletPage />} />
          </Route>
          <Route path="/students/bank-details" element={<DashboardLayout role="student" />}>
            <Route index element={<UserBankDetailsPage />} />
          </Route>
          <Route path="/students/password" element={<DashboardLayout role="student" />}>
            <Route index element={<ChangePasswordPage role="student" />} />
          </Route>

          {/* 3.1 Distraction-free Live Classroom Player */}
          <Route path="/learn/:slug" element={<CourseClassroomPage />} />
          <Route path="/classroom/:slug" element={<CourseClassroomPage />} />

          {/* Aliases for student dashboard & courses */}
          <Route path="/student/dashboard" element={<Navigate to="/students/dashboard" replace />} />
          <Route path="/dashboard" element={<Navigate to="/students/dashboard" replace />} />
          <Route path="/my-courses" element={<Navigate to="/students/courses" replace />} />
          <Route path="/my-learning" element={<Navigate to="/students/courses" replace />} />
          <Route path="/student/courses" element={<Navigate to="/students/courses" replace />} />
          <Route path="/profile" element={<Navigate to="/students/profile" replace />} />
          <Route path="/student/profile" element={<Navigate to="/students/profile" replace />} />
          <Route path="/student/wallet" element={<Navigate to="/students/wallet" replace />} />
          <Route path="/students/wallets" element={<Navigate to="/students/wallet" replace />} />
          <Route path="/student/wallets" element={<Navigate to="/students/wallet" replace />} />
          <Route path="/wallet" element={<Navigate to="/students/wallet" replace />} />
          <Route path="/student/bank-details" element={<Navigate to="/students/bank-details" replace />} />
          <Route path="/students/banks" element={<Navigate to="/students/bank-details" replace />} />
          <Route path="/student/banks" element={<Navigate to="/students/bank-details" replace />} />
          <Route path="/students/profile/password" element={<Navigate to="/students/password" replace />} />
          <Route path="/student/password" element={<Navigate to="/students/password" replace />} />
          <Route path="/password" element={<Navigate to="/students/password" replace />} />
          <Route path="/students/interviews" element={<Navigate to="/students/dashboard" replace />} />
          <Route path="/students/my-interviews" element={<Navigate to="/students/dashboard" replace />} />
        </Route>
      </Route>

      {/* 4. Protected Teacher Portal & Progressive Onboarding Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard allowedRoles={["teacher"]} />}>
          <Route element={<TeacherOnboardingGuard />}>
            {/* 4.1 Focused Onboarding Flow (No Sidebar, Step Stepper) */}
            <Route path="/teachers/onboarding" element={<TeacherOnboardingLayout />}>
              <Route index element={<Navigate to="/teachers/onboarding/profile" replace />} />
              <Route path="profile" element={<TeacherOnboardingProfilePage />} />
              <Route path="review" element={<TeacherApplicationReviewPage />} />
              <Route path="interview" element={<TeacherInterviewVettingPage />} />
              <Route path="bank-details" element={<TeacherOnboardingBankDetailsPage />} />
              <Route path="payout" element={<TeacherOnboardingBankDetailsPage />} />
            </Route>

            {/* 4.2 Standard Creator Studio Portal (Full Sidebar, Unlocked after Onboarding) */}
            <Route path="/teachers/dashboard" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherDashboardPage />} />
            </Route>
            <Route path="/teachers/courses" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherCoursesPage />} />
              <Route path=":id" element={<TeacherCourseDetailPage />} />
              <Route path=":id/curriculum" element={<TeacherCurriculumPage />} />
            </Route>
            <Route path="/teachers/lectures" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherLecturesPage />} />
              <Route path=":id" element={<TeacherLectureDetailPage />} />
            </Route>
            <Route path="/teacher/lectures" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherLecturesPage />} />
              <Route path=":id" element={<TeacherLectureDetailPage />} />
            </Route>
            <Route path="/teachers/enrollments" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherEnrollmentsPage />} />
              <Route path=":id" element={<TeacherEnrollmentDetailPage />} />
            </Route>
            <Route path="/teacher/enrollments" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherEnrollmentsPage />} />
              <Route path=":id" element={<TeacherEnrollmentDetailPage />} />
            </Route>
            <Route path="/teachers/coupons" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherCouponsPage />} />
              <Route path=":id" element={<TeacherCouponDetailPage />} />
            </Route>
            <Route path="/teacher/coupons" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherCouponsPage />} />
              <Route path=":id" element={<TeacherCouponDetailPage />} />
            </Route>
            <Route path="/teachers/wallet" element={<DashboardLayout role="teacher" />}>
              <Route index element={<UserWalletPage />} />
            </Route>
            <Route path="/teachers/profile" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherProfilePage />} />
            </Route>
            <Route path="/teachers/bank-details" element={<DashboardLayout role="teacher" />}>
              <Route index element={<UserBankDetailsPage />} />
            </Route>
            <Route path="/teachers/password" element={<DashboardLayout role="teacher" />}>
              <Route index element={<ChangePasswordPage role="teacher" />} />
            </Route>
            <Route path="/teachers/plans" element={<DashboardLayout role="teacher" />}>
              <Route index element={<TeacherPlansPage />} />
              <Route path="browse" element={<TeacherPlansBrowsePage />} />
              <Route path="checkout" element={<TeacherPlanCheckoutPage />} />
              <Route path="success" element={<TeacherPlanSuccessPage />} />
              <Route path="failed" element={<TeacherPlanFailedPage />} />
            </Route>

            {/* Aliases for teacher routes */}
            <Route path="/teachers/interviews" element={<Navigate to="/teachers/dashboard" replace />} />
            <Route path="/teacher/dashboard" element={<Navigate to="/teachers/dashboard" replace />} />
            <Route path="/teacher/courses" element={<Navigate to="/teachers/courses" replace />} />
            <Route path="/courses/teacher" element={<Navigate to="/teachers/courses" replace />} />
            <Route path="/courses/teachers" element={<Navigate to="/teachers/courses" replace />} />
            <Route path="/teacher/enrollments" element={<Navigate to="/teachers/enrollments" replace />} />
            <Route path="/teacher/enrollment" element={<Navigate to="/teachers/enrollments" replace />} />
            <Route path="/teachers/enrollment" element={<Navigate to="/teachers/enrollments" replace />} />
            <Route path="/teacher/students" element={<Navigate to="/teachers/enrollments" replace />} />
            <Route path="/teachers/students" element={<Navigate to="/teachers/enrollments" replace />} />
            <Route path="/teacher/wallet" element={<Navigate to="/teachers/wallet" replace />} />
            <Route path="/teachers/wallets" element={<Navigate to="/teachers/wallet" replace />} />
            <Route path="/teacher/wallets" element={<Navigate to="/teachers/wallet" replace />} />
            <Route path="/teachers/earnings" element={<Navigate to="/teachers/wallet" replace />} />
            <Route path="/teachers/payouts" element={<Navigate to="/teachers/wallet" replace />} />
            <Route path="/teacher/payouts" element={<Navigate to="/teachers/wallet" replace />} />
            <Route path="/teacher/profile" element={<Navigate to="/teachers/profile" replace />} />
            <Route path="/teacher/bank-details" element={<Navigate to="/teachers/bank-details" replace />} />
            <Route path="/teachers/banks" element={<Navigate to="/teachers/bank-details" replace />} />
            <Route path="/teacher/banks" element={<Navigate to="/teachers/bank-details" replace />} />
            <Route path="/teacher/onboarding" element={<Navigate to="/teachers/onboarding/profile" replace />} />
            <Route path="/teachers/profile/password" element={<Navigate to="/teachers/password" replace />} />
            <Route path="/teacher/password" element={<Navigate to="/teachers/password" replace />} />
            <Route path="/teacher/plans" element={<Navigate to="/teachers/plans" replace />} />
            <Route path="/teacher/plans/browse" element={<Navigate to="/teachers/plans/browse" replace />} />
            <Route path="/teacher/plans/checkout" element={<Navigate to="/teachers/plans/checkout" replace />} />
            <Route path="/teacher/plans/success" element={<Navigate to="/teachers/plans/success" replace />} />
            <Route path="/teacher/plans/failed" element={<Navigate to="/teachers/plans/failed" replace />} />
            <Route path="/teachers/billing" element={<Navigate to="/teachers/plans" replace />} />
            <Route path="/teachers/my-interviews" element={<Navigate to="/teachers/dashboard" replace />} />
            <Route path="/teacher/interviews" element={<Navigate to="/teachers/dashboard" replace />} />
            <Route path="/teacher/coupons" element={<Navigate to="/teachers/coupons" replace />} />
            <Route path="/teacher/coupon" element={<Navigate to="/teachers/coupons" replace />} />
            <Route path="/teachers/coupon" element={<Navigate to="/teachers/coupons" replace />} />
          </Route>
        </Route>
      </Route>


      {/* 5. Protected Admin Portal Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard allowedRoles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminDashboardPage />} />
          </Route>
          <Route path="/admin/profile" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminProfilePage />} />
          </Route>
          <Route path="/admin/password" element={<DashboardLayout role="admin" />}>
            <Route index element={<ChangePasswordPage role="admin" />} />
          </Route>
          <Route path="/admin/teachers" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminTeachersPage />} />
            <Route path=":id" element={<AdminUserDetailPage />} />
          </Route>
          <Route path="/admin/users" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminStudentsPage />} />
            <Route path=":id" element={<AdminUserDetailPage />} />
          </Route>
          <Route path="/admin/wallets" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminWalletsPage />} />
          </Route>
          <Route path="/admin/payouts" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminPayoutsPage />} />
          </Route>
          <Route path="/admin/bank-details" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminBanksPage />} />
            <Route path=":id" element={<AdminBankDetailPage />} />
          </Route>
          <Route path="/admin/courses" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminCoursesPage />} />
            <Route path=":id" element={<AdminCourseDetailPage />} />
          </Route>
          <Route path="/admin/lectures" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminLecturesPage />} />
            <Route path=":id" element={<AdminLectureDetailPage />} />
          </Route>
          <Route path="/admin/notes" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminNotesPage />} />
          </Route>
          <Route path="/admin/homework" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminHomeworkPage />} />
          </Route>
          <Route path="/admin/enrollments" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminEnrollmentsPage />} />
          </Route>
          <Route path="/admin/plans" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminPlansPage />} />
            <Route path="new" element={<AdminPlanFormPage />} />
            <Route path=":id" element={<AdminPlanDetailsPage />} />
            <Route path=":id/edit" element={<AdminPlanFormPage />} />
          </Route>
          <Route path="/admin/subscriptions" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminSubscriptionsPage />} />
            <Route path=":id" element={<AdminSubscriptionDetailPage />} />
          </Route>
          <Route path="/admin/coupons" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminCouponsPage />} />
          </Route>
          <Route path="/admin/offers" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminOffersPage />} />
          </Route>
          <Route path="/admin/categories" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminCategoriesPage />} />
          </Route>
          <Route path="/admin/ai-config" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminAIConfigPage />} />
          </Route>
          <Route path="/admin/interviews" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminInterviewsPage />} />
            <Route path=":id" element={<AdminInterviewDetailPage />} />
          </Route>
          <Route path="/admin/enrollment" element={<Navigate to="/admin/enrollments" replace />} />
          <Route path="/admin/coupon" element={<Navigate to="/admin/coupons" replace />} />
          <Route path="/admin/teacher-coupons" element={<Navigate to="/admin/coupons" replace />} />
          <Route path="/admin/wallet" element={<Navigate to="/admin/wallets" replace />} />
          <Route path="/admin/payout" element={<Navigate to="/admin/payouts" replace />} />
          <Route path="/admin/banks" element={<Navigate to="/admin/bank-details" replace />} />
          <Route path="/admin/profile/password" element={<Navigate to="/admin/password" replace />} />
          <Route path="/admin/promos" element={<Navigate to="/admin/offers" replace />} />
          <Route path="/admin/offer" element={<Navigate to="/admin/offers" replace />} />
          <Route path="/admin/students" element={<Navigate to="/admin/users" replace />} />
          <Route path="/admin/course" element={<Navigate to="/admin/courses" replace />} />
          <Route path="/courses/admin" element={<Navigate to="/admin/courses" replace />} />
          <Route path="/admin/lecture-notes" element={<Navigate to="/admin/notes" replace />} />
          <Route path="/admin/materials" element={<Navigate to="/admin/notes" replace />} />

        </Route>
      </Route>

      {/* 6. Candidate Real-Time AI Interview Studio Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/interview/:sessionId" element={<InterviewLandingPage />} />
        <Route path="/interview/:sessionId/setup" element={<InterviewSetupPage />} />
        <Route path="/interview/:sessionId/room" element={<InterviewRoomPage />} />
        <Route path="/interview/:sessionId/completed" element={<CandidateDossierWrapper />} />
        <Route path="/interviews/my-interviews" element={<RoleBasedInterviewRedirect />} />
        <Route path="/interviews" element={<RoleBasedInterviewRedirect />} />
      </Route>

      {/* 7. Fallback 404 Route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  )
}

function CandidateDossierWrapper() {
  const { data: user } = useCurrentUser();
  const role =
    user?.role === "ADMIN" || user?.role === "admin"
      ? "admin"
      : user?.role === "TEACHER" || user?.role === "teacher"
      ? "teacher"
      : "student";

  return (
    <DashboardLayout role={role}>
      <InterviewCompletedPage />
    </DashboardLayout>
  );
}

function RoleBasedInterviewRedirect() {
  const { data: user } = useCurrentUser();
  if (user?.role === "TEACHER" || user?.role === "teacher") {
    return <Navigate to="/teachers/dashboard" replace />;
  }
  if (user?.role === "ADMIN" || user?.role === "admin") {
    return <Navigate to="/admin/interviews" replace />;
  }
  return <Navigate to="/students/dashboard" replace />;
}

export default AppRoutes
