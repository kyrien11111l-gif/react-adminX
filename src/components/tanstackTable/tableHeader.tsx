import type { Column, ReactTable } from '@tanstack/react-table'
import type { CSSProperties, HTMLAttributes, ReactNode, RefObject } from 'react'
import { TableColumnResizeHandle } from '@/components/tanstackTable/columnResizeHandle'
import { getResponsiveColumnClassName } from '@/components/tanstackTable/helpers'
import type { TanstackTableColumn, TanstackTableProps } from '@/components/tanstackTable/type'
import {
  appTableFeatures,
  getTableColumnMeta,
  getTableColumnStyle
} from '@/components/tanstackTable/utils'
import { joinClassNames } from '@/utils/classNames'

export interface TableHeaderProps<Data extends object> {
  table: ReactTable<typeof appTableFeatures, Data>
  headerGroups: ReturnType<
    ReactTable<typeof appTableFeatures, Data>['getHeaderGroups']
  >
  headerRowCount: number
  visibleColumns: Array<Column<typeof appTableFeatures, Data>>
  hasSelection: boolean
  hasExpandColumn: boolean
  selectionWidth: number
  expandWidth: number
  selectionHasLeftEdge: boolean
  expandHasLeftEdge: boolean
  columnWidthScale: number
  leadingWidth: number
  leftFixedIndex: Map<string, number>
  rightFixedIndex: Map<string, number>
  tableMinWidth: CSSProperties['minWidth']
  isLoading: boolean
  headerViewportRef: RefObject<HTMLDivElement | null>
  onHeaderRow?: TanstackTableProps<Data>['onHeaderRow']
  wrapperClassName?: string
  wrapperStyle?: CSSProperties
  rowClassName?: string
  rowStyle?: CSSProperties
  cellClassName?: string
  cellStyle?: CSSProperties
  selectionHeader: ReactNode
  expandHeader: ReactNode
  onResizeStart: (columnId: string) => void
}

