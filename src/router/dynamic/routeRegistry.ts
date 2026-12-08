import type { createBrowserRouter, RouteObject } from 'react-router'
import { ROOT_ROUTE_ID } from '@/router/config/constants'
import { useRouterStore } from '@/stores/router'

type AppRouter = ReturnType<typeof createBrowserRouter>
type RouterFactory = () => AppRouter

let activeRouter: AppRouter | null = null
let routerFactory: RouterFactory | null = null

/**
 * Returns the browser router after it has been bound during application startup.
 */
export function getRouter(): AppRouter {
  if (!activeRouter) {
    throw new Error('Router must be bound before dynamic routes are used.')
  }

  return activeRouter
}

/**
 * Stores the single browser router instance used to patch backend routes.
 */
export function bindRouter(router: AppRouter) {
  activeRouter = router
}

/**
 * Registers the factory used to rebuild the router when the session changes.
 */
export function registerRouterFactory(factory: RouterFactory) {
  routerFactory = factory
}

/**
 * Rebuilds the router so dynamic routes registered by a previous session are
 * discarded. Returns the freshly created router.
 */
export function resetRouter(): AppRouter {
  if (!routerFactory) {
    throw new Error(
      'Router factory must be registered before resetting the router.'
    )
  }

  const nextRouter = routerFactory()
  activeRouter = nextRouter
  useRouterStore.getState().regenerate()
  return nextRouter
}

/**
 * Registers the latest backend routes below the root route anchor.
 */
export function registerDynamicRoutes(routes: RouteObject[]) {
  getRouter().patchRoutes(ROOT_ROUTE_ID, routes)
}

/**
 * Forces React Router to match the current URL again after route patching.
 */
export async function rematchDynamicLocation(target: string): Promise<void> {
  await getRouter().navigate(target, { replace: true })
}
