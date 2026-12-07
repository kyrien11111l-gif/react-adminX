import { Empty, Spin } from 'antd'
import type { Row as TableRow, RowData } from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { ForwardedRef, ReactElement, RefAttributes } from 'react'
import SimpleBar from 'simplebar-react'
import { TableColumnResizeHandle } from '@/components/tanstackTable/columnResizeHandle'
import type {
  TanstackTableProps,
  TanstackTableRef
} from '@/components/tanstackTable/type'
import {
  appTableFeatures,
  getTableColumnMeta,
  getTableColumnStyle
} from '@/components/tanstackTable/utils'
import { joinClassNames } from '@/utils/classNames'
import '@/components/tanstackTable/style.css'

const DEFAULT_SELECTION_WIDTH = 48

export type {
  TanstackTableProps,
  TanstackTableRef
} from '@/components/tanstackTable/type'

function getResponsiveColumnClassName(
  breakpoint: 'sm' | 'md' | 'lg' | undefined
) {
  switch (breakpoint) {
    case 'sm':
      return 'hidden sm:table-cell'
    case 'md':
      return 'hidden md:table-cell'
    case 'lg':
      return 'hidden lg:table-cell'
    default:
      return undefined
  }
}

function TanstackTableInner<Data extends RowData>(
  {
    table,
    ariaLabel,
    className,
    density = 'medium',
    loading = false,
    minTableWidth = 0,
    maxHeight,
    selection,
    rowClassName,
    empty = (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无数据" />
    ),
    summary,
    footer,
    virtualized = false
  }: TanstackTableProps<typeof appTableFeatures, Data>,
  ref: ForwardedRef<TanstackTableRef>
) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const headerViewportRef = useRef<HTMLDivElement | null>(null)
  const scrollableNodeRef = useRef<HTMLDivElement | null>(null)
  const visibleColumns = table.getAllLeafColumns()
  const lastLeftFixedColumn = visibleColumns
    .filter((column) => getTableColumnMeta(column)?.fixed === 'left')
    .at(-1)
  const firstRightFixedColumn = visibleColumns.find(
    (column) => getTableColumnMeta(column)?.fixed === 'right'
  )
  const rows = table.getRowModel().rows
  const selectionWidth = selection?.width ?? DEFAULT_SELECTION_WIDTH
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual exposes a mutable instance for row measurements and scrolling
  const rowVirtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: virtualized ? rows.length : 0,
    getScrollElement: () => scrollableNodeRef.current,
    estimateSize: () =>
      density === 'small' ? 40 : density === 'large' ? 56 : 48,
    getItemKey: (index) => rows[index]?.id ?? index,
    overscan: 8,
    useFlushSync: false
  })
  const virtualRows = virtualized ? rowVirtualizer.getVirtualItems() : []
  const paddingTop = virtualRows[0]?.start ?? 0
  const paddingBottom = virtualRows.length
    ? rowVirtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end
    : 0
  const tableMinWidth = Math.max(
    minTableWidth,
    visibleColumns.reduce(
      (width, column) => width + column.getSize(),
      selection ? selectionWidth : 0
    )
  )

  useEffect(() => {
    const root = rootRef.current
    const headerViewport = headerViewportRef.current
    const scrollableNode = scrollableNodeRef.current
    if (!root || !headerViewport || !scrollableNode) return

    const syncScrollEdges = () => {
      headerViewport.scrollLeft = scrollableNode.scrollLeft
      const maxScrollLeft = Math.max(
        0,
        scrollableNode.scrollWidth - scrollableNode.clientWidth
      )
      root.dataset.scrollLeft = String(
        maxScrollLeft > 1 && scrollableNode.scrollLeft > 1
      )
      root.dataset.scrollRight = String(
        maxScrollLeft > 1 && scrollableNode.scrollLeft < maxScrollLeft - 1
      )
    }

    const observer = new ResizeObserver(syncScrollEdges)
    observer.observe(scrollableNode)
    const tableElement = scrollableNode.querySelector('table')
    if (tableElement) observer.observe(tableElement)
    const syncBodyScroll = () => {
      if (scrollableNode.scrollLeft !== headerViewport.scrollLeft) {
        scrollableNode.scrollLeft = headerViewport.scrollLeft
      }
    }
    scrollableNode.addEventListener('scroll', syncScrollEdges, {
      passive: true
    })
    headerViewport.addEventListener('scroll', syncBodyScroll, { passive: true })
    syncScrollEdges()

    return () => {
      observer.disconnect()
      scrollableNode.removeEventListener('scroll', syncScrollEdges)
      headerViewport.removeEventListener('scroll', syncBodyScroll)
    }
  }, [tableMinWidth])

  useImperativeHandle(
    ref,
    () => ({
      scrollToRow(index) {
        if (index < 0 || index >= rows.length) return

        if (virtualized) {
          rowVirtualizer.scrollToIndex(index, { align: 'start' })
          return
        }

        scrollableNodeRef.current
          ?.querySelector<HTMLElement>(`[data-table-row-index="${index}"]`)
          ?.scrollIntoView({ block: 'start' })
      }
    }),
    [rowVirtualizer, rows.length, virtualized]
  )

  function renderRow(
    row: TableRow<typeof appTableFeatures, Data>,
    rowIndex: number,
    virtualRow?: (typeof virtualRows)[number]
  ) {
    return (
      <tr
        key={virtualRow?.key ?? row.id}
        ref={virtualized ? rowVirtualizer.measureElement : undefined}
        data-index={virtualized ? rowIndex : undefined}
        data-table-row-index={rowIndex}
        className={rowClassName?.(row)}
      >
        {selection ? (
          <td
            className={joinClassNames(
              'tanstack-table-selection',
              !lastLeftFixedColumn && 'tanstack-table-fixed-left-edge'
            )}
          >
            {selection.renderCell(row)}
          </td>
        ) : null}
        {row.getAllCells().map((cell, index) => (
          <td
            key={cell.id}
            className={joinClassNames(
              getResponsiveColumnClassName(
                getTableColumnMeta(cell.column)?.responsive
              ),
              getTableColumnMeta(cell.column)?.fixed && 'tanstack-table-fixed',
              cell.column.id === lastLeftFixedColumn?.id &&
                'tanstack-table-fixed-left-edge',
              cell.column.id === firstRightFixedColumn?.id &&
                'tanstack-table-fixed-right-edge'
            )}
            style={{
              textAlign: getTableColumnMeta(cell.column)?.align,
              ...getTableColumnStyle(
                cell.column,
                visibleColumns,
                index,
                selection ? selectionWidth : 0
              )
            }}
          >
            <div className="tanstack-table-cell">
              <table.FlexRender cell={cell} />
            </div>
          </td>
        ))}
      </tr>
    )
  }

  return (
    <div
      ref={rootRef}
      className={joinClassNames('tanstack-table', className)}
      data-density={density}
      style={{ height: '100%' }}
    >
      <Spin spinning={loading} className="tanstack-table-spin">
        <div className="tanstack-table-grid">
          <div
            ref={headerViewportRef}
            className="tanstack-table-header-viewport"
          >
            <table
              role="presentation"
              aria-busy={loading}
              style={{ minWidth: tableMinWidth }}
            >
              <colgroup>
                {selection ? <col style={{ width: selectionWidth }} /> : null}
                {visibleColumns.map((column) => (
                  <col key={column.id} style={{ width: column.getSize() }} />
                ))}
              </colgroup>
              <thead>
                {table.getHeaderGroups().map((group, groupIndex) => (
                  <tr key={group.id}>
                    {selection && groupIndex === 0 ? (
                      <th
                        scope="col"
                        rowSpan={table.getHeaderGroups().length}
                        className={joinClassNames(
                          'tanstack-table-selection',
                          !lastLeftFixedColumn &&
                            'tanstack-table-fixed-left-edge'
                        )}
                      >
                        {selection.header}
                      </th>
                    ) : null}
                    {group.headers.map((header, index) => (
                      <th
                        key={header.id}
                        scope="col"
                        className={joinClassNames(
                          getResponsiveColumnClassName(
                            getTableColumnMeta(header.column)?.responsive
                          ),
                          getTableColumnMeta(header.column)?.fixed &&
                            'tanstack-table-fixed',
                          header.column.id === lastLeftFixedColumn?.id &&
                            'tanstack-table-fixed-left-edge',
                          header.column.id === firstRightFixedColumn?.id &&
                            'tanstack-table-fixed-right-edge'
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
                          textAlign: getTableColumnMeta(header.column)?.align,
                          ...getTableColumnStyle(
                            header.column,
                            visibleColumns,
                            index,
                            selection ? selectionWidth : 0
                          )
                        }}
                      >
                        {header.isPlaceholder ? null : (
                          <table.FlexRender header={header} />
                        )}
                        {!header.isPlaceholder ? (
                          <TableColumnResizeHandle
                            header={header}
                            table={table}
                          />
                        ) : null}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
            </table>
          </div>
          <SimpleBar
            ariaLabel={`${ariaLabel}滚动区域`}
            className="tanstack-table-scroll"
            style={maxHeight === undefined ? undefined : { maxHeight }}
            tabIndex={0}
            scrollableNodeProps={{ ref: scrollableNodeRef }}
          >
            <table
              aria-label={ariaLabel}
              aria-busy={loading}
              style={{ minWidth: tableMinWidth }}
            >
              <colgroup>
                {selection ? <col style={{ width: selectionWidth }} /> : null}
                {visibleColumns.map((column) => (
                  <col key={column.id} style={{ width: column.getSize() }} />
                ))}
              </colgroup>
              <thead className="sr-only">
                <tr>
                  {selection ? <th scope="col">选择</th> : null}
                  {visibleColumns.map((column) => (
                    <th key={column.id} scope="col">
                      {getTableColumnMeta(column)?.label ??
                        (typeof column.columnDef.header === 'string'
                          ? column.columnDef.header
                          : column.id)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length ? (
                  <>
                    {virtualized && paddingTop > 0 ? (
                      <tr aria-hidden="true">
                        <td
                          colSpan={visibleColumns.length + (selection ? 1 : 0)}
                          style={{ height: paddingTop, padding: 0, border: 0 }}
                        />
                      </tr>
                    ) : null}
                    {virtualized
                      ? virtualRows.map((virtualRow) => {
                          const row = rows[virtualRow.index]
                          return row
                            ? renderRow(row, virtualRow.index, virtualRow)
                            : null
                        })
                      : rows.map((row, index) => renderRow(row, index))}
                    {virtualized && paddingBottom > 0 ? (
                      <tr aria-hidden="true">
                        <td
                          colSpan={visibleColumns.length + (selection ? 1 : 0)}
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
                      colSpan={visibleColumns.length + (selection ? 1 : 0)}
                      className="tanstack-table-empty"
                    >
                      {empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SimpleBar>
        </div>
      
      {summary !== undefined && summary !== null ? (
        <div className="tanstack-table-summary">{summary}</div>
      ) : null}
      {footer !== undefined && footer !== null ? (
        <div className="tanstack-table-pagination">{footer}</div>
      ) : null}
      </Spin>
    </div>
  )
}

export const TanstackTable = forwardRef(TanstackTableInner) as <
  Data extends RowData
>(
  props: TanstackTableProps<typeof appTableFeatures, Data> &
    RefAttributes<TanstackTableRef>
) => ReactElement
