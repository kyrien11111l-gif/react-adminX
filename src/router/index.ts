import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/layouts/rootLayout'
import { RouteErrorPage } from '@/pages/error/routeError'
import { ROOT_ROUTE_ID } from '@/router/config/constants'
import { startRouteProgress } from '@/router/routeProgress'
import {
  bindRouter,
  registerRouterFactory
} from '@/router/dynamic/routeRegistry'
import { baseRoutes } from '@/router/config/baseRoutes'

export function createAppRouter() {
  return createBrowserRouter([
    {
      id: ROOT_ROUTE_ID,
      path: '/',
      Component: RootLayout,
      HydrateFallback: () => null,
      ErrorBoundary: RouteErrorPage,
      loader: () => {
        startRouteProgress()
        return null
      },
      shouldRevalidate: ({ currentUrl, nextUrl }) => {
        const isSameLocation =
          currentUrl.pathname === nextUrl.pathname &&
          currentUrl.search === nextUrl.search &&
          currentUrl.hash === nextUrl.hash

        if (!isSameLocation) {
          startRouteProgress()
        }

        return false
      },
      children: baseRoutes
    }
  ], {basename: '/react-adminX/'})
}

registerRouterFactory(createAppRouter)
bindRouter(createAppRouter())

export { getRouter, resetRouter } from '@/router/dynamic/routeRegistry'
export { ROOT_ROUTE_ID } from '@/router/config/constants'
