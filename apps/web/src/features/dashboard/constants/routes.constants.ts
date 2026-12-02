/**
 * API route definitions for dashboard and user management features.
 */

export const USER_API_ROUTES = {
  BASE: "/users",
  LIST: (queryString?: string): string =>
    queryString ? `/users?${queryString}` : "/users",
  ANALYTICS: "/users/analytics",
  BY_ID: (id: string): string => `/users/${id}`,
  BLOCK: (id: string): string => `/users/${id}/block`,
  APPROVE: (id: string): string => `/users/${id}/approve`,
} as const

export const DASHBOARD_API_ROUTES = {
  USERS: USER_API_ROUTES,
} as const

export default DASHBOARD_API_ROUTES
