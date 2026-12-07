import type { Cell, Column, Row as TableRow } from '@tanstack/react-table'
import type { CSSProperties, ReactNode } from 'react'
import { getResponsiveColumnClassName, isRenderedCell } from '@/components/tanstackTable/helpers'
import type {
  TableColumnMeta,
  TanstackTableColumn,
  TanstackTableProps
} from '@/components/tanstackTable/type'
import { getTableColumnMeta, getTableColumnStyle } from '@/components/tanstackTable/utils'
import { appTableFeatures } from '@/components/tanstackTable/utils'
import { joinClassNames } from '@/utils/classNames'

export interface DataCellProps<Data extends object> {
  cell: Cell<typeof appTableFeatures, Data, unknown>
  row: TableRow<typeof appTableFeatures, Data>
  cellIndex: number
  rowIndex: number
  visibleColumns: Array<Column<typeof appTableFeatures, Data>>
  leftFixedIndex: Map<string, number>
  rightFixedIndex: Map<string, number>
  leadingWidth: number
  columnWidthScale: number
  expandable?: NonNullable<TanstackTableProps<Data>['expandable']>
  cellClassName?: string
  cellStyle?: CSSProperties
}

export function DataCell<Data extends object>({
  cell,
  row,
  cellIndex,
  rowIndex,
  visibleColumns,
  leftFixedIndex,
  rightFixedIndex,
  leadingWidth,
  columnWidthScale,
  expandable,
  cellClassName,
  cellStyle
}: DataCellProps<Data>) {
  const meta = getTableColumnMeta(cell.column) as TableColumnMeta | undefined
  const source = meta?.column as TanstackTableColumn<Data> | undefined
  const cellProps = source?.onCell?.(row.original, rowIndex) ?? {}
  const rendered = meta?.renderCell
    ? meta.renderCell(cell.getValue(), row.original, rowIndex)
    : (cell.getValue() as ReactNode)
  const renderedCell = isRenderedCell(rendered)
    ? rendered
    : { children: rendered as ReactNode, props: undefined }
  const renderedProps = renderedCell.props as
    | { colSpan?: number; rowSpan?: number }
    | undefined
  const indentation =
    cellIndex === 0 && row.depth > 0
      ? row.depth * (expandable?.indentSize ?? 15)
      : undefined
  const leftRank = leftFixedIndex.get(cell.column.id)
  const rightRank = rightFixedIndex.get(cell.column.id)
  const fixedZIndex =
    leftRank !== undefined
      ? 20 - leftRank
      : rightRank !== undefined
        ? 20 - rightRank
        : undefined

  return (
    <td
      key={cell.id}
      {...cellProps}
      className={joinClassNames(
        getResponsiveColumnClassName(meta?.responsive),
        meta?.fixed && 'tanstack-table-fixed',
        cell.column.id ===
          visibleColumns
            .filter((column) => getTableColumnMeta(column)?.fixed === 'left')
            .at(-1)?.id && 'tanstack-table-fixed-left-edge',
        cell.column.id ===
          visibleColumns.find(
            (column) => getTableColumnMeta(column)?.fixed === 'right'
          )?.id && 'tanstack-table-fixed-right-edge',
        meta?.className,
        cellProps.className,
        cellClassName
      )}
      colSpan={renderedProps?.colSpan}
      rowSpan={renderedProps?.rowSpan}
      style={{
        ...cellProps.style,
        ...cellStyle,
        textAlign: meta?.align,
        ...getTableColumnStyle(
          cell.column,
          visibleColumns,
          cellIndex,
          leadingWidth,
          columnWidthScale
        ),
        ...(indentation === undefined
          ? {}
          : { paddingInlineStart: indentation }),
        ...(fixedZIndex === undefined ? {} : { zIndex: fixedZIndex })
      }}
    >
      <div className="tanstack-table-cell">
        {renderedCell.children as ReactNode}
      </div>
    </td>
  )
}
