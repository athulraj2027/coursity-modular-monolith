import { Suspense, lazy } from "react"
import { BrowserRouter } from "react-router-dom"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/lib/query-client"
import { env } from "@/lib/env"
import { ThemeProvider } from "@/context/theme-context"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { ThemedToastContainer } from "@/components/common/ThemedToastContainer"
import { AppRoutes } from "./router"

const ReactQueryDevtools =
  import.meta.env.DEV && env.VITE_ENABLE_DEVTOOLS
    ? lazy(() =>
        import("@tanstack/react-query-devtools").then((mod) => ({
          default: mod.ReactQueryDevtools,
        }))
      )
    : null

export function App() {
  return (
    <ErrorBoundary fullScreen>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="dark">
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
          <ThemedToastContainer />
        </ThemeProvider>
        {ReactQueryDevtools && (
          <Suspense fallback={null}>
            <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
          </Suspense>
        )}
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App
