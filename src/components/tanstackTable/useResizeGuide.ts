import { useEffect, useRef, useState } from 'react'

export function useResizeGuide() {
  const gridRef = useRef<HTMLDivElement | null>(null)
  const resizeGuideRef = useRef<HTMLDivElement | null>(null)
  const [resizingColumnId, setResizingColumnId] = useState<string | null>(null)

  useEffect(() => {
    const grid = gridRef.current
    const guide = resizeGuideRef.current
    if (!resizingColumnId || !grid || !guide) return

    const placeGuide = (clientX: number) => {
      const rect = grid.getBoundingClientRect()
      const offset = clientX - rect.left - grid.clientLeft
      const left = Math.min(Math.max(offset, 0), grid.clientWidth)
      guide.style.transform = `translateX(${left - 1}px)`
    }

    const headerCells =
      grid.querySelectorAll<HTMLTableCellElement>('th[data-column-id]')
    const headerCell = Array.from(headerCells).find(
      (cell) => cell.dataset.columnId === resizingColumnId
    )
    if (headerCell) {
      placeGuide(headerCell.getBoundingClientRect().right)
    }

    const handleMouseMove = (event: MouseEvent) => {
      placeGuide(event.clientX)
    }
    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (touch) placeGuide(touch.clientX)
    }
    const stopGuide = () => setResizingColumnId(null)

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('touchmove', handleTouchMove, { passive: true })
    document.addEventListener('mouseup', stopGuide)
    document.addEventListener('touchend', stopGuide)
    document.addEventListener('touchcancel', stopGuide)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('mouseup', stopGuide)
      document.removeEventListener('touchend', stopGuide)
      document.removeEventListener('touchcancel', stopGuide)
    }
  }, [resizingColumnId])

  return {
    gridRef,
    resizeGuideRef,
    resizingColumnId,
    startResize: setResizingColumnId
  }
}
