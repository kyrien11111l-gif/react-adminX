import {
  useAuthStore,
  usePermissionStore,
  useTabsStore,
  useUserStore
} from '@/stores'
import { resetRouter } from '@/router/dynamic/routeRegistry'
import { createLoginUrl } from '@/utils/navigation'
import { showStartupLoading } from '@/utils/startupLoading'

export function resetSession() {
  useAuthStore.getState().clearToken()
  useUserStore.getState().reset()
  usePermissionStore.getState().reset()
  useTabsStore.getState().reset()
}

export function logoutToLogin(target: string) {
  showStartupLoading()
  resetSession()

  // 重建 router，丢弃上一个会话注册的动态路由，避免切换用户后残留。
  const router = resetRouter()
  void router.navigate(createLoginUrl(target), { replace: true })
}
