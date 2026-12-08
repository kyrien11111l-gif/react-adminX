import { useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

type ScrollPositions = Map<HTMLElement, number>

export function useKeepAliveScroll(
  activeKey: string,
  openKeys: ReadonlySet<string>,
  containerRef: RefObject<HTMLElement | null>
) {
  const positionsRef = useRef(new Map<string, ScrollPositions>())
  const activeKeyRef = useRef(activeKey)

  useLayoutEffect(() => {
    activeKeyRef.current = activeKey

    const positions = positionsRef.current.get(activeKey)

    if (!positions) {
      return
    }

    positions.forEach((scrollTop, element) => {
      if (scrollTop > 0 && element.isConnected) {
        element.scrollTop = scrollTop
      }
    })
  }, [activeKey])

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    const handleScroll = (event: Event) => {
      const target = event.target

      if (
        !(target instanceof HTMLElement) ||
        target.getClientRects().length === 0
      ) {
        return
      }

      const positions = positionsRef.current
      const key = activeKeyRef.current
      let keyPositions = positions.get(key)

      if (!keyPositions) {
        keyPositions = new Map()
        positions.set(key, keyPositions)
      }

      keyPositions.set(target, target.scrollTop)
    }

    container.addEventListener('scroll', handleScroll, true)
    return () => container.removeEventListener('scroll', handleScroll, true)
  }, [containerRef])

  useEffect(() => {
    const positions = positionsRef.current

    for (const key of positions.keys()) {
      if (key !== activeKey && !openKeys.has(key)) {
        positions.delete(key)
      }
    }
  }, [activeKey, openKeys])
}
