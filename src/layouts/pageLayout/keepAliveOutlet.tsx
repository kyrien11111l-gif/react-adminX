import type { RefObject } from 'react'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useLocation, useOutlet } from 'react-router'
import { KeepAlive } from '@/components/keepAlive'
import type { KeepAliveEntry } from '@/components/keepAlive'
import { createKeepAliveCache } from '@/components/keepAlive/cache'
import { useKeepAliveScroll } from '@/layouts/pageLayout/useKeepAliveScroll'
import { useTabsStore } from '@/stores'

interface KeepAliveOutletProps {
  scrollContainerRef: RefObject<HTMLElement | null>
}

export function KeepAliveOutlet({
  scrollContainerRef
}: KeepAliveOutletProps) {
  const outlet = useOutlet()
  const location = useLocation()
  const tabs = useTabsStore((state) => state.tabs)
  const activeKey = location.pathname
  const openKeys = useMemo(
    () => new Set(tabs.map((tab) => tab.key)),
    [tabs]
  )
  const [cache] = useState(createKeepAliveCache)
  const cachedNodes = useSyncExternalStore(
    cache.subscribe,
    cache.getSnapshot,
    cache.getSnapshot
  )

  useKeepAliveScroll(activeKey, openKeys, scrollContainerRef)

  useEffect(() => {
    if (outlet) {
      cache.set(activeKey, outlet)
    }

    const keepKeys = new Set(openKeys)
    keepKeys.add(activeKey)
    cache.retain(keepKeys)
  }, [activeKey, cache, openKeys, outlet])

  const entries = useMemo<KeepAliveEntry[]>(() => {
    const next: KeepAliveEntry[] = []

    cachedNodes.forEach((node, key) => {
      if (key !== activeKey && openKeys.has(key)) {
        next.push({ key, node })
      }
    })

    if (outlet) {
      next.push({ key: activeKey, node: outlet })
    }

    return next
  }, [activeKey, cachedNodes, openKeys, outlet])

  return <KeepAlive activeKey={activeKey} entries={entries} />
}
