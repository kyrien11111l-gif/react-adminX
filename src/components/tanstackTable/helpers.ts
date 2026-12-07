import type { TableColumnType, TableProps } from 'antd'
import type {
  ColumnFiltersState,
  ExpandedState,
  SortingState
} from '@tanstack/react-table'
import type { Key, ReactNode } from 'react'
import type { CSSProperties } from 'react'
import type {
  TanstackTableColumn,
  TanstackTableColumns,
  TanstackTableProps
} from '@/components/tanstackTable/type'
import {
  flattenTableColumns,
  getFilterValues
} from '@/components/tanstackTable/utils'

export const DEFAULT_SELECTION_WIDTH = 48
export const DEFAULT_EXPAND_WIDTH = 48
export const DEFAULT_PAGE_SIZE = 10

export interface SemanticClassNames {
  root?: string
  section?: string
  content?: string
  title?: string
  footer?: string
  header?: { wrapper?: string; row?: string; cell?: string }
  body?: { wrapper?: string; row?: string; cell?: string }
  pagination?: { root?: string }
}

export interface SemanticStyles {
  root?: CSSProperties
  section?: CSSProperties
  content?: CSSProperties
  title?: CSSProperties
  footer?: CSSProperties
  header?: {
    wrapper?: CSSProperties
    row?: CSSProperties
    cell?: CSSProperties
  }
  body?: {
    wrapper?: CSSProperties
    row?: CSSProperties
    cell?: CSSProperties
  }
  pagination?: { root?: CSSProperties }
}

export type TableChange<Data> = NonNullable<TableProps<Data>['onChange']>
export type TableChangeSorter<Data> = Parameters<TableChange<Data>>[2]
export type TableChangeExtra<Data> = Parameters<TableChange<Data>>[3]
export type TableAction = 'paginate' | 'sort' | 'filter'

export function resolveSemanticValue<Value>(
  value: Value | ((info: { props: unknown }) => Value) | undefined,
  props: unknown
) {
  return typeof value === 'function'
    ? (value as (info: { props: unknown }) => Value)({ props })
    : value
}

export function getResponsiveColumnClassName(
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

export function isRenderedCell(
  value: unknown
): value is { children: ReactNode; props?: object } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'children' in value &&
    'props' in value
  )
}

export function isInteractiveTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false

  return Boolean(
    target.closest(
      'a, button, input, select, textarea, [role="button"], [contenteditable="true"]'
    )
  )
}

export function getExpandedState(
  keys: readonly Key[] | undefined
): ExpandedState {
  if (!keys?.length) return {}

  return Object.fromEntries(keys.map((key) => [String(key), true]))
}

export function applyColumnDefaults<Data extends object>(
  columns: TanstackTableColumns<Data>,
  defaults: Partial<TableColumnType<Data>>
): TanstackTableColumns<Data> {
  return columns.map((column) => {
    const merged = { ...defaults, ...column } as
      | TanstackTableColumn<Data>
      | (typeof column)
    if ('children' in merged && Array.isArray(merged.children)) {
      return {
        ...merged,
        children: applyColumnDefaults(merged.children, defaults)
      } as TanstackTableColumns<Data>[number]
    }

    return merged as TanstackTableColumns<Data>[number]
  })
}

export function resolveTableRowKey<Data extends object>(
  record: Data,
  index: number,
  rowKey: TanstackTableProps<Data>['rowKey']
): Key {
  if (typeof rowKey === 'function') return rowKey(record) as Key
  if (rowKey !== undefined) {
    const value = (record as Record<PropertyKey, unknown>)[rowKey]
    if (value !== undefined && value !== null) return value as Key
  }

  const key = (record as Record<PropertyKey, unknown>).key
  return key !== undefined && key !== null ? (key as Key) : index
}

export function buildSorter<Data extends object>(
  sorting: SortingState,
  columns: TanstackTableColumns<Data>
): TableChangeSorter<Data> {
  const leaves = flattenTableColumns(columns)
  const sorted = sorting.flatMap((sort) => {
    const column = leaves.find((item) => item.id === sort.id)
    if (!column) return []

    return [
      {
        column: column as TableColumnType<Data>,
        columnKey: column.id,
        field: column.dataIndex as Key | readonly Key[] | undefined,
        order: sort.desc ? ('descend' as const) : ('ascend' as const)
      }
    ]
  })

  if (!sorted.length) return {} as TableChangeSorter<Data>

  return (sorted.length > 1 ? sorted : sorted[0]) as TableChangeSorter<Data>
}

export function buildFilters<Data extends object>(
  columns: TanstackTableColumns<Data>,
  filters: ColumnFiltersState
) {
  return getFilterValues(columns, filters)
}

export function getExpandedKeys<Data extends object>(
  state: ExpandedState,
  records: readonly Data[],
  resolveKey: (record: Data, index: number) => Key,
  childrenColumnName = 'children'
): Key[] {
  if (state === true) {
    return records.flatMap((record, index) => {
      const key = resolveKey(record, index)
      const children = (record as Record<PropertyKey, unknown>)[
        childrenColumnName
      ] as readonly Data[] | undefined

      return [
        key,
        ...(children
          ? getExpandedKeys(
              true,
              children,
              resolveKey,
              childrenColumnName
            )
          : [])
      ]
    })
  }

  return Object.entries(state)
    .filter(([, value]) => value)
    .map(([key]) => key)
}