export function TableHeader<Data extends object>({
  table,
  headerGroups,
  headerRowCount,
  visibleColumns,
  hasSelection,
  hasExpandColumn,
  selectionWidth,
  expandWidth,
  selectionHasLeftEdge,
  expandHasLeftEdge,
  columnWidthScale,
  leadingWidth,
  leftFixedIndex,
  rightFixedIndex,
  tableMinWidth,
  isLoading,
  headerViewportRef,
  onHeaderRow,
  wrapperClassName,
  wrapperStyle,
  rowClassName,
  rowStyle,
  cellClassName,
  cellStyle,
  selectionHeader,
  expandHeader,
  onResizeStart
}: TableHeaderProps<Data>) {
  const headerRowHandler = onHeaderRow as unknown as
    | ((
        columns: TanstackTableColumn<Data>[],
        index: number
      ) => HTMLAttributes<HTMLTableRowElement>)
    | undefined

  function getHeaderRowProps(
    group: (typeof headerGroups)[number],
    groupIndex: number
  ) {
    const props =
      headerRowHandler?.(
        group.headers.map(
          (header) =>
            (getTableColumnMeta(header.column)?.column ??
              {}) as TanstackTableColumn<Data>
        ),
        groupIndex
      ) ?? {}

    return {
      ...props,
      className: joinClassNames(props.className, rowClassName),
      style: {
        ...props.style,
        ...rowStyle
      }
    }
  }

  return (
    <div
      ref={headerViewportRef}
      className={joinClassNames(
        'tanstack-table-header-viewport',
        wrapperClassName
      )}
      style={wrapperStyle}
    >
      <table
        role="presentation"
        aria-busy={isLoading}
        style={{ minWidth: tableMinWidth }}
      >
        <colgroup>
          {hasSelection ? <col style={{ width: selectionWidth }} /> : null}
          {hasExpandColumn ? <col style={{ width: expandWidth }} /> : null}
          {visibleColumns.map((column) => (
            <col key={column.id} style={{ width: column.getSize() }} />
          ))}
        </colgroup>
        <thead>
          {headerGroups.map((group, groupIndex) => (
            <tr key={group.id} {...getHeaderRowProps(group, groupIndex)}>
              {hasSelection && groupIndex === 0 ? (
                <th
                  scope="col"
                  rowSpan={headerRowCount}
                  className={joinClassNames(
                    'tanstack-table-selection',
                    selectionHasLeftEdge && 'tanstack-table-fixed-left-edge'
                  )}
                  style={{ width: selectionWidth, zIndex: 60 }}
                >
                  {selectionHeader}
                </th>
              ) : null}
              {hasExpandColumn && groupIndex === 0 ? (
                <th
                  scope="col"
                  rowSpan={headerRowCount}
                  className={joinClassNames(
                    'tanstack-table-selection',
                    expandHasLeftEdge && 'tanstack-table-fixed-left-edge'
                  )}
                  style={{
                    width: expandWidth,
                    zIndex: 59,
                    left: hasSelection
                      ? selectionWidth * columnWidthScale
                      : 0
                  }}
                >
                  {expandHeader}
                </th>
              ) : null}
              {group.headers.map((header, index) => {
                if (header.rowSpan === 0) return null

                const meta = getTableColumnMeta(header.column)
                const source = meta?.column as
                  | TanstackTableColumn<Data>
                  | undefined
                const headerCellProps =
                  source && 'dataIndex' in source
                    ? (source.onHeaderCell?.(
                        source as unknown as Parameters<
                          NonNullable<typeof source.onHeaderCell>
                        >[0]
                      ) ?? {})
                    : {}
                const headerLeftRank = leftFixedIndex.get(header.column.id)
                const headerRightRank = rightFixedIndex.get(header.column.id)
                const headerZIndex =
                  headerLeftRank !== undefined
                    ? 40 - headerLeftRank
                    : headerRightRank !== undefined
                      ? 40 - headerRightRank
                      : undefined

                return (
                  <th
                    key={header.id}
                    scope="col"
                    data-column-id={header.column.id}
                    {...headerCellProps}
                    colSpan={header.colSpan}
                    rowSpan={header.rowSpan > 1 ? header.rowSpan : undefined}
                    className={joinClassNames(
                      getResponsiveColumnClassName(meta?.responsive),
                      meta?.fixed && 'tanstack-table-fixed',
                      header.column.id ===
                        visibleColumns
                          .filter(
                            (column) =>
                              getTableColumnMeta(column)?.fixed === 'left'
                          )
                          .at(-1)?.id && 'tanstack-table-fixed-left-edge',
                      header.column.id ===
                        visibleColumns.find(
                          (column) =>
                            getTableColumnMeta(column)?.fixed === 'right'
                        )?.id && 'tanstack-table-fixed-right-edge',
                      meta?.className,
                      headerCellProps.className,
                      cellClassName
                    )}
                    aria-sort={
                      header.column.getCanSort()
                        ? header.column.getIsSorted() === 'asc'
                          ? 'ascending'
                          : header.column.getIsSorted() === 'desc'
                            ? 'descending'
                            : 'none'
                        : undefined
                    }
                    style={{
                      ...headerCellProps.style,
                      ...cellStyle,
                      textAlign: meta?.align,
                      ...getTableColumnStyle(
                        header.column,
                        visibleColumns,
                        index,
                        leadingWidth,
                        columnWidthScale
                      ),
                      ...(headerZIndex === undefined
                        ? {}
                        : { zIndex: headerZIndex })
                    }}
                  >
                    {header.isPlaceholder && header.rowSpan <= 1 ? null : (
                      <table.FlexRender header={header} />
                    )}
                    {!header.isPlaceholder ? (
                      <TableColumnResizeHandle
                        header={header}
                        table={table}
                        onResizeStart={onResizeStart}
                      />
                    ) : null}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
      </table>
    </div>
  )
}
