import {
  columnFilteringFeature,
  columnSizingFeature,
  columnResizingFeature,
  createExpandedRowModel,
  createFilteredRowModel,
  createSortedRowModel,
  filterFns,
  rowExpandingFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures
} from '@tanstack/react-table'
import type {
  Column,
  ColumnDef,
  RowData,
  SortDirection,
  TableFeatures
} from '@tanstack/react-table'
import { Button, Tooltip } from 'antd'
import type { TableProps } from 'antd'
import type { CSSProperties, Key, ReactNode } from 'react'
import { TableHeaderSearch } from '@/components/tanstackTable/headerSearch'
import type {
  TableColumnMeta,
  TanstackTableColumn,
  TanstackTableColumnGroup,
  TanstackTableColumns
} from '@/components/tanstackTable/type'

export const appTableFeatures = tableFeatures({
  columnSizingFeature,
  columnResizingFeature,
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel()
})

export type AppTableFeatures = typeof appTableFeatures

type SortOrder = 'ascend' | 'descend' | null
type FilterValue = Array<Key | boolean>

export interface ColumnFilterRenderContext<Data extends object> {
  column: TanstackTableColumn<Data>
  columnId: string
  selectedKeys: Array<Key | boolean>
}

export interface ToTanstackColumnDefsOptions<Data extends object> {
  loading?: boolean
  sortColumns?: Array<{
    column: TanstackTableColumn<Data>
    order: SortOrder
  }>
  filters?: Record<string, FilterValue>
  locale?: TableProps<Data>['locale']
  showSorterTooltip?: TableProps<Data>['showSorterTooltip']
  selectedFilters?: Record<string, Array<Key | boolean>>
  renderFilter?: (context: ColumnFilterRenderContext<Data>) => ReactNode
}

