import { lazyPage } from "./lazy-page"

export const DashboardLayout = lazyPage(
  () => import("@/components/layout/DashboardLayout"),
  "DashboardLayout"
)

export const UserWalletPage = lazyPage(
  () => import("@/features/wallet/pages/UserWalletPage"),
  "UserWalletPage"
)

export const UserBankDetailsPage = lazyPage(
  () => import("@/features/bank-details/pages/UserBankDetailsPage"),
  "UserBankDetailsPage"
)

export const ChangePasswordPage = lazyPage(
  () => import("@/features/profile/pages/ChangePasswordPage"),
  "ChangePasswordPage"
)
