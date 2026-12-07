import { Pagination } from 'antd'
import type { TablePaginationConfig } from 'antd'
import type { CSSProperties } from 'react'
import { joinClassNames } from '@/utils/classNames'

export interface TablePaginationProps {
  config?: TablePaginationConfig
  current: number
  pageSize: number
  total: number
  onChange: (current: number, pageSize: number) => void
  className?: string
  style?: CSSProperties
}

export function TablePagination({
  config,
  current,
  pageSize,
  total,
  onChange,
  className,
  style
}: TablePaginationProps) {
  return (
    <div
      className={joinClassNames('tanstack-table-pagination', className)}
      style={style}
    >
      <Pagination
        {...config}
        current={current}
        pageSize={pageSize}
        total={total}
        onChange={onChange}
      />
    </div>
  )
}
