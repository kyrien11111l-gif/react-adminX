import type { ColumnSizingState, OnChangeFn } from '@tanstack/react-table'
import type {
  TableColumnGroupType,
  TableColumnType,
  TableProps,
  TableRef
} from 'antd'
import type { CSSProperties, ReactNode } from 'react'

export interface TableColumnSearch {
  value?: string
  placeholder?: string
  onChange: (value?: string) => void
}

export type TanstackTableColumn<Data> = TableColumnType<Data> & {
  /** 表头搜索扩展，仅在 TanstackTable 中生效。 */
  search?: TableColumnSearch
}

export type TanstackTableColumnGroup<Data> = Omit<
  TableColumnGroupType<Data>,
  'children'
> & {
  children: TanstackTableColumns<Data>
}

export type TanstackTableColumns<Data> = Array<
  TanstackTableColumn<Data> | TanstackTableColumnGroup<Data>
>

export type TanstackTableRef = TableRef

export type TanstackTableFilterItem<Data> = NonNullable<
  TanstackTableColumn<Data>['filters']
>[number]

export interface TanstackTableProps<Data extends object>
  extends Omit<TableProps<Data>, 'columns'> {
  columns?: TanstackTableColumns<Data>
  /** 用于为滚动区域和表格提供无障碍名称。 */
  ariaLabel?: string
  /** 列宽拖拽后同步给外部列设置。 */
  onColumnSizingChange?: OnChangeFn<ColumnSizingState>
}

export interface TableColumnMeta {
  align?: CSSProperties['textAlign']
  fixed?: false | 'left' | 'right'
  label?: string
  responsive?: 'sm' | 'md' | 'lg'
  className?: string
  column?: TanstackTableColumn<unknown> | TanstackTableColumnGroup<unknown>
  renderCell?: (
    value: unknown,
    record: unknown,
    index: number
  ) => ReactNode | { children: ReactNode; props?: Record<string, unknown> }
}
