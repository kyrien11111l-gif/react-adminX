import { describe, expect, it } from 'vitest'
import { toTanstackColumnDefs } from '@/components/tanstackTable/utils'
import type { TanstackTableColumn } from '@/components/tanstackTable/type'

interface TestRow {
  id: number
  name: string
  profile: {
    department: string
  }
}

describe('TanStack column conversion', () => {
  it('maps antd keys, widths, alignment, and accessors to TanStack definitions', () => {
    const columns: TanstackTableColumn<TestRow>[] = [
      {
        key: 'department',
        title: '部门',
        dataIndex: ['profile', 'department'],
        width: 220,
        align: 'center',
        fixed: 'left'
      }
    ]

    const [column] = toTanstackColumnDefs(columns)

    expect(column.id).toBe('department')
    expect(column.size).toBe(220)
    expect(column.meta).toMatchObject({
      align: 'center',
      fixed: 'left',
      label: '部门'
    })
    expect(
      column.accessorFn?.(
        {
          id: 1,
          name: 'Ada',
          profile: { department: '研发部' }
        },
        0
      )
    ).toBe('研发部')
  })

  it('uses a stable fallback id for action columns without a key or dataIndex', () => {
    const columns: TanstackTableColumn<TestRow>[] = [{ title: '操作' }]

    expect(toTanstackColumnDefs(columns)[0].id).toBe('column-0')
  })

  it('maps antd sorter and filters to TanStack sorting and filtering', () => {
    const columns: TanstackTableColumn<TestRow>[] = [
      {
        key: 'name',
        title: '姓名',
        dataIndex: 'name',
        sorter: (a, b) => a.name.localeCompare(b.name),
        onFilter: (value, record) => record.name === value
      }
    ]

    const [column] = toTanstackColumnDefs(columns)

    expect(column.enableSorting).toBe(true)
    expect(column.enableColumnFilter).toBe(true)
    expect(column.filterFn).toBeTypeOf('function')
  })

  it('hides columns marked as hidden', () => {
    const columns: TanstackTableColumn<TestRow>[] = [
      { key: 'name', title: '姓名', dataIndex: 'name', hidden: true }
    ]

    expect(toTanstackColumnDefs(columns)).toHaveLength(0)
  })
})
