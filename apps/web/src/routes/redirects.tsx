import { Navigate, type RouteObject } from "react-router-dom"

export type RedirectAlias = readonly [from: string, to: string]

export function createRedirectRoutes(aliases: ReadonlyArray<RedirectAlias>): RouteObject[] {
  return aliases.map(([from, to]) => ({
    path: from,
    element: <Navigate to={to} replace />,
  }))
}
