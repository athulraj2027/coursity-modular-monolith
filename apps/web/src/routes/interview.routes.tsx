import type { RouteObject } from "react-router-dom"
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute"
import { lazyPage } from "./lazy-page"
import { CandidateDossierWrapper, RoleBasedInterviewRedirect } from "./interview-wrappers"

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

export const interviewRoutes: RouteObject[] = [
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/interview/:sessionId", element: <InterviewLandingPage /> },
      { path: "/interview/:sessionId/setup", element: <InterviewSetupPage /> },
      { path: "/interview/:sessionId/room", element: <InterviewRoomPage /> },
      { path: "/interview/:sessionId/completed", element: <CandidateDossierWrapper /> },
      { path: "/interviews/my-interviews", element: <RoleBasedInterviewRedirect /> },
      { path: "/interviews", element: <RoleBasedInterviewRedirect /> },
    ],
  },
]
