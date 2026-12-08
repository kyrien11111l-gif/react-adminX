import { describe, expect, it, vi } from 'vitest'
import {
  bindRouter,
  registerDynamicRoutes,
  registerRouterFactory,
  rematchDynamicLocation,
  resetRouter
} from '@/router/dynamic/routeRegistry'
import { useRouterStore } from '@/stores/router'

describe('registerDynamicRoutes', () => {
  it('patches dynamic routes onto the root anchor', () => {
    const router = {
      patchRoutes: vi.fn()
    }

    bindRouter(router as never)
    registerDynamicRoutes([{ path: 'dashboard' }])

    expect(router.patchRoutes).toHaveBeenCalledTimes(1)
    expect(router.patchRoutes).toHaveBeenCalledWith('root', [
      { path: 'dashboard' }
    ])
  })

  it('rematches the target location directly after route patching', async () => {
    const router = {
      navigate: vi.fn().mockResolvedValue(undefined)
    }

    bindRouter(router as never)
    await rematchDynamicLocation('/system/users?tab=all#table')

    expect(router.navigate).toHaveBeenCalledTimes(1)
    expect(router.navigate).toHaveBeenCalledWith(
      '/system/users?tab=all#table',
      { replace: true }
    )
  })

  it('rebuilds the router and drops routes registered by the previous instance', () => {
    const previousRouter = { patchRoutes: vi.fn() }
    const nextRouter = { patchRoutes: vi.fn() }
    const { generation } = useRouterStore.getState()

    registerRouterFactory(() => nextRouter as never)
    bindRouter(previousRouter as never)

    const router = resetRouter()

    expect(router).toBe(nextRouter)
    expect(useRouterStore.getState().generation).toBe(generation + 1)

    registerDynamicRoutes([{ path: 'system/user' }])

    expect(previousRouter.patchRoutes).not.toHaveBeenCalled()
    expect(nextRouter.patchRoutes).toHaveBeenCalledWith('root', [
      { path: 'system/user' }
    ])
  })
})
