import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { userApi } from "../api/user.api"
import type { GetUsersParams, ApprovalStatus } from "../types/user-management.types"
import { toast } from "@/lib/toast"

export const USER_QUERY_KEY = ["admin-users"] as const
export const ADMIN_ANALYTICS_QUERY_KEY = ["admin-analytics"] as const

export function useUsers(params: GetUsersParams = {}) {
  return useQuery({
    queryKey: [
      ...USER_QUERY_KEY,
      {
        role: params.role,
        page: params.page,
        limit: params.limit,
        search: params.search || "",
        authProvider: params.authProvider || "all",
        isApproved: params.isApproved === undefined ? "all" : params.isApproved,
        approvalStatus: params.approvalStatus || "all",
        isBlocked: params.isBlocked === undefined ? "all" : params.isBlocked,
        sortBy: params.sortBy || "createdAt",
        sortOrder: params.sortOrder || "desc",
      },
    ],
    queryFn: ({ signal }) => userApi.getUsers(params, signal),
  })
}

export function useAdminAnalytics() {
  return useQuery({
    queryKey: ADMIN_ANALYTICS_QUERY_KEY,
    queryFn: ({ signal }) => userApi.getAdminAnalytics(signal),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

export function useUser(id: string) {
  return useQuery({
    queryKey: [...USER_QUERY_KEY, "detail", id],
    queryFn: ({ signal }) => userApi.getUserById(id, signal),
    enabled: !!id,
  })
}

export function useBlockUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: { id: string; isBlocked?: boolean } | string) => {
      const userId = typeof payload === "string" ? payload : payload.id
      const blockedStatus = typeof payload === "object" ? payload.isBlocked : undefined
      return userApi.blockUser(userId, blockedStatus)
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ADMIN_ANALYTICS_QUERY_KEY })
      toast.success(res?.message || "User status updated successfully")
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update user block status")
    },
  })
}

export function useApproveTeacher() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      payload:
        | {
            id: string
            approvalStatus?: ApprovalStatus
            isApproved?: boolean
            rejectionReason?: string | null
          }
        | string
    ) => {
      if (typeof payload === "string") {
        return userApi.approveTeacher(payload, true)
      }
      const { id, ...data } = payload
      return userApi.approveTeacher(id, data)
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ADMIN_ANALYTICS_QUERY_KEY })
      queryClient.invalidateQueries({ queryKey: ["user-profile"] })
      queryClient.invalidateQueries({ queryKey: ["currentUser"] })
      toast.success(res?.message || "Teacher verification status updated successfully")
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update teacher verification status")
    },
  })
}
