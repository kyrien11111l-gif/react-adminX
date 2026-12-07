import type { Column, Row as TableRow } from '@tanstack/react-table'
import type { VirtualItem, Virtualizer } from '@tanstack/react-virtual'
import { Fragment } from 'react'
import type { CSSProperties } from 'react'
import { DataCell } from '@/components/tanstackTable/dataCell'
import { ExpandIcon } from '@/components/tanstackTable/expandIcon'
import {
  isInteractiveTarget,
  resolveTableRowKey
} from '@/components/tanstackTable/helpers'
import { SelectionCell } from '@/components/tanstackTable/selection'
import type { TanstackTableProps } from '@/components/tanstackTable/type'
import { appTableFeatures } from '@/components/tanstackTable/utils'
import { joinClassNames } from '@/utils/classNames'

type RowSelectionConfig<Data extends object> = NonNullable<
  TanstackTableProps<Data>['rowSelection']
>

export interface TableBodyRowProps<Data extends object> {
  row: TableRow<typeof appTableFeatures, Data>
  rowIndex: number
  virtualRow?: VirtualItem
  virtual: boolean
  rowVirtualizer: Virtualizer<HTMLDivElement, HTMLTableRowElement>
  rowKey?: TanstackTableProps<Data>['rowKey']
  rowSelection?: RowSelectionConfig<Data>
  locale?: TanstackTableProps<Data>['locale']
  hasSelection: boolean
  selectionWidth: number
  selectionHasLeftEdge: boolean
  selectedKeySet: Set<string>
  onSelectRow: (
    record: Data,
    checked: boolean,
    event: { nativeEvent: Event },
    rowIndex: number
  ) => void
  hasExpandColumn: boolean
  expandHasLeftEdge: boolean
  columnWidthScale: number
  expandable?: NonNullable<TanstackTableProps<Data>['expandable']>
  onToggleRow: (row: TableRow<typeof appTableFeatures, Data>) => void
  visibleColumns: Array<Column<typeof appTableFeatures, Data>>
  leftFixedIndex: Map<string, number>
  rightFixedIndex: Map<string, number>
  leadingWidth: number
  leadingColumnCount: number
  rowClassName?: TanstackTableProps<Data>['rowClassName']
  onRow?: TanstackTableProps<Data>['onRow']
  rowSemanticClassName?: string
  rowSemanticStyle?: CSSProperties
  cellSemanticClassName?: string
  cellSemanticStyle?: CSSProperties
}

export function TableBodyRow<Data extends object>({
  row,
  rowIndex,
  virtualRow,
  virtual,
  rowVirtualizer,
  rowKey,
  rowSelection,
  locale,
  hasSelection,
  selectionWidth,
  selectionHasLeftEdge,
  selectedKeySet,
  onSelectRow,
  hasExpandColumn,
  expandHasLeftEdge,
  columnWidthScale,
  expandable,
  onToggleRow,
  visibleColumns,
  leftFixedIndex,
  rightFixedIndex,
  leadingWidth,
  leadingColumnCount,
  rowClassName,
  onRow,
  rowSemanticClassName,
  rowSemanticStyle,
  cellSemanticClassName,
  cellSemanticStyle
}: TableBodyRowProps<Data>) {
  const rowProps = onRow?.(row.original, rowIndex) ?? {}
  const rowKeyValue = resolveTableRowKey(row.original, rowIndex, rowKey)
  const isSelected = selectedKeySet.has(String(rowKeyValue))
  const expandByClick =
    expandable?.expandRowByClick === true && row.getCanExpand()
  const indent = row.depth
  const className = joinClassNames(
    typeof rowClassName === 'function'
      ? rowClassName(row.original, rowIndex, indent)
      : rowClassName,
    isSelected && 'is-selected',
    rowProps.className,
    rowSemanticClassName
  )
  const expandedRowClassName = expandable?.expandedRowClassName
  const expandedRowClass =
    typeof expandedRowClassName === 'function'
      ? expandedRowClassName(row.original, rowIndex, indent)
      : expandedRowClassName

  return (
    <Fragment key={row.id}>
      <tr
        key={virtualRow?.key ?? row.id}
        ref={virtual ? rowVirtualizer.measureElement : undefined}
        data-index={virtual ? rowIndex : undefined}
        data-table-row-index={rowIndex}
        {...rowProps}
        className={className}
        style={{
          ...rowProps.style,
          ...rowSemanticStyle
        }}
        onClick={(event) => {
          rowProps.onClick?.(event)
          if (expandByClick && !isInteractiveTarget(event.target)) {
            onToggleRow(row)
          }
        }}
      >
        {hasSelection ? (
          <td
            {...(rowSelection?.onCell?.(row.original, rowIndex) ?? {})}
            className={joinClassNames(
              'tanstack-table-selection',
              selectionHasLeftEdge && 'tanstack-table-fixed-left-edge',
              cellSemanticClassName
            )}
            style={{
              width: selectionWidth,
              textAlign: rowSelection?.align,
              zIndex: 30
            }}
          >
            {rowSelection ? (
              <SelectionCell
                rowSelection={rowSelection}
                locale={locale}
                record={row.original}
                rowIndex={rowIndex}
                checked={isSelected}
                onSelect={onSelectRow}
              />
            ) : null}
          </td>
        ) : null}
        {hasExpandColumn ? (
          <td
            className={joinClassNames(
              'tanstack-table-selection',
              expandHasLeftEdge && 'tanstack-table-fixed-left-edge',
              cellSemanticClassName
            )}
            style={{
              zIndex: 29,
              left: hasSelection ? selectionWidth * columnWidthScale : 0
            }}
          >
            {expandable ? (
              <ExpandIcon
                expandable={expandable}
                locale={locale}
                row={row}
                onToggle={onToggleRow}
              />
            ) : null}
          </td>
        ) : null}
        {row.getAllCells().map((cell, cellIndex) => (
          <DataCell
            key={cell.id}
            cell={cell}
            row={row}
            cellIndex={cellIndex}
            rowIndex={rowIndex}
            visibleColumns={visibleColumns}
            leftFixedIndex={leftFixedIndex}
            rightFixedIndex={rightFixedIndex}
            leadingWidth={leadingWidth}
            columnWidthScale={columnWidthScale}
            expandable={expandable}
            cellClassName={cellSemanticClassName}
            cellStyle={cellSemanticStyle}
          />
        ))}
      </tr>
      {expandable?.expandedRowRender && row.getIsExpanded() ? (
        <tr key={`${row.id}-expanded`} className={expandedRowClass}>
          <td
            colSpan={visibleColumns.length + leadingColumnCount}
            style={{ padding: 0 }}
          >
            {expandable.expandedRowRender(row.original, rowIndex, indent, true)}
          </td>
        </tr>
      ) : null}
    </Fragment>
  )
}
