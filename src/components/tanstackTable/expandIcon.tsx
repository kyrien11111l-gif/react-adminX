import { DownOutlined, RightOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import type { Row as TableRow } from '@tanstack/react-table'
import { appTableFeatures } from '@/components/tanstackTable/utils'
import type { TanstackTableProps } from '@/components/tanstackTable/type'

export interface ExpandIconProps<Data extends object> {
  expandable: NonNullable<TanstackTableProps<Data>['expandable']>
  locale?: TanstackTableProps<Data>['locale']
  row: TableRow<typeof appTableFeatures, Data>
  onToggle: (row: TableRow<typeof appTableFeatures, Data>) => void
}

export function ExpandIcon<Data extends object>({
  expandable,
  locale,
  row,
  onToggle
}: ExpandIconProps<Data>) {
  const expanded = row.getIsExpanded()
  const canExpand = row.getCanExpand()
  if (!canExpand && expandable.expandedRowRender === undefined) return null

  const customIcon = expandable.expandIcon?.({
    prefixCls: 'tanstack-table',
    expanded,
    record: row.original,
    expandable: canExpand,
    onExpand: () => onToggle(row)
  })

  if (customIcon !== undefined) return customIcon

  return (
    <Button
      type="text"
      size="small"
      aria-label={`${expanded ? locale?.collapse ?? '收起' : locale?.expand ?? '展开'}第 ${row.getDisplayIndex() + 1} 行`}
      aria-expanded={expanded}
      icon={expanded ? <DownOutlined /> : <RightOutlined />}
      onClick={() => onToggle(row)}
    />
  )
}
