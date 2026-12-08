import type { ReactNode } from 'react'

export type KeepAliveCacheSnapshot = ReadonlyMap<string, ReactNode>

export interface KeepAliveCache {
  getSnapshot: () => KeepAliveCacheSnapshot
  subscribe: (listener: () => void) => () => void
  set: (key: string, node: ReactNode) => void
  retain: (keys: ReadonlySet<string>) => void
}

export function createKeepAliveCache(): KeepAliveCache {
  const listeners = new Set<() => void>()
  let snapshot: KeepAliveCacheSnapshot = new Map()

  const notify = () => {
    listeners.forEach((listener) => listener())
  }

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    },
    set: (key, node) => {
      if (snapshot.get(key) === node) {
        return
      }

      const next = new Map(snapshot)
      next.set(key, node)
      snapshot = next
      notify()
    },
    retain: (keys) => {
      const next = new Map<string, ReactNode>()

      snapshot.forEach((node, key) => {
        if (keys.has(key)) {
          next.set(key, node)
        }
      })

      if (next.size === snapshot.size) {
        return
      }

      snapshot = next
      notify()
    }
  }
}
