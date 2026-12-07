import { useEffect } from 'react'
import type { RefObject } from 'react'

interface UseScrollSyncOptions {
  rootRef: RefObject<HTMLDivElement | null>
  headerViewportRef: RefObject<HTMLDivElement | null>
  scrollableNodeRef: RefObject<HTMLDivElement | null>
  dependency?: number
}

export function useScrollSync({
  rootRef,
  headerViewportRef,
  scrollableNodeRef,
  dependency
}: UseScrollSyncOptions) {
  useEffect(() => {
    const root = rootRef.current
    const headerViewport = headerViewportRef.current
    const scrollableNode = scrollableNodeRef.current
    if (!root || !headerViewport || !scrollableNode) return

    let maxScrollLeft = 0

    const measureScrollRange = () => {
      maxScrollLeft = Math.max(
        0,
        scrollableNode.scrollWidth - scrollableNode.clientWidth
      )
    }

    const updateScrollState = () => {
      const scrollLeft = scrollableNode.scrollLeft
      if (headerViewport.scrollLeft !== scrollLeft) {
        headerViewport.scrollLeft = scrollLeft
      }
      const hasLeft = String(maxScrollLeft > 1 && scrollLeft > 1)
      const hasRight = String(
        maxScrollLeft > 1 && scrollLeft < maxScrollLeft - 1
      )
      if (root.dataset.scrollLeft !== hasLeft) {
        root.dataset.scrollLeft = hasLeft
      }
      if (root.dataset.scrollRight !== hasRight) {
        root.dataset.scrollRight = hasRight
      }
    }

    const observer = new ResizeObserver(() => {
      measureScrollRange()
      updateScrollState()
    })
    observer.observe(scrollableNode)
    const tableElement = scrollableNode.querySelector('table')
    if (tableElement) observer.observe(tableElement)
    const syncBodyScroll = () => {
      if (scrollableNode.scrollLeft !== headerViewport.scrollLeft) {
        scrollableNode.scrollLeft = headerViewport.scrollLeft
      }
    }
    const forwardHeaderWheel = (event: WheelEvent) => {
      const maxTop = scrollableNode.scrollHeight - scrollableNode.clientHeight
      const maxLeft = scrollableNode.scrollWidth - scrollableNode.clientWidth
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? scrollableNode.clientHeight
            : 1
      const deltaY = event.deltaY * unit
      const deltaX = event.deltaX * unit
      const canScrollY =
        maxTop > 0 &&
        ((deltaY > 0 && scrollableNode.scrollTop < maxTop) ||
          (deltaY < 0 && scrollableNode.scrollTop > 0))
      const canScrollX =
        maxLeft > 0 &&
        ((deltaX > 0 && scrollableNode.scrollLeft < maxLeft) ||
          (deltaX < 0 && scrollableNode.scrollLeft > 0))

      if (!canScrollY && !canScrollX) return
      event.preventDefault()
      scrollableNode.scrollBy({ top: deltaY, left: deltaX })
    }
    scrollableNode.addEventListener('scroll', updateScrollState, {
      passive: true
    })
    headerViewport.addEventListener('scroll', syncBodyScroll, { passive: true })
    headerViewport.addEventListener('wheel', forwardHeaderWheel, {
      passive: false
    })
    measureScrollRange()
    updateScrollState()

    return () => {
      observer.disconnect()
      scrollableNode.removeEventListener('scroll', updateScrollState)
      headerViewport.removeEventListener('scroll', syncBodyScroll)
      headerViewport.removeEventListener('wheel', forwardHeaderWheel)
    }
  }, [dependency, headerViewportRef, rootRef, scrollableNodeRef])
}
