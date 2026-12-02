import { Navigate } from "react-router-dom"
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser"
import { lazyPage } from "./lazy-page"
import { DashboardLayout } from "./shared-pages"

const InterviewCompletedPage = lazyPage(
  () => import("@/features/interview/pages/InterviewCompletedPage"),
  "InterviewCompletedPage"
)

export function CandidateDossierWrapper() {
  const { data: user } = useCurrentUser()
  const role =
    user?.role === "ADMIN" || user?.role === "admin"
      ? "admin"
      : user?.role === "TEACHER" || user?.role === "teacher"
      ? "teacher"
      : "student"

  return (
    <DashboardLayout role={role}>
      <InterviewCompletedPage />
    </DashboardLayout>
  )
}

export function RoleBasedInterviewRedirect() {
  const { data: user } = useCurrentUser()
  if (user?.role === "TEACHER" || user?.role === "teacher") {
    return <Navigate to="/teachers/dashboard" replace />
  }
  if (user?.role === "ADMIN" || user?.role === "admin") {
    return <Navigate to="/admin/interviews" replace />
  }
  return <Navigate to="/students/dashboard" replace />
}
