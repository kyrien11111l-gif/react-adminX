import {
  createExpandedRowModel,
  createSortedRowModel,
  columnSizingFeature,
  columnResizingFeature,
  rowExpandingFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures
} from '@tanstack/react-table'
import type { Column, ColumnDef, RowData, TableFeatures } from '@tanstack/react-table'
import { Button } from 'antd'
import type { CSSProperties } from 'react'
import { TableHeaderSearch } from '@/components/tanstackTable/headerSearch'
import type {
  TableColumnMeta,
  TanstackTableColumn
} from '@/components/tanstackTable/type'

export const appTableFeatures = tableFeatures({
  columnSizingFeature,
  columnResizingFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel()
})

export type AppTableFeatures = typeof appTableFeatures

function getDataIndexValue<Row extends object>(
  row: Row,
  dataIndex: TanstackTableColumn<Row>['dataIndex']
) {
  if (dataIndex === undefined) return undefined

  const path = Array.isArray(dataIndex) ? dataIndex : [dataIndex]

  return path.reduce<unknown>((value, part) => {
    if (value === null || typeof value !== 'object') return undefined
    return (value as Record<string, unknown>)[String(part)]
  }, row)
}

function getColumnId<Row extends object>(
  column: TanstackTableColumn<Row>,
  index: number
) {
  if (column.key !== undefined && column.key !== null) {
    return String(column.key)
  }

  if (column.dataIndex !== undefined) {
    return Array.isArray(column.dataIndex)
      ? column.dataIndex.map(String).join('.')
      : String(column.dataIndex)
  }

  return `column-${index}`
}

function getColumnTitle<Row extends object>(
  column: TanstackTableColumn<Row>,
  fallback: string
) {
  return typeof column.title === 'function' || column.title === undefined
    ? fallback
    : column.title
}

export function toTanstackColumnDefs<Row extends object>(
  columns: readonly TanstackTableColumn<Row>[],
  loading = false
): Array<ColumnDef<AppTableFeatures, Row>> {
  return columns.map((column, index) => {
    const id = getColumnId(column, index)
    const title = getColumnTitle(column, id)
    const sortEnabled = Boolean(column.sorter)
    const fixed =
      column.fixed === true || column.fixed === 'left' || column.fixed === 'start'
        ? 'left'
        : column.fixed === 'right' || column.fixed === 'end'
          ? 'right'
          : false
    const meta: TableColumnMeta = {
      align:
        column.align === 'start'
          ? 'left'
          : column.align === 'end'
            ? 'right'
            : column.align,
      fixed,
      label: String(title)
    }
    return {
      id,
      accessorFn: (row) => getDataIndexValue(row, column.dataIndex),
      header: ({ column: tableColumn }) => (
        <span className="tanstack-table-heading">
          {sortEnabled ? (
            <Button
              type="text"
              size="small"
              className="tanstack-table-sort"
              aria-label={`排序${String(title)}`}
              onClick={tableColumn.getToggleSortingHandler()}
            >
              {title}
              {tableColumn.getIsSorted() === 'asc'
                ? ' ↑'
                : tableColumn.getIsSorted() === 'desc'
                  ? ' ↓'
                  : ''}
            </Button>
          ) : (
            <span>{title}</span>
          )}
          {column.search ? (
            <TableHeaderSearch
              title={String(title)}
              search={column.search}
              loading={loading}
            />
          ) : null}
        </span>
      ),
      enableSorting: sortEnabled,
      size: typeof column.width === 'number' ? column.width : undefined,
      meta,
      cell: (context) => {
        const value = context.getValue()
        return column.render
          ? column.render(value, context.row.original, context.row.index)
          : String(value ?? '')
      }
    }
  })
}

export function getTableColumnMeta<
  Features extends TableFeatures,
  Row extends RowData
>(
  column: { columnDef: ColumnDef<Features, Row> }
) {
  return column.columnDef.meta as TableColumnMeta | undefined
}

export function getTableColumnStyle<Row extends RowData>(
  column: Column<AppTableFeatures, Row>,
  columns: Column<AppTableFeatures, Row>[],
  index: number,
  leadingWidth = 0
): CSSProperties {
  const fixed = getTableColumnMeta(column)?.fixed

  if (fixed === 'left') {
    const left = columns
      .slice(0, index)
      .filter((item) => getTableColumnMeta(item)?.fixed === 'left')
      .reduce((width, item) => width + item.getSize(), leadingWidth)

    return {
      position: 'sticky',
      left
    }
  }

  if (fixed === 'right') {
    const right = columns
      .slice(index + 1)
      .filter((item) => getTableColumnMeta(item)?.fixed === 'right')
      .reduce((width, item) => width + item.getSize(), 0)

    return {
      position: 'sticky',
      right
    }
  }

  return {}
}
