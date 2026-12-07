import { DownOutlined } from '@ant-design/icons'
import { Button, Checkbox, Dropdown, Radio, Table as AntdTable } from 'antd'
import type { Key, ReactNode } from 'react'
import { isRenderedCell } from '@/components/tanstackTable/helpers'
import type { TanstackTableProps } from '@/components/tanstackTable/type'

type RowSelectionConfig<Data extends object> = NonNullable<
  TanstackTableProps<Data>['rowSelection']
>

type TableLocale<Data extends object> = TanstackTableProps<Data>['locale']

export interface SelectionHeaderProps<Data extends object> {
  rowSelection: RowSelectionConfig<Data>
  locale?: TableLocale<Data>
  allSelected: boolean
  selectedOnPageCount: number
  pageKeys: Key[]
  onSelectAll: (checked: boolean) => void
  onSelectInvert: () => void
  onSelectNone: () => void
}

export function SelectionHeader<Data extends object>({
  rowSelection,
  locale,
  allSelected,
  selectedOnPageCount,
  pageKeys,
  onSelectAll,
  onSelectInvert,
  onSelectNone
}: SelectionHeaderProps<Data>) {
  if (rowSelection.type === 'radio') {
    return typeof rowSelection.columnTitle === 'function'
      ? rowSelection.columnTitle(null)
      : (rowSelection.columnTitle ?? null)
  }

  const checkboxNode = (
    <Checkbox
      aria-label={locale?.selectionAll ?? '全选当前页'}
      checked={allSelected}
      indeterminate={selectedOnPageCount > 0 && !allSelected}
      disabled={pageKeys.length === 0}
      {...(rowSelection.getTitleCheckboxProps?.() ?? {})}
      onChange={(event) => onSelectAll(event.target.checked)}
    />
  )

  if (rowSelection.hideSelectAll) {
    return typeof rowSelection.columnTitle === 'function'
      ? rowSelection.columnTitle(checkboxNode)
      : rowSelection.columnTitle
  }

  const titleNode =
    typeof rowSelection.columnTitle === 'function'
      ? rowSelection.columnTitle(checkboxNode)
      : (rowSelection.columnTitle ?? checkboxNode)

  if (!rowSelection.selections) return titleNode

  const items =
    rowSelection.selections === true
      ? [
          {
            key: 'all',
            label: locale?.selectAll ?? '全选',
            onClick: () => onSelectAll(true)
          },
          {
            key: 'invert',
            label: locale?.selectInvert ?? '反选',
            onClick: onSelectInvert
          },
          {
            key: 'none',
            label: locale?.selectNone ?? '清空',
            onClick: onSelectNone
          }
        ]
      : rowSelection.selections.map((item) => {
          if (typeof item === 'string') {
            if (item === AntdTable.SELECTION_ALL) {
              return {
                key: item,
                label: locale?.selectAll ?? '全选',
                onClick: () => onSelectAll(true)
              }
            }
            if (item === AntdTable.SELECTION_INVERT) {
              return {
                key: item,
                label: locale?.selectInvert ?? '反选',
                onClick: onSelectInvert
              }
            }
            if (item === AntdTable.SELECTION_NONE) {
              return {
                key: item,
                label: locale?.selectNone ?? '清空',
                onClick: onSelectNone
              }
            }

            return { key: item, label: item, onClick: () => {} }
          }

          return {
            key: item.key,
            label: item.text,
            onClick: () => item.onSelect?.(pageKeys)
          }
        })

  return (
    <span className="tanstack-table-heading">
      {titleNode}
      <Dropdown trigger={['click']} menu={{ items }}>
        <Button
          type="text"
          size="small"
          aria-label={locale?.selectionMenu ?? '批量选择'}
          icon={<DownOutlined />}
        />
      </Dropdown>
    </span>
  )
}

export interface SelectionCellProps<Data extends object> {
  rowSelection: RowSelectionConfig<Data>
  locale?: TableLocale<Data>
  record: Data
  rowIndex: number
  checked: boolean
  onSelect: (
    record: Data,
    checked: boolean,
    event: { nativeEvent: Event },
    rowIndex: number
  ) => void
}

export function SelectionCell<Data extends object>({
  rowSelection,
  locale,
  record,
  rowIndex,
  checked,
  onSelect
}: SelectionCellProps<Data>) {
  const checkboxProps = rowSelection.getCheckboxProps?.(record) ?? {}
  const { disabled, ...checkboxRest } = checkboxProps
  const accessibleLabel = locale?.selectRow ?? `选择第 ${rowIndex + 1} 行`
  const originNode =
    rowSelection.type === 'radio' ? (
      <Radio
        checked={checked}
        disabled={disabled}
        aria-label={accessibleLabel}
        onChange={(event) =>
          onSelect(record, event.target.checked, event, rowIndex)
        }
      />
    ) : (
      <Checkbox
        {...checkboxRest}
        checked={checked}
        disabled={disabled}
        aria-label={accessibleLabel}
        onChange={(event) =>
          onSelect(record, event.target.checked, event, rowIndex)
        }
      />
    )
  const rendered = rowSelection.renderCell?.(
    checked,
    record,
    rowIndex,
    originNode
  )

  return (
    isRenderedCell(rendered) ? rendered.children : (rendered ?? originNode)
  ) as ReactNode
}
