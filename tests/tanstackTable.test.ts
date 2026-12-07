import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { useTable } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { describe, expect, it } from 'vitest'
import { TanstackTable } from '@/components/tanstackTable'
import { appTableFeatures } from '@/components/tanstackTable/utils'
import type { TanstackTableProps } from '@/components/tanstackTable/type'

interface TestRow {
  id: number
  name: string
}

const columns: Array<ColumnDef<typeof appTableFeatures, TestRow>> = [
  { id: 'name', accessorKey: 'name', header: '姓名' }
]

const data: TestRow[] = [{ id: 1, name: '测试用户' }]

function renderTable(
  tableData: TestRow[],
  props: Partial<
    Omit<
      TanstackTableProps<typeof appTableFeatures, TestRow>,
      'table' | 'ariaLabel'
    >
  > = {}
) {
  function TestTable() {
    const table = useTable({ features: appTableFeatures, columns, data: tableData })

    return createElement(TanstackTable, {
      table,
      ariaLabel: '测试表格',
      ...props
    })
  }

  return renderToStaticMarkup(createElement(TestTable))
}

describe('TanstackTable', () => {
  it('fills its parent and renders the table inside an accessible SimpleBar region', () => {
    const markup = renderTable(data)

    expect(markup).toContain('style="height:100%"')
    expect(markup).toContain('aria-label="测试表格滚动区域"')
    expect(markup).toContain('aria-label="测试表格"')
    expect(markup).toContain('测试用户')
  })

  it('renders caller-provided empty content and footer', () => {
    const markup = renderTable([], {
      empty: createElement('span', null, '没有记录'),
      footer: createElement('span', null, '分页操作')
    })

    expect(markup).toContain('没有记录')
    expect(markup).toContain('分页操作')
  })
})