export function getDataIndexValue<Row extends object>(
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

export function getColumnId<Data>(
  column: TanstackTableColumn<Data> | TanstackTableColumnGroup<Data>,
  index: number,
  path: number[] = []
) {
  if (column.key !== undefined && column.key !== null) {
    return String(column.key)
  }

  if ('dataIndex' in column && column.dataIndex !== undefined) {
    const key = Array.isArray(column.dataIndex)
      ? column.dataIndex.map(String).join('.')
      : String(column.dataIndex)

    if (key) return key
  }

  return `column-${[...path, index].join('-')}`
}

function getColumnTitleText<Data>(
  column: TanstackTableColumn<Data> | TanstackTableColumnGroup<Data>,
  fallback: string
) {
  if (
    column.title === undefined ||
    column.title === null ||
    typeof column.title === 'function'
  ) {
    return fallback
  }

  return String(column.title)
}

function getColumnFixed<Data>(
  column: TanstackTableColumn<Data> | TanstackTableColumnGroup<Data>
): TableColumnMeta['fixed'] {
  if (
    column.fixed === true ||
    column.fixed === 'left' ||
    column.fixed === 'start'
  ) {
    return 'left'
  }

  if (column.fixed === 'right' || column.fixed === 'end') {
    return 'right'
  }

  return false
}

function getResponsiveBreakpoint(
  responsive: TanstackTableColumn<unknown>['responsive']
): TableColumnMeta['responsive'] {
  if (!responsive?.length) return undefined

  const breakpoints = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const
  const firstVisible = breakpoints.find((breakpoint) =>
    responsive.includes(breakpoint)
  )

  if (firstVisible === undefined || firstVisible === 'xs') return undefined
  if (firstVisible === 'sm' || firstVisible === 'md' || firstVisible === 'lg') {
    return firstVisible
  }

  return 'lg'
}

function getSorterTooltipProps<Data>(
  showSorterTooltip: TableProps<Data>['showSorterTooltip']
) {
  if (typeof showSorterTooltip !== 'object' || showSorterTooltip === null) {
    return {}
  }

  const tooltipProps = { ...showSorterTooltip }
  delete tooltipProps.target

  return tooltipProps
}

function getSorterTooltipTitle<Data>(
  sortOrder: SortOrder,
  locale: TableProps<Data>['locale']
) {
  if (sortOrder === 'ascend') {
    return locale?.triggerDesc ?? '点击降序'
  }
  if (sortOrder === 'descend') {
    return locale?.cancelSort ?? '取消排序'
  }

  return locale?.triggerAsc ?? '点击升序'
}

function resolveColumnTitle<Data extends object>(
  column: TanstackTableColumn<Data>,
  options: ToTanstackColumnDefsOptions<Data>,
  sortOrder: SortOrder
) {
  if (typeof column.title !== 'function') {
    return column.title
  }

  return column.title({
    sortOrder,
    sortColumns: options.sortColumns,
    filters: options.filters ?? {}
  })
}

function resolveGroupTitle<Data extends object>(
  column: TanstackTableColumnGroup<Data>,
  options: ToTanstackColumnDefsOptions<Data>
) {
  if (typeof column.title !== 'function') {
    return column.title
  }

  return column.title({
    sortColumns: options.sortColumns,
    filters: options.filters ?? {}
  })
}

function getColumnCompare<Data extends object>(
  column: TanstackTableColumn<Data>
) {
  if (typeof column.sorter === 'function') return column.sorter
  if (typeof column.sorter === 'object') return column.sorter?.compare

  return undefined
}

function createColumnDef<Data extends object>(
  column: TanstackTableColumn<Data>,
  index: number,
  path: number[],
  options: ToTanstackColumnDefsOptions<Data>
): ColumnDef<AppTableFeatures, Data> | null {
  if (column.hidden === true) return null

  const id = getColumnId(column, index, path)
  const label = getColumnTitleText(column, id)
  const compare = getColumnCompare(column)
  const initialSortOrder = (
    column.sortOrder !== undefined ? column.sortOrder : column.defaultSortOrder
  ) as SortOrder | undefined

  return {
    id,
    accessorFn: (row) => getDataIndexValue(row, column.dataIndex),
    header: ({ column: tableColumn }) => {
      const sortDirection = tableColumn.getIsSorted()
      const sortOrder: SortOrder =
        sortDirection === 'asc'
          ? 'ascend'
          : sortDirection === 'desc'
            ? 'descend'
            : null
      const title = resolveColumnTitle(column, options, sortOrder)
      const sortIcon = column.sortIcon
        ? column.sortIcon({ sortOrder })
        : sortDirection === 'asc'
          ? ' ↑'
          : sortDirection === 'desc'
            ? ' ↓'
            : ''
      const sortNode = tableColumn.getCanSort() ? (
        <Button
          type="text"
          size="small"
          className="tanstack-table-sort"
          aria-label={`排序${label}`}
          onClick={tableColumn.getToggleSortingHandler()}
        >
          {title}
          {sortIcon}
        </Button>
      ) : (
        <span>{title}</span>
      )
      const sortWithTooltip =
        tableColumn.getCanSort() && options.showSorterTooltip !== false ? (
          <Tooltip
            {...getSorterTooltipProps(options.showSorterTooltip)}
            title={getSorterTooltipTitle(sortOrder, options.locale)}
          >
            {sortNode}
          </Tooltip>
        ) : (
          sortNode
        )

      return (
        <span className="tanstack-table-heading">
          {sortWithTooltip}
          {column.search ? (
            <TableHeaderSearch
              title={label}
              search={column.search}
              loading={options.loading === true}
            />
          ) : null}
          {column.filters !== undefined ||
          column.filterDropdown !== undefined ? (
            options.renderFilter?.({
              column,
              columnId: id,
              selectedKeys:
                options.selectedFilters?.[id] ??
                (column.filteredValue ??
                  column.defaultFilteredValue ??
                  [])
            })
          ) : null}
        </span>
      )
    },
    enableSorting: Boolean(column.sorter),
    enableMultiSort:
      typeof column.sorter === 'object' && Boolean(column.sorter?.multiple),
    sortFn:
      compare !== undefined
        ? (rowA, rowB) => compare(rowA.original, rowB.original)
        : () => 0,
    sortDescFirst: initialSortOrder === 'descend',
    minSize: typeof column.minWidth === 'number' ? column.minWidth : undefined,
    size: typeof column.width === 'number' ? column.width : undefined,
    enableColumnFilter:
      column.filters !== undefined || column.onFilter !== undefined,
    filterFn: (row, _columnId, filterValue) => {
      const values = Array.isArray(filterValue) ? filterValue : [filterValue]

      return values.some((filterKey) =>
        column.onFilter
          ? column.onFilter(filterKey as Key | boolean, row.original)
          : String(getDataIndexValue(row.original, column.dataIndex)) ===
            String(filterKey)
      )
    },
    meta: {
      align: column.align,
      fixed: getColumnFixed(column),
      label,
      responsive: getResponsiveBreakpoint(column.responsive),
      className: column.className,
      column: column as TanstackTableColumn<unknown>,
      renderCell: (value, record, renderIndex) => {
        const rendered = column.render
          ? column.render(value, record as Data, renderIndex)
          : value === null || value === undefined
            ? ''
            : (value as ReactNode)

        return rendered as
          | ReactNode
          | { children: ReactNode; props?: Record<string, unknown> }
      }
    } satisfies TableColumnMeta
  }
}

function createColumnGroupDef<Data extends object>(
  column: TanstackTableColumnGroup<Data>,
  index: number,
  path: number[],
  options: ToTanstackColumnDefsOptions<Data>
): ColumnDef<AppTableFeatures, Data> | null {
  if (column.hidden === true) return null

  const id = getColumnId(column, index, path)
  const children = toTanstackColumnDefs(column.children, options, [
    ...path,
    index
  ])

  if (!children.length) return null

  return {
    id,
    header: () => resolveGroupTitle(column, options),
    columns: children,
    meta: {
      align: column.align,
      fixed: getColumnFixed(column),
      label: getColumnTitleText(column, id),
      className: column.className,
      column: column as TanstackTableColumnGroup<unknown>
    } satisfies TableColumnMeta
  }
}

export function toTanstackColumnDefs<Data extends object>(
  columns: TanstackTableColumns<Data>,
  options: ToTanstackColumnDefsOptions<Data> = {},
  path: number[] = []
): Array<ColumnDef<AppTableFeatures, Data>> {
  return columns.flatMap((column, index) => {
    if ('children' in column && Array.isArray(column.children)) {
      const group = createColumnGroupDef(column, index, path, options)
      return group ? [group] : []
    }

    const definition = createColumnDef(
      column as TanstackTableColumn<Data>,
      index,
      path,
      options
    )

    return definition ? [definition] : []
  })
}

export function getTableColumnMeta<
  Features extends TableFeatures,
  Row extends RowData
>(column: { columnDef: ColumnDef<Features, Row> }) {
  return column.columnDef.meta as TableColumnMeta | undefined
}

export function getTableColumnStyle<Row extends RowData>(
  column: Column<AppTableFeatures, Row>,
  columns: Column<AppTableFeatures, Row>[],
  index: number,
  leadingWidth = 0,
  widthScale = 1
): CSSProperties {
  const fixed = getTableColumnMeta(column)?.fixed

  if (fixed === 'left') {
    const left = columns
      .slice(0, index)
      .filter((item) => getTableColumnMeta(item)?.fixed === 'left')
      .reduce(
        (width, item) => width + item.getSize() * widthScale,
        leadingWidth * widthScale
      )

    return {
      position: 'sticky',
      left
    }
  }

  if (fixed === 'right') {
    const right = columns
      .slice(index + 1)
      .filter((item) => getTableColumnMeta(item)?.fixed === 'right')
      .reduce((width, item) => width + item.getSize() * widthScale, 0)

    return {
      position: 'sticky',
      right
    }
  }

  return {}
}

export function flattenTableColumns<Data extends object>(
  columns: TanstackTableColumns<Data>,
  path: number[] = []
): Array<TanstackTableColumn<Data> & { id: string }> {
  return columns.flatMap((column, index) => {
    if ('children' in column && Array.isArray(column.children)) {
      return flattenTableColumns(column.children, [...path, index])
    }

    return [
      {
        ...column,
        id: getColumnId(column, index, path)
      }
    ]
  })
}

export function getSortingFromColumns<Data extends object>(
  columns: TanstackTableColumns<Data>
) {
  return flattenTableColumns(columns).flatMap((column) => {
    const order =
      column.sortOrder !== undefined
        ? column.sortOrder
        : column.defaultSortOrder

    if (order !== 'ascend' && order !== 'descend') return []

    return [{ id: column.id, desc: order === 'descend' }]
  })
}

export function hasControlledSorting<Data extends object>(
  columns: TanstackTableColumns<Data>
) {
  return flattenTableColumns(columns).some(
    (column) => column.sortOrder !== undefined
  )
}

export function getColumnSizingFromColumns<Data extends object>(
  columns: TanstackTableColumns<Data>
) {
  return Object.fromEntries(
    flattenTableColumns(columns).flatMap((column) =>
      typeof column.width === 'number' ? [[column.id, column.width] as const] : []
    )
  )
}

export function getControlledFilters<Data extends object>(
  columns: TanstackTableColumns<Data>
) {
  return flattenTableColumns(columns).flatMap((column) => {
    const value =
      column.filteredValue !== undefined
        ? column.filteredValue
        : column.defaultFilteredValue

    if (value === undefined || value === null || value.length === 0) return []

    return [{ id: column.id, value: value as unknown[] }]
  })
}

export function hasControlledFilters<Data extends object>(
  columns: TanstackTableColumns<Data>
) {
  return flattenTableColumns(columns).some(
    (column) => column.filteredValue !== undefined
  )
}

export function getFilterValues<Data extends object>(
  columns: TanstackTableColumns<Data>,
  filters: Array<{ id: string; value: unknown }>
) {
  const leaves = flattenTableColumns(columns)
  const valueByColumnId = new Map(
    filters.map((filter) => [filter.id, filter.value])
  )
  const result: Record<string, FilterValue | null> = {}

  leaves.forEach((column) => {
    if (column.filters === undefined && column.onFilter === undefined) return

    result[column.id] = (valueByColumnId.get(column.id) as FilterValue) ?? null
  })

  return result
}

export function getSortDirection(
  sortOrder: SortOrder
): SortDirection | false {
  if (sortOrder === 'ascend') return 'asc'
  if (sortOrder === 'descend') return 'desc'

  return false
}
