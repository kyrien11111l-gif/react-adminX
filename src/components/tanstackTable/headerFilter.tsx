import { FilterFilled } from '@ant-design/icons'
import { Button, Checkbox, Input, Popover, Radio, Space, theme } from 'antd'
import type { TableProps } from 'antd'
import { useMemo, useState } from 'react'
import type { Key, ReactNode } from 'react'
import type {
  TanstackTableColumn,
  TanstackTableFilterItem
} from '@/components/tanstackTable/type'

type FilterValue = Array<Key | boolean>

export interface TanstackFilterDropdownProps<Data extends object> {
  prefixCls: string
  setSelectedKeys: (selectedKeys: Key[]) => void
  selectedKeys: Key[]
  confirm: (param?: { closeDropdown: boolean }) => void
  clearFilters?: (param?: {
    confirm?: boolean
    closeDropdown?: boolean
  }) => void
  filters?: NonNullable<TanstackTableColumn<Data>['filters']>
  close: () => void
  visible: boolean
}

interface TableHeaderFilterProps<Data extends object> {
  column: TanstackTableColumn<Data>
  columnId: string
  selectedKeys: FilterValue
  locale?: TableProps<Data>['locale']
  onConfirm: (selectedKeys: FilterValue) => void
  onReset: () => void
}

function getFilterLabel<Data extends object>(
  column: TanstackTableColumn<Data>,
  columnId: string
) {
  if (
    column.title === undefined ||
    column.title === null ||
    typeof column.title === 'function'
  ) {
    return columnId
  }

  return String(column.title)
}

function getFilterValueKey(value: Key | boolean) {
  return String(value)
}

function containsFilterValue(
  selectedKeys: FilterValue,
  value: Key | boolean
) {
  return selectedKeys.some(
    (selectedKey) =>
      getFilterValueKey(selectedKey) === getFilterValueKey(value)
  )
}

function toggleFilterValue(
  selectedKeys: FilterValue,
  value: Key | boolean,
  checked: boolean
) {
  if (checked) {
    return containsFilterValue(selectedKeys, value)
      ? selectedKeys
      : [...selectedKeys, value]
  }

  return selectedKeys.filter(
    (selectedKey) =>
      getFilterValueKey(selectedKey) !== getFilterValueKey(value)
  )
}

function filterItems<Data extends object>(
  items: Array<TanstackTableFilterItem<Data>>,
  keyword: string
): Array<TanstackTableFilterItem<Data>> {
  const search = keyword.trim().toLowerCase()
  if (!search) return items

  return items.flatMap((item) => {
    const children = item.children
      ? filterItems(item.children, keyword)
      : undefined
    const matched = String(item.text).toLowerCase().includes(search)

    if (!matched && !children?.length) return []

    return [
      {
        ...item,
        children
      }
    ]
  })
}

function FilterOptionList<Data extends object>({
  items,
  multiple,
  selectedKeys,
  onToggle,
  depth = 0
}: {
  items: Array<TanstackTableFilterItem<Data>>
  multiple: boolean
  selectedKeys: FilterValue
  onToggle: (value: Key | boolean, checked: boolean) => void
  depth?: number
}) {
  return (
    <>
      {items.map((item) => {
        const checked = containsFilterValue(selectedKeys, item.value)
        const control = multiple ? (
          <Checkbox
            checked={checked}
            onChange={(event) => onToggle(item.value, event.target.checked)}
          >
            {item.text}
          </Checkbox>
        ) : (
          <Radio
            checked={checked}
            onChange={() => onToggle(item.value, true)}
          >
            {item.text}
          </Radio>
        )

        return (
          <div key={getFilterValueKey(item.value)}>
            <div style={{ paddingInlineStart: depth * 16 }}>{control}</div>
            {item.children?.length ? (
              <FilterOptionList
                items={item.children}
                multiple={multiple}
                selectedKeys={selectedKeys}
                onToggle={onToggle}
                depth={depth + 1}
              />
            ) : null}
          </div>
        )
      })}
    </>
  )
}

