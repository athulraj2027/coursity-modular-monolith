import React, { Suspense } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { LoadingScreen } from "@/components/common/LoadingScreen"
import { Navbar } from "./Navbar"

export const MainLayout: React.FC = () => {
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 dark:bg-black dark:text-neutral-100">
      <Navbar />
      <main className="flex-1">
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<LoadingScreen fullScreen={false} />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  )
}
