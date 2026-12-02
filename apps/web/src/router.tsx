import { Suspense } from "react"
import { useRoutes } from "react-router-dom"
import { LoadingScreen } from "@/components/common/LoadingScreen"
import { lazyPage } from "@/routes/lazy-page"
import { publicRoutes } from "@/routes/public.routes"
import { studentRoutes } from "@/routes/student.routes"
import { teacherRoutes } from "@/routes/teacher.routes"
import { adminRoutes } from "@/routes/admin.routes"
import { interviewRoutes } from "@/routes/interview.routes"

const NotFoundPage = lazyPage(() => import("@/pages/NotFound"), "NotFoundPage")

const appRouteObjects = [
  ...publicRoutes,
  ...studentRoutes,
  ...teacherRoutes,
  ...adminRoutes,
  ...interviewRoutes,
  { path: "*", element: <NotFoundPage /> },
]

export function AppRoutes() {
  const element = useRoutes(appRouteObjects)

  return <Suspense fallback={<LoadingScreen />}>{element}</Suspense>
}

export default AppRoutes
