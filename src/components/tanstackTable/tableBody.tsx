import { Empty } from 'antd'
import type { Column, Row as TableRow } from '@tanstack/react-table'
import type { VirtualItem } from '@tanstack/react-virtual'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import SimpleBar from 'simplebar-react'
import type { TanstackTableProps } from '@/components/tanstackTable/type'
import { appTableFeatures } from '@/components/tanstackTable/utils'
import { joinClassNames } from '@/utils/classNames'

export interface TableBodyProps<Data extends object> {
  ariaLabel: string
  isLoading: boolean
  tableMinWidth: CSSProperties['minWidth']
  tableLayout?: CSSProperties['tableLayout']
  visibleColumns: Array<Column<typeof appTableFeatures, Data>>
  hasSelection: boolean
  hasExpandColumn: boolean
  selectionWidth: number
  expandWidth: number
  leadingColumnCount: number
  rows: Array<TableRow<typeof appTableFeatures, Data>>
  virtual: boolean
  virtualRows: VirtualItem[]
  paddingTop: number
  paddingBottom: number
  emptyContent?: ReactNode
  maxHeight?: number | string
  scrollableNodeRef: RefObject<HTMLDivElement | null>
  onScroll?: TanstackTableProps<Data>['onScroll']
  wrapperClassName?: string
  wrapperStyle?: CSSProperties
  renderRow: (
    row: TableRow<typeof appTableFeatures, Data>,
    rowIndex: number,
    virtualRow?: VirtualItem
  ) => ReactNode
}

export function TableBody<Data extends object>({
  ariaLabel,
  isLoading,
  tableMinWidth,
  tableLayout,
  visibleColumns,
  hasSelection,
  hasExpandColumn,
  selectionWidth,
  expandWidth,
  leadingColumnCount,
  rows,
  virtual,
  virtualRows,
  paddingTop,
  paddingBottom,
  emptyContent,
  maxHeight,
  scrollableNodeRef,
  onScroll,
  wrapperClassName,
  wrapperStyle,
  renderRow
}: TableBodyProps<Data>) {
  return (
    <SimpleBar
      ariaLabel={`${ariaLabel}滚动区域`}
      className={joinClassNames('tanstack-table-scroll', wrapperClassName)}
      style={{
        ...(maxHeight === undefined ? undefined : { maxHeight }),
        ...wrapperStyle
      }}
      tabIndex={0}
      scrollableNodeProps={{
        ref: scrollableNodeRef,
        onScroll
      }}
    >
      <table
        aria-label={ariaLabel}
        aria-busy={isLoading}
        style={{ minWidth: tableMinWidth, tableLayout }}
      >
        <colgroup>
          {hasSelection ? <col style={{ width: selectionWidth }} /> : null}
          {hasExpandColumn ? <col style={{ width: expandWidth }} /> : null}
          {visibleColumns.map((column) => (
            <col key={column.id} style={{ width: column.getSize() }} />
          ))}
        </colgroup>
        <thead className="sr-only">
          <tr>
            {hasSelection ? <th scope="col">选择</th> : null}
            {hasExpandColumn ? <th scope="col">展开</th> : null}
            {visibleColumns.map((column) => (
              <th key={column.id} scope="col">
                {getColumnLabel(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            <>
              {virtual && paddingTop > 0 ? (
                <tr aria-hidden="true">
                  <td
                    colSpan={visibleColumns.length + leadingColumnCount}
                    style={{ height: paddingTop, padding: 0, border: 0 }}
                  />
                </tr>
              ) : null}
              {virtual
                ? virtualRows.map((virtualRow) => {
                    const row = rows[virtualRow.index]
                    return row
                      ? renderRow(row, virtualRow.index, virtualRow)
                      : null
                  })
                : rows.map((row, index) => renderRow(row, index))}
              {virtual && paddingBottom > 0 ? (
                <tr aria-hidden="true">
                  <td
                    colSpan={visibleColumns.length + leadingColumnCount}
                    style={{
                      height: paddingBottom,
                      padding: 0,
                      border: 0
                    }}
                  />
                </tr>
              ) : null}
            </>
          ) : (
            <tr>
              <td
                colSpan={visibleColumns.length + leadingColumnCount}
                className="tanstack-table-empty"
              >
                {emptyContent !== undefined ? (
                  emptyContent
                ) : (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="暂无数据"
                  />
                )}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </SimpleBar>
  )
}

function getColumnLabel<Data extends object>(
  column: Column<typeof appTableFeatures, Data>
) {
  const heading = column.columnDef.header
  const label = (column.columnDef.meta as { label?: string } | undefined)?.label

  return label ?? (typeof heading === 'string' ? heading : column.id)
}