export function TableHeaderFilter<Data extends object>({
  column,
  columnId,
  selectedKeys,
  locale,
  onConfirm,
  onReset
}: TableHeaderFilterProps<Data>) {
  const { token } = theme.useToken()
  const [open, setOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [draftKeys, setDraftKeys] = useState<FilterValue>(selectedKeys)
  const label = getFilterLabel(column, columnId)
  const multiple = column.filterMultiple !== false
  const filtered = column.filtered === true || selectedKeys.length > 0

  const visibleItems = useMemo(
    () =>
      column.filterSearch === true
        ? filterItems(column.filters ?? [], keyword)
        : column.filters ?? [],
    [column.filterSearch, column.filters, keyword]
  )

  function closeDropdown() {
    setOpen(false)
    setKeyword('')
  }

  function confirmFilter(param?: { closeDropdown: boolean }) {
    onConfirm(draftKeys)
    if (param?.closeDropdown !== false) closeDropdown()
  }

  function resetFilter(param?: { confirm?: boolean; closeDropdown?: boolean }) {
    const nextKeys = column.filterResetToDefaultFilteredValue
      ? ((column.defaultFilteredValue ?? []) as FilterValue)
      : []

    setDraftKeys(nextKeys)
    onReset()
    if (param?.confirm) onConfirm(nextKeys)
    if (param?.closeDropdown !== false) closeDropdown()
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraftKeys(selectedKeys)
    } else if (column.filterOnClose !== false && open) {
      onConfirm(draftKeys)
    }

    if (!nextOpen) setKeyword('')
    setOpen(nextOpen)
  }

  const trigger = (
    <Button
      type="text"
      size="small"
      aria-label={`筛选${label}`}
      aria-pressed={filtered}
      icon={
        typeof column.filterIcon === 'function'
          ? column.filterIcon(filtered)
          : (column.filterIcon ?? (
              <FilterFilled
                style={filtered ? { color: token.colorPrimary } : undefined}
              />
            ))
      }
    />
  )

  const filterDropdown = column.filterDropdown

  if (filterDropdown) {
    const content =
      typeof filterDropdown === 'function'
        ? filterDropdown({
            prefixCls: 'ant-table-filter',
            setSelectedKeys: (keys) => setDraftKeys(keys),
            selectedKeys: draftKeys as Key[],
            confirm: confirmFilter,
            clearFilters: resetFilter,
            filters: column.filters,
            close: closeDropdown,
            visible: open
          } satisfies TanstackFilterDropdownProps<Data>)
        : filterDropdown

    return (
      <Popover
        open={open}
        onOpenChange={handleOpenChange}
        trigger="click"
        placement="bottomLeft"
        content={content as ReactNode}
      >
        {trigger}
      </Popover>
    )
  }

  const content = (
    <div className="flex w-52 flex-col gap-2">
      {column.filterSearch === true ? (
        <Input
          allowClear
          value={keyword}
          placeholder={locale?.filterSearchPlaceholder ?? '搜索筛选内容'}
          aria-label={`搜索${label}筛选项`}
          onChange={(event) => setKeyword(event.target.value)}
        />
      ) : null}
      <div className="max-h-60 overflow-auto">
        {visibleItems.length ? (
          <FilterOptionList
            items={visibleItems}
            multiple={multiple}
            selectedKeys={draftKeys}
            onToggle={(value, checked) =>
              setDraftKeys((currentKeys) =>
                multiple
                  ? toggleFilterValue(currentKeys, value, checked)
                  : [value]
              )
            }
          />
        ) : null}
      </div>
      <Space className="justify-end">
        <Button size="small" onClick={() => resetFilter()}>
          {locale?.filterReset ?? '重置'}
        </Button>
        <Button
          size="small"
          type="primary"
          onClick={() => confirmFilter()}
        >
          {locale?.filterConfirm ?? '确定'}
        </Button>
      </Space>
    </div>
  )

  return (
    <Popover
      open={open}
      onOpenChange={handleOpenChange}
      trigger="click"
      placement="bottomLeft"
      content={content}
    >
      {trigger}
    </Popover>
  )
}
