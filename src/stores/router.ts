import { create } from 'zustand'

interface RouterState {
  generation: number
  regenerate: () => void
}

/**
 * 重建 router 时自增 generation，供 RouterProvider 作为 key 用新实例重挂载。
 */
export const useRouterStore = create<RouterState>((set) => ({
  generation: 0,
  regenerate: () => set((state) => ({ generation: state.generation + 1 }))
}))
