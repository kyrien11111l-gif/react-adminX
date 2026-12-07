import { Spin } from 'antd'
import { useTable } from '@tanstack/react-table'
import type {
  ColumnFiltersState,
  ColumnSizingState,
  ExpandedState,
  Row as TableRow,
  SortingState,
  Updater
} from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { CSSProperties, Key, Ref } from 'react'
import { TableHeaderFilter } from '@/components/tanstackTable/headerFilter'
import {
  DEFAULT_EXPAND_WIDTH,
  DEFAULT_PAGE_SIZE,
  DEFAULT_SELECTION_WIDTH,
  applyColumnDefaults,
  buildFilters,
  buildSorter,
  getExpandedKeys,
  getExpandedState,
  resolveSemanticValue,
  resolveTableRowKey
} from '@/components/tanstackTable/helpers'
import type {
  SemanticClassNames,
  SemanticStyles,
  TableAction
} from '@/components/tanstackTable/helpers'
import { SelectionHeader } from '@/components/tanstackTable/selection'
import { TableBody } from '@/components/tanstackTable/tableBody'
import { TableHeader } from '@/components/tanstackTable/tableHeader'
import { TablePagination } from '@/components/tanstackTable/tablePagination'
import { TableBodyRow } from '@/components/tanstackTable/tableRow'
import type {
  TanstackTableProps,
  TanstackTableRef
} from '@/components/tanstackTable/type'
import { useResizeGuide } from '@/components/tanstackTable/useResizeGuide'
import { useScrollSync } from '@/components/tanstackTable/useScrollSync'
import {
  appTableFeatures,
  flattenTableColumns,
  getColumnSizingFromColumns,
  getControlledFilters,
  getSortingFromColumns,
  getTableColumnMeta,
  hasControlledFilters,
  hasControlledSorting,
  toTanstackColumnDefs
} from '@/components/tanstackTable/utils'
import type { ColumnFilterRenderContext } from '@/components/tanstackTable/utils'
import { joinClassNames } from '@/utils/classNames'
import '@/components/tanstackTable/style.css'

export type {
  TanstackTableColumn,
  TanstackTableColumns,
  TanstackTableProps,
  TanstackTableRef
} from '@/components/tanstackTable/type'

