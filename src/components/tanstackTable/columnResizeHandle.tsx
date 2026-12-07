import type { KeyboardEvent } from 'react'
import type { Header, ReactTable, RowData } from '@tanstack/react-table'
import { appTableFeatures } from '@/components/tanstackTable/utils'

interface TableColumnResizeHandleProps<Row extends RowData> {
  header: Header<typeof appTableFeatures, Row>
  label?: string
  table: ReactTable<typeof appTableFeatures, Row>
  minWidth?: number
  maxWidth?: number
}

export function TableColumnResizeHandle<Row extends RowData>({
  header,
  label,
  table,
  minWidth = 80,
  maxWidth = 600
}: TableColumnResizeHandleProps<Row>) {
  const width = header.column.getSize()
  const columnMeta = header.column.columnDef.meta as
    | { label?: string }
    | undefined
  const heading = header.column.columnDef.header
  const accessibleLabel =
    label ?? columnMeta?.label ?? (typeof heading === 'string' ? heading : header.column.id)

  function handleKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    event.preventDefault()
    event.stopPropagation()
    const step = event.shiftKey ? 24 : 8
    const direction = event.key === 'ArrowLeft' ? -1 : 1
    const nextWidth = Math.min(maxWidth, Math.max(minWidth, width + direction * step))

    table.setColumnSizing((current) => ({
      ...current,
      [header.column.id]: nextWidth
    }))
  }

  return (
    <span
      className="tanstack-table-resizer"
      role="separator"
      aria-label={`调整${accessibleLabel}列宽`}
      aria-orientation="vertical"
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={width}
      tabIndex={0}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={handleKeyDown}
      onMouseDown={header.getResizeHandler()}
      onTouchStart={header.getResizeHandler()}
    />
  )
}
