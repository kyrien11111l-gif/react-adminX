import type {
  ColumnDef,
  ReactTable,
  Row as TableRow,
  RowData,
  TableFeatures
} from '@tanstack/react-table'
import type { TableColumnType } from 'antd'
import type { CSSProperties, ReactNode } from 'react'
import type { TableDensity } from '@/components/tableToolbar/type'

export interface TanstackTableRef {
  scrollToRow: (index: number) => void
}

export interface TanstackTableProps<
  Features extends TableFeatures,
  Data extends RowData
> {
  table: ReactTable<Features, Data>
  ariaLabel: string
  className?: string
  density?: TableDensity
  loading?: boolean
  minTableWidth?: number
  maxHeight?: CSSProperties['maxHeight']
  selection?: {
    width?: number
    header: ReactNode
    renderCell: (row: TableRow<Features, Data>) => ReactNode
  }
  rowClassName?: (row: TableRow<Features, Data>) => string | undefined
  empty?: ReactNode
  summary?: ReactNode
  footer?: ReactNode
  virtualized?: boolean
}

export interface TableColumnSearch {
  value?: string
  placeholder?: string
  onChange: (value?: string) => void
}

export interface TableColumnMeta {
  align?: CSSProperties['textAlign']
  fixed?: false | 'left' | 'right'
  label?: string
  responsive?: 'sm' | 'md' | 'lg'
}

export type TanstackTableColumn<Row> = TableColumnType<Row> & {
  search?: TableColumnSearch
}

export type TanstackTableColumnDef<
  Features extends TableFeatures,
  Row extends RowData
> = ColumnDef<Features, Row> & {
  header?: ReactNode
  meta?: TableColumnMeta
}
