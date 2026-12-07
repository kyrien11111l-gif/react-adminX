import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { TableColumnsType, TableProps } from 'antd'
import { describe, expect, it } from 'vitest'
import { TanstackTable } from '@/components/tanstackTable'
import type { TanstackTableProps } from '@/components/tanstackTable'

interface TestRow {
  id: number
  name: string
  age?: number
}

const columns: TableColumnsType<TestRow> = [
  { key: 'name', dataIndex: 'name', title: '姓名', sorter: (a, b) => a.name.localeCompare(b.name) },
  { key: 'age', dataIndex: 'age', title: '年龄' }
]

const data: TestRow[] = [{ id: 1, name: '测试用户', age: 20 }]

function renderTable(
  tableData: TestRow[],
  props: Partial<TanstackTableProps<TestRow>> = {}
) {
  return renderToStaticMarkup(
    createElement(TanstackTable, {
      columns,
      dataSource: tableData,
      rowKey: 'id',
      ariaLabel: '测试表格',
      ...props
    } as TanstackTableProps<TestRow>)
  )
}

describe('TanstackTable', () => {
  it('renders antd-style columns and exposes an accessible scroll region', () => {
    const markup = renderTable(data)

    expect(markup).toContain('style="height:100%"')
    expect(markup).toContain('aria-label="测试表格滚动区域"')
    expect(markup).toContain('aria-label="测试表格"')
    expect(markup).toContain('测试用户')
    expect(markup).toContain('排序姓名')
  })

  it('renders caller-provided empty content, title, summary, and footer', () => {
    const markup = renderTable([], {
      locale: { emptyText: '没有记录' },
      title: () => createElement('span', null, '表格标题'),
      summary: () => createElement('span', null, '合计'),
      footer: () => createElement('span', null, '底部')
    })

    expect(markup).toContain('没有记录')
    expect(markup).toContain('表格标题')
    expect(markup).toContain('合计')
    expect(markup).toContain('底部')
  })

  it('renders pagination by default and pages client-side rows', () => {
    const manyRows: TestRow[] = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      name: `用户${index + 1}`
    }))
    const markup = renderTable(manyRows)

    expect(markup).toContain('ant-pagination')
    expect(markup).toContain('用户10')
    expect(markup).not.toContain('用户11')
  })

  it('renders every row and no pagination when pagination is false', () => {
    const manyRows: TestRow[] = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      name: `用户${index + 1}`
    }))
    const markup = renderTable(manyRows, { pagination: false })

    expect(markup).not.toContain('ant-pagination')
    expect(markup).toContain('用户12')
  })

  it('keeps server-side page data when total exceeds the rendered rows', () => {
    const markup = renderTable(data, {
      pagination: { current: 2, pageSize: 10, total: 100 }
    })

    expect(markup).toContain('测试用户')
  })

  it('renders row selection controls from rowSelection', () => {
    const markup = renderTable(data, {
      rowSelection: { selectedRowKeys: [1], columnWidth: 48 }
    })

    expect(markup).toContain('ant-checkbox')
    expect(markup).toContain('ant-checkbox-checked')
  })

  it('renders filter controls only for columns with filters', () => {
    const filterColumns: TableColumnsType<TestRow> = [
      {
        key: 'name',
        dataIndex: 'name',
        title: '姓名',
        filters: [{ text: '测试用户', value: '测试用户' }],
        onFilter: (value, record) => record.name === value
      },
      { key: 'age', dataIndex: 'age', title: '年龄' }
    ]

    const markup = renderTable(data, {
      columns: filterColumns,
      pagination: false
    })

    expect(markup).toContain('筛选姓名')
    expect(markup).not.toContain('筛选年龄')
  })

  it('renders expandable rows from antd expandable config', () => {
    const markup = renderTable(data, {
      expandable: {
        defaultExpandedRowKeys: [1],
        expandedRowRender: (record) =>
          createElement('span', null, `展开-${record.name}`)
      }
    })

    expect(markup).toContain('展开-测试用户')
  })

  it('reflects the antd bordered prop on the table root', () => {
    expect(renderTable(data)).toContain('data-bordered="false"')
    expect(renderTable(data, { bordered: true })).toContain(
      'data-bordered="true"'
    )
  })

  it('accepts the antd Table props shape', () => {
    const antdProps: TableProps<TestRow> = {
      columns,
      dataSource: data,
      pagination: false,
      rowSelection: { type: 'checkbox' }
    }
    const tableProps: TanstackTableProps<TestRow> = antdProps

    expect(tableProps.dataSource).toBe(data)
  })
})