export function TanstackTable<Data extends object>({
  ref,
  columns = [],
  dataSource = [],
  rowKey,
  loading = false,
  pagination,
  rowSelection,
  expandable,
  size,
  virtual = false,
  bordered = false,
  scroll,
  showHeader = true,
  locale,
  summary,
  footer,
  title,
  rowClassName,
  onRow,
  onHeaderRow,
  onChange,
  onScroll,
  showSorterTooltip,
  tableLayout,
  column: defaultColumn,
  className,
  rootClassName,
  style,
  classNames,
  styles,
  ariaLabel = '数据表格',
  onColumnSizingChange
}: TanstackTableProps<Data> & { ref?: Ref<TanstackTableRef> }) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const headerViewportRef = useRef<HTMLDivElement | null>(null)
  const scrollableNodeRef = useRef<HTMLDivElement | null>(null)
  const { gridRef, resizeGuideRef, resizingColumnId, startResize } =
    useResizeGuide()
  const density =
    size === 'small' ? 'small' : size === 'large' ? 'large' : 'medium'
  const loadingProps =
    typeof loading === 'object' && loading !== null
      ? { spinning: true, ...loading }
      : { spinning: loading }
  const isLoading = loadingProps.spinning !== false

  const resolvedColumns = useMemo(
    () => (defaultColumn ? applyColumnDefaults(columns, defaultColumn) : columns),
    [columns, defaultColumn]
  )
  const tablePropsSnapshot = {
    columns: resolvedColumns,
    dataSource,
    rowKey,
    loading,
    pagination,
    rowSelection,
    expandable,
    size,
    virtual,
    scroll,
    showHeader,
    locale,
    rowClassName,
    onRow,
    onHeaderRow,
    onChange,
    onScroll,
    showSorterTooltip,
    tableLayout,
    column: defaultColumn,
    className,
    rootClassName,
    style,
    ariaLabel
  }
  const semanticClassNames = resolveSemanticValue(
    classNames as unknown as
      | SemanticClassNames
      | ((info: { props: unknown }) => SemanticClassNames)
      | undefined,
    tablePropsSnapshot
  )
  const semanticStyles = resolveSemanticValue(
    styles as unknown as
      | SemanticStyles
      | ((info: { props: unknown }) => SemanticStyles)
      | undefined,
    tablePropsSnapshot
  )

  const controlledSorting = useMemo(
    () => getSortingFromColumns(resolvedColumns),
    [resolvedColumns]
  )
  const isSortingControlled = useMemo(
    () => hasControlledSorting(resolvedColumns),
    [resolvedColumns]
  )
  const [internalSorting, setInternalSorting] =
    useState<SortingState>(controlledSorting)
  const sorting = isSortingControlled ? controlledSorting : internalSorting

  const controlledFilters = useMemo(
    () => getControlledFilters(resolvedColumns) as ColumnFiltersState,
    [resolvedColumns]
  )
  const isFiltersControlled = useMemo(
    () => hasControlledFilters(resolvedColumns),
    [resolvedColumns]
  )
  const [internalFilters, setInternalFilters] =
    useState<ColumnFiltersState>(controlledFilters)
  const columnFilters = isFiltersControlled
    ? controlledFilters
    : internalFilters

  const propColumnSizing = useMemo(
    () => getColumnSizingFromColumns(resolvedColumns),
    [resolvedColumns]
  )
  const [columnSizing, setColumnSizing] =
    useState<ColumnSizingState>(propColumnSizing)

  useEffect(() => {
    setColumnSizing(propColumnSizing)
  }, [propColumnSizing])

  const controlledExpanded = useMemo(
    () => getExpandedState(expandable?.expandedRowKeys),
    [expandable?.expandedRowKeys]
  )
  const isExpandedControlled = expandable?.expandedRowKeys !== undefined
  const [internalExpanded, setInternalExpanded] = useState<ExpandedState>(() => {
    if (expandable?.defaultExpandAllRows) return true
    if (expandable?.defaultExpandedRowKeys) {
      return getExpandedState(expandable.defaultExpandedRowKeys)
    }

    return {}
  })
  const expanded = isExpandedControlled ? controlledExpanded : internalExpanded

  const [internalSelectedRowKeys, setInternalSelectedRowKeys] = useState<Key[]>(
    rowSelection?.defaultSelectedRowKeys ?? []
  )
  const currentSelectedRowKeys =
    rowSelection?.selectedRowKeys ?? internalSelectedRowKeys
  const selectedKeySet = useMemo(
    () => new Set(currentSelectedRowKeys.map(String)),
    [currentSelectedRowKeys]
  )

  const [internalPage, setInternalPage] = useState(1)
  const [internalPageSize, setInternalPageSize] = useState(DEFAULT_PAGE_SIZE)

  function resolveRowKey(record: Data, index: number): Key {
    return resolveTableRowKey(record, index, rowKey)
  }

  function getLeafColumns() {
    return flattenTableColumns(resolvedColumns)
  }

  function handleSortingChange(updater: Updater<SortingState>) {
    const next = typeof updater === 'function' ? updater(sorting) : updater

    if (!isSortingControlled) setInternalSorting(next)
    emitChange('sort', { sorting: next })
  }

  function handleFiltersChange(updater: Updater<ColumnFiltersState>) {
    const next =
      typeof updater === 'function' ? updater(columnFilters) : updater

    if (!isFiltersControlled) setInternalFilters(next)
    setInternalPage(1)
    emitChange('filter', {
      filters: next,
      pagination: { current: 1, pageSize: paginationPageSize }
    })
  }

  function handleColumnSizingChange(updater: Updater<ColumnSizingState>) {
    setColumnSizing((current) =>
      typeof updater === 'function' ? updater(current) : updater
    )
    onColumnSizingChange?.(updater)
  }

  function handleExpandedChange(updater: Updater<ExpandedState>) {
    const next = typeof updater === 'function' ? updater(expanded) : updater

    if (!isExpandedControlled) setInternalExpanded(next)
    expandable?.onExpandedRowsChange?.(
      getExpandedKeys(
        next,
        dataSource,
        resolveRowKey,
        expandable?.childrenColumnName
      )
    )
  }

  const tableColumns = toTanstackColumnDefs(resolvedColumns, {
    loading: isLoading,
    sortColumns: sorting.flatMap((sort) => {
      const column = getLeafColumns().find((item) => item.id === sort.id)
      return column
        ? [{ column, order: sort.desc ? 'descend' : 'ascend' } as const]
        : []
    }),
    filters: Object.fromEntries(
      Object.entries(buildFilters(resolvedColumns, columnFilters)).filter(
        ([, value]) => value !== null
      )
    ) as Record<string, Array<Key | boolean>>,
    locale,
    showSorterTooltip,
    selectedFilters: Object.fromEntries(
      columnFilters.map((filter) => [
        filter.id,
        (filter.value as Array<Key | boolean>) ?? []
      ])
    ),
    renderFilter: ({
      column,
      columnId,
      selectedKeys
    }: ColumnFilterRenderContext<Data>) => (
      <TableHeaderFilter
        column={column}
        columnId={columnId}
        selectedKeys={selectedKeys}
        locale={locale}
        onConfirm={(nextKeys) => handleFilterConfirm(columnId, nextKeys)}
        onReset={() => handleFilterConfirm(columnId, [])}
      />
    )
  })

  const table = useTable({
    features: appTableFeatures,
    columns: tableColumns,
    data: dataSource,
    state: {
      sorting,
      columnFilters,
      columnSizing,
      expanded
    },
    onSortingChange: handleSortingChange,
    onColumnFiltersChange: handleFiltersChange,
    onColumnSizingChange: handleColumnSizingChange,
    onExpandedChange: handleExpandedChange,
    getRowId: (record, index) => String(resolveRowKey(record, index)),
    getSubRows: expandable
      ? (record) => {
          const childrenName = expandable.childrenColumnName ?? 'children'
          return (record as Record<PropertyKey, unknown>)[childrenName] as
            | Data[]
            | undefined
        }
      : undefined,
    getRowCanExpand: expandable
      ? (row) =>
          expandable.rowExpandable
            ? expandable.rowExpandable(row.original)
            : expandable.expandedRowRender !== undefined ||
              row.subRows.length > 0
      : undefined,
    enableSortingRemoval: true,
    paginateExpandedRows: true
  })

  const visibleColumns = table.getAllLeafColumns()
  const leftFixedColumns = visibleColumns.filter(
    (column) => getTableColumnMeta(column)?.fixed === 'left'
  )
  const rightFixedColumns = visibleColumns.filter(
    (column) => getTableColumnMeta(column)?.fixed === 'right'
  )
  const leftFixedIndex = new Map(
    leftFixedColumns.map((column, index) => [column.id, index])
  )
  const rightFixedIndex = new Map(
    rightFixedColumns.map((column, index) => [column.id, index])
  )
  const selectionWidth =
    rowSelection?.columnWidth === undefined
      ? DEFAULT_SELECTION_WIDTH
      : typeof rowSelection.columnWidth === 'number'
        ? rowSelection.columnWidth
        : DEFAULT_SELECTION_WIDTH
  const expandWidth =
    expandable?.columnWidth === undefined
      ? DEFAULT_EXPAND_WIDTH
      : typeof expandable.columnWidth === 'number'
        ? expandable.columnWidth
        : DEFAULT_EXPAND_WIDTH
  const hasSelection = Boolean(rowSelection)
  const hasExpandColumn = Boolean(
    expandable && expandable.showExpandColumn !== false
  )
  const leadingWidth =
    (hasSelection ? selectionWidth : 0) +
    (hasExpandColumn ? expandWidth : 0)
  const leadingColumnCount = (hasSelection ? 1 : 0) + (hasExpandColumn ? 1 : 0)
  const selectionHasLeftEdge = leftFixedColumns.length === 0 && !hasExpandColumn
  const expandHasLeftEdge = leftFixedColumns.length === 0 && hasExpandColumn

  const allRows = table.getRowModel().rows
  const paginationConfig = pagination === false ? undefined : pagination
  const paginationEnabled = pagination !== false
  const paginationTotal = paginationConfig?.total ?? allRows.length
  const paginationPageSize = paginationConfig?.pageSize ?? internalPageSize
  const maxPage = Math.max(1, Math.ceil(paginationTotal / paginationPageSize))
  const paginationCurrent = Math.min(
    paginationConfig?.current ?? internalPage,
    maxPage
  )
  const rows =
    paginationEnabled && paginationTotal <= allRows.length
      ? allRows.slice(
          (paginationCurrent - 1) * paginationPageSize,
          paginationCurrent * paginationPageSize
        )
      : allRows
  const pageRecords = rows.map((row) => row.original)
  const hidePagination =
    !paginationEnabled ||
    (paginationConfig?.hideOnSinglePage === true &&
      paginationTotal <= paginationPageSize)

  const computedWidth = visibleColumns.reduce(
    (width, column) => width + column.getSize(),
    leadingWidth
  )
  const scrollX = scroll?.x
  const tableMinWidth: CSSProperties['minWidth'] =
    typeof scrollX === 'number'
      ? Math.max(computedWidth, scrollX)
      : typeof scrollX === 'string'
        ? scrollX
        : scrollX === true
          ? 'max-content'
          : computedWidth
  const maxHeight = scroll?.y
  const columnWidthScale =
    computedWidth > 0 && typeof tableMinWidth === 'number'
      ? tableMinWidth / computedWidth
      : 1
  const resizeObserverDependency =
    typeof tableMinWidth === 'number' ? tableMinWidth : undefined

  const pageKeys = rows.map((row, index) => resolveRowKey(row.original, index))
  const selectedOnPage = pageKeys.filter((key) =>
    selectedKeySet.has(String(key))
  )
  const allSelected =
    pageKeys.length > 0 && selectedOnPage.length === pageKeys.length

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual exposes a mutable instance for row measurements and scrolling
  const rowVirtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: virtual ? rows.length : 0,
    enabled: virtual,
    getScrollElement: () => scrollableNodeRef.current,
    estimateSize: () => (density === 'small' ? 40 : density === 'large' ? 56 : 48),
    getItemKey: (index) => rows[index]?.id ?? index,
    overscan: 8,
    useFlushSync: false
  })
  const virtualRows = virtual ? rowVirtualizer.getVirtualItems() : []
  const paddingTop = virtualRows[0]?.start ?? 0
  const paddingBottom = virtualRows.length
    ? rowVirtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end
    : 0

  useScrollSync({
    rootRef,
    headerViewportRef,
    scrollableNodeRef,
    dependency: resizeObserverDependency
  })

  useEffect(() => {
    if (scroll?.scrollToFirstRowOnChange) {
      scrollableNodeRef.current?.scrollTo({ top: 0 })
    }
  }, [
    columnFilters,
    paginationCurrent,
    scroll?.scrollToFirstRowOnChange,
    sorting
  ])

  function emitChange(
    action: TableAction,
    overrides: {
      sorting?: SortingState
      filters?: ColumnFiltersState
      pagination?: { current: number; pageSize: number }
      data?: Data[]
    } = {}
  ) {
    if (!onChange) return

    const nextPagination = overrides.pagination ?? {
      current: paginationCurrent,
      pageSize: paginationPageSize
    }

    onChange(
      {
        ...paginationConfig,
        current: nextPagination.current,
        pageSize: nextPagination.pageSize,
        total: paginationTotal
      },
      buildFilters(resolvedColumns, overrides.filters ?? columnFilters),
      buildSorter(overrides.sorting ?? sorting, resolvedColumns),
      {
        action,
        currentDataSource: overrides.data ?? pageRecords
      }
    )
  }

  function handleFilterConfirm(columnId: string, keys: Array<Key | boolean>) {
    const nextFilters = columnFilters.filter(
      (filter) => filter.id !== columnId
    )

    if (keys.length) {
      nextFilters.push({ id: columnId, value: keys })
    }

    handleFiltersChange(nextFilters)
  }

  function handlePaginationChange(nextCurrent: number, nextPageSize: number) {
    setInternalPage(nextCurrent)
    setInternalPageSize(nextPageSize)
    paginationConfig?.onChange?.(nextCurrent, nextPageSize)

    const nextRows =
      paginationEnabled && paginationTotal <= allRows.length
        ? allRows.slice(
            (nextCurrent - 1) * nextPageSize,
            nextCurrent * nextPageSize
          )
        : allRows

    emitChange('paginate', {
      pagination: { current: nextCurrent, pageSize: nextPageSize },
      data: nextRows.map((row) => row.original)
    })
  }

  function getSelectedRows(keys: Key[]) {
    const keySet = new Set(keys.map(String))

    return dataSource.filter((record, index) =>
      keySet.has(String(resolveRowKey(record, index)))
    )
  }

  function setSelectedKeys(nextKeys: Key[]) {
    if (rowSelection?.selectedRowKeys === undefined) {
      setInternalSelectedRowKeys(nextKeys)
    }
  }

  function emitSelectionChange(
    nextKeys: Key[],
    type: 'all' | 'none' | 'invert' | 'single' | 'multiple'
  ) {
    setSelectedKeys(nextKeys)
    rowSelection?.onChange?.(nextKeys, getSelectedRows(nextKeys), { type })
  }

  function handleSelectRow(
    record: Data,
    checked: boolean,
    event: { nativeEvent: Event },
    rowIndex: number
  ) {
    const key = resolveRowKey(record, rowIndex)
    const isRadio = rowSelection?.type === 'radio'
    const nextKeys = isRadio
      ? checked
        ? [key]
        : []
      : checked
        ? currentSelectedRowKeys.some(
            (currentKey) => String(currentKey) === String(key)
          )
          ? currentSelectedRowKeys
          : [...currentSelectedRowKeys, key]
        : currentSelectedRowKeys.filter(
            (currentKey) => String(currentKey) !== String(key)
          )

    emitSelectionChange(nextKeys, 'single')
    rowSelection?.onSelect?.(
      record,
      checked,
      getSelectedRows(nextKeys),
      event.nativeEvent
    )
  }

  function handleSelectAll(checked: boolean) {
    const pageKeySet = new Set(pageKeys.map(String))
    const nextKeys = checked
      ? [
          ...currentSelectedRowKeys,
          ...pageKeys.filter((key) => !selectedKeySet.has(String(key)))
        ]
      : currentSelectedRowKeys.filter((key) => !pageKeySet.has(String(key)))

    emitSelectionChange(nextKeys, checked ? 'all' : 'none')
  }

  function handleSelectInvert() {
    const pageKeySet = new Set(pageKeys.map(String))
    const nextKeys = [
      ...currentSelectedRowKeys.filter((key) => !pageKeySet.has(String(key))),
      ...pageKeys.filter((key) => !selectedKeySet.has(String(key)))
    ]

    emitSelectionChange(nextKeys, 'invert')
  }

  function handleSelectNone() {
    emitSelectionChange([], 'none')
  }

  function handleToggleRow(row: TableRow<typeof appTableFeatures, Data>) {
    const nextExpanded = !row.getIsExpanded()
    row.toggleExpanded()
    expandable?.onExpand?.(nextExpanded, row.original)
  }

  useImperativeHandle(
    ref,
    () => ({
      nativeElement: rootRef.current as HTMLDivElement,
      scrollTo({ index, key, top, offset = 0, align = 'nearest' }) {
        const scrollableNode = scrollableNodeRef.current
        if (!scrollableNode) return

        if (top !== undefined) {
          scrollableNode.scrollTo({ top })
          return
        }

        let targetIndex = index
        if (key !== undefined) {
          targetIndex = rows.findIndex(
            (row) => String(row.id) === String(key)
          )
        }

        if (targetIndex === undefined || targetIndex < 0) return

        if (virtual) {
          rowVirtualizer.scrollToIndex(targetIndex, {
            align: align === 'end' ? 'end' : 'start'
          })
          return
        }

        const target = scrollableNode.querySelector<HTMLElement>(
          `[data-table-row-index="${targetIndex}"]`
        )
        if (!target) return

        target.scrollIntoView({
          block:
            align === 'center'
              ? 'center'
              : align === 'end'
                ? 'end'
                : 'start'
        })
        if (offset) scrollableNode.scrollTop += offset
      }
    }),
    [rowVirtualizer, rows, virtual]
  )

  const emptyContent =
    locale?.emptyText === undefined
      ? undefined
      : typeof locale.emptyText === 'function'
        ? locale.emptyText()
        : locale.emptyText
  const titleContent = title?.(pageRecords)
  const footerContent = footer?.(pageRecords)
  const summaryContent = summary?.(pageRecords)
  const headerGroups = table.getHeaderGroups()
  const headerRowCount = headerGroups.length
  const selectionHeaderNode = rowSelection ? (
    <SelectionHeader<Data>
      rowSelection={rowSelection}
      locale={locale}
      allSelected={allSelected}
      selectedOnPageCount={selectedOnPage.length}
      pageKeys={pageKeys}
      onSelectAll={handleSelectAll}
      onSelectInvert={handleSelectInvert}
      onSelectNone={handleSelectNone}
    />
  ) : null
  const expandHeaderNode = hasExpandColumn
    ? typeof expandable?.columnTitle === 'function'
      ? expandable.columnTitle({ expandIcon: null })
      : expandable?.columnTitle
    : undefined

  return (
    <div
      ref={rootRef}
      className={joinClassNames(
        'tanstack-table',
        className,
        rootClassName,
        semanticClassNames?.root
      )}
      data-density={density}
      data-bordered={bordered ? 'true' : 'false'}
      data-resizing={resizingColumnId ? 'true' : 'false'}
      style={{ height: '100%', ...semanticStyles?.root, ...style }}
    >
      <Spin {...loadingProps} className="tanstack-table-spin">
        {titleContent !== undefined && titleContent !== null ? (
          <div
            className={joinClassNames(
              'tanstack-table-title',
              semanticClassNames?.title
            )}
            style={semanticStyles?.title}
          >
            {titleContent}
          </div>
        ) : null}
        <div
          ref={gridRef}
          className={joinClassNames(
            'tanstack-table-grid',
            semanticClassNames?.section,
            semanticClassNames?.content
          )}
          style={{
            ...semanticStyles?.section,
            ...semanticStyles?.content
          }}
        >
          {showHeader ? (
            <TableHeader<Data>
              table={table}
              headerGroups={headerGroups}
              headerRowCount={headerRowCount}
              visibleColumns={visibleColumns}
              hasSelection={hasSelection}
              hasExpandColumn={hasExpandColumn}
              selectionWidth={selectionWidth}
              expandWidth={expandWidth}
              selectionHasLeftEdge={selectionHasLeftEdge}
              expandHasLeftEdge={expandHasLeftEdge}
              columnWidthScale={columnWidthScale}
              leadingWidth={leadingWidth}
              leftFixedIndex={leftFixedIndex}
              rightFixedIndex={rightFixedIndex}
              tableMinWidth={tableMinWidth}
              isLoading={isLoading}
              headerViewportRef={headerViewportRef}
              onHeaderRow={onHeaderRow}
              wrapperClassName={semanticClassNames?.header?.wrapper}
              wrapperStyle={semanticStyles?.header?.wrapper}
              rowClassName={semanticClassNames?.header?.row}
              rowStyle={semanticStyles?.header?.row}
              cellClassName={semanticClassNames?.header?.cell}
              cellStyle={semanticStyles?.header?.cell}
              selectionHeader={selectionHeaderNode}
              expandHeader={expandHeaderNode}
              onResizeStart={startResize}
            />
          ) : null}
          <TableBody<Data>
            ariaLabel={ariaLabel}
            isLoading={isLoading}
            tableMinWidth={tableMinWidth}
            tableLayout={tableLayout}
            visibleColumns={visibleColumns}
            hasSelection={hasSelection}
            hasExpandColumn={hasExpandColumn}
            selectionWidth={selectionWidth}
            expandWidth={expandWidth}
            leadingColumnCount={leadingColumnCount}
            rows={rows}
            virtual={virtual}
            virtualRows={virtualRows}
            paddingTop={paddingTop}
            paddingBottom={paddingBottom}
            emptyContent={emptyContent}
            maxHeight={maxHeight}
            scrollableNodeRef={scrollableNodeRef}
            onScroll={onScroll}
            wrapperClassName={semanticClassNames?.body?.wrapper}
            wrapperStyle={semanticStyles?.body?.wrapper}
            renderRow={(row, rowIndex, virtualRow) => (
              <TableBodyRow<Data>
                key={row.id}
                row={row}
                rowIndex={rowIndex}
                virtualRow={virtualRow}
                virtual={virtual}
                rowVirtualizer={rowVirtualizer}
                rowKey={rowKey}
                rowSelection={rowSelection}
                locale={locale}
                hasSelection={hasSelection}
                selectionWidth={selectionWidth}
                selectionHasLeftEdge={selectionHasLeftEdge}
                selectedKeySet={selectedKeySet}
                onSelectRow={handleSelectRow}
                hasExpandColumn={hasExpandColumn}
                expandHasLeftEdge={expandHasLeftEdge}
                columnWidthScale={columnWidthScale}
                expandable={expandable}
                onToggleRow={handleToggleRow}
                visibleColumns={visibleColumns}
                leftFixedIndex={leftFixedIndex}
                rightFixedIndex={rightFixedIndex}
                leadingWidth={leadingWidth}
                leadingColumnCount={leadingColumnCount}
                rowClassName={rowClassName}
                onRow={onRow}
                rowSemanticClassName={semanticClassNames?.body?.row}
                rowSemanticStyle={semanticStyles?.body?.row}
                cellSemanticClassName={semanticClassNames?.body?.cell}
                cellSemanticStyle={semanticStyles?.body?.cell}
              />
            )}
          />
          {resizingColumnId ? (
            <div
              ref={resizeGuideRef}
              className="tanstack-table-resize-guide"
              aria-hidden="true"
            />
          ) : null}
        </div>

        {summaryContent !== undefined && summaryContent !== null ? (
          <div className="tanstack-table-summary">{summaryContent}</div>
        ) : null}
        {footerContent !== undefined && footerContent !== null ? (
          <div
            className={joinClassNames(
              'tanstack-table-footer',
              semanticClassNames?.footer
            )}
            style={semanticStyles?.footer}
          >
            {footerContent}
          </div>
        ) : null}
        {hidePagination ? null : (
          <TablePagination
            config={paginationConfig}
            current={paginationCurrent}
            pageSize={paginationPageSize}
            total={paginationTotal}
            onChange={handlePaginationChange}
            className={semanticClassNames?.pagination?.root}
            style={semanticStyles?.pagination?.root}
          />
        )}
      </Spin>
    </div>
  )
}