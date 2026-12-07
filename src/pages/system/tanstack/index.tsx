import { DownloadOutlined, SearchOutlined } from '@ant-design/icons'
import {
  App as AntApp,
  Button,
  Card,
  Checkbox,
  Empty,
  Pagination,
  Tag,
  Typography
} from 'antd'
import { useTable } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { memo, useCallback, useMemo, useState, type Key } from 'react'
import { queryVirtualData } from '@/api'
import { EllipsisParagraph } from '@/components/ellipsisParagraph'
import { QueryContainer } from '@/components/queryContainer'
import { QueryForm } from '@/components/queryForm'
import type { QueryFormField } from '@/components/queryForm'
import { TableContainer } from '@/components/tableContainer'
import { TanstackTable } from '@/components/tanstackTable'
import { TableHeaderSearch } from '@/components/tanstackTable/headerSearch'
import { TableToolbar } from '@/components/tableToolbar'
import { useTablePagination, useTableQuery, useTableSettings } from '@/hooks'
import type {
  QueryCategory,
  QueryPriority,
  QueryStatus,
  VirtualQueryFilters,
  VirtualQueryHeaderFilterKey,
  VirtualQueryRow
} from '@/pages/system/virtualQuery/data'
import {
  appTableFeatures
} from '@/components/tanstackTable/utils'

interface QueryValues {
  keyword?: string
  category?: QueryCategory | 'all'
  status?: QueryStatus | 'all'
  applicant?: string
}

interface RequestValues extends QueryValues {
  orderNo?: string
  title?: string
  department?: string
  description?: string
  pageCurrent: number
  pageSize: number
}

const initialValues: RequestValues = { pageCurrent: 1, pageSize: 100 }
const categoryLabels: Record<QueryCategory, string> = {
  'data-sync': '数据同步',
  report: '报表导出',
  'access-review': '权限复核'
}
const statusLabels: Record<QueryStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  completed: '已完成',
  failed: '处理失败'
}
const statusColors: Record<QueryStatus, string> = {
  pending: 'default',
  processing: 'processing',
  completed: 'success',
  failed: 'error'
}
const priorityLabels: Record<QueryPriority, string> = {
  high: '高',
  medium: '中',
  low: '低'
}
const priorityColors: Record<QueryPriority, string> = {
  high: 'error',
  medium: 'warning',
  low: 'default'
}
const exportKeys: Array<keyof VirtualQueryRow> = [
  'sequence',
  'orderNo',
  'title',
  'category',
  'applicant',
  'status',
  'updatedAt'
]
const applicantOptions = ['王晓敏', '李晨', '周航', '陈璐', '赵博', '孙怡', '郭洋', '马超']
  .map((value) => ({ label: value, value }))

function escapeCsvCell(value: unknown) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

const fields: QueryFormField<QueryValues>[] = [
  {
    type: 'input',
    name: 'keyword',
    label: null,
    props: {
      allowClear: true,
      autoComplete: 'off',
      prefix: <SearchOutlined />,
      placeholder: '搜索单号、标题或申请人'
    }
  },
  {
    type: 'select',
    name: 'category',
    label: '业务类型',
    options: [
      { label: '全部', value: 'all' },
      ...Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))
    ],
    props: { placeholder: '请选择业务类型' }
  },
  {
    type: 'select',
    name: 'status',
    label: '处理状态',
    options: [
      { label: '全部', value: 'all' },
      ...Object.entries(statusLabels).map(([value, label]) => ({ value, label }))
    ],
    props: { placeholder: '请选择处理状态' }
  },
  {
    type: 'select',
    name: 'applicant',
    label: '申请人',
    options: applicantOptions,
    props: {
      allowClear: true,
      placeholder: '请选择申请人',
      showSearch: true,
      optionFilterProp: 'label'
    }
  }
]

function TanstackPage() {
  const { message } = AntApp.useApp()
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([])
  const tableSettings = useTableSettings()
  const query = useCallback(
    (values: RequestValues, signal?: AbortSignal) =>
      queryVirtualData(values as VirtualQueryFilters, signal),
    []
  )
  const onError = useCallback(
    (error: unknown) => {
      console.error('TanStack 表格查询失败：', error)
      void message.error('查询失败，请稍后重试')
    },
    [message]
  )
  const { dataSource, total, loading, lastValues, runQuery, refresh } =
    useTableQuery<RequestValues, VirtualQueryRow>({
      initialData: [],
      initialValues,
      query,
      onError
    })
  const { pagination, pageSize, resetPagination } = useTablePagination({
    total,
    defaultPageCurrent: initialValues.pageCurrent,
    defaultPageSize: initialValues.pageSize,
    pageSizeOptions: [10, 50, 100, 200, 500],
    onChange: (pageCurrent, nextPageSize) => {
      void runQuery({
        ...initialValues,
        ...lastValues,
        pageCurrent,
        pageSize: nextPageSize
      })
    }
  })
  const handleHeaderSearch = useCallback(
    (key: VirtualQueryHeaderFilterKey, value?: string) => {
      resetPagination()
      void runQuery({
        ...lastValues,
        [key]: value,
        pageCurrent: 1,
        pageSize
      })
    },
    [lastValues, pageSize, resetPagination, runQuery]
  )
  const columns = useMemo<Array<ColumnDef<typeof appTableFeatures, VirtualQueryRow>>>(
    () => [
      {
        id: 'sequence',
        accessorFn: (row) => row.sequence,
        header: ({ column }) => (
          <Button
            type="text"
            size="small"
            className="tanstack-table-sort"
            aria-label="排序序号"
            onClick={column.getToggleSortingHandler()}
          >
            序号{column.getIsSorted() === 'asc' ? ' ↑' : column.getIsSorted() === 'desc' ? ' ↓' : ''}
          </Button>
        ),
        enableSorting: true,
        size: 88,
        meta: { align: 'center', fixed: 'left', label: '序号' }
      },
      {
        id: 'orderNo',
        accessorFn: (row) => row.orderNo,
        header: () => (
          <span className="tanstack-table-heading">
            查询单号
            <TableHeaderSearch
              title="查询单号"
              search={{ value: lastValues.orderNo, onChange: (value) => handleHeaderSearch('orderNo', value) }}
              loading={loading}
            />
          </span>
        ),
        size: 190,
        meta: { fixed: 'left', label: '查询单号' }
      },
      {
        id: 'title',
        accessorFn: (row) => row.title,
        header: () => (
          <span className="tanstack-table-heading">
            业务标题
            <TableHeaderSearch
              title="业务标题"
              search={{ value: lastValues.title, onChange: (value) => handleHeaderSearch('title', value) }}
              loading={loading}
            />
          </span>
        ),
        size: 280,
        meta: { align: 'center', label: '业务标题' },
        cell: ({ getValue }) => <EllipsisParagraph tooltip={getValue<string>()}>{getValue<string>()}</EllipsisParagraph>
      },
      {
        id: 'category',
        accessorFn: (row) => row.category,
        header: '业务类型',
        size: 120,
        meta: { align: 'center', label: '业务类型' },
        cell: ({ getValue }) => {
          const value = getValue<QueryCategory>()
          return categoryLabels[value]
        }
      },
      {
        id: 'applicant',
        accessorFn: (row) => row.applicant,
        header: () => (
          <span className="tanstack-table-heading">
            申请人
            <TableHeaderSearch
              title="申请人"
              search={{ value: lastValues.applicant, onChange: (value) => handleHeaderSearch('applicant', value) }}
              loading={loading}
            />
          </span>
        ),
        size: 120,
        meta: { align: 'center', label: '申请人' }
      },
      {
        id: 'department',
        accessorFn: (row) => row.department,
        header: () => (
          <span className="tanstack-table-heading">
            申请部门
            <TableHeaderSearch
              title="申请部门"
              search={{ value: lastValues.department, onChange: (value) => handleHeaderSearch('department', value) }}
              loading={loading}
            />
          </span>
        ),
        size: 140,
        meta: { align: 'center', label: '申请部门' }
      },
      {
        id: 'priority',
        accessorFn: (row) => row.priority,
        header: '优先级',
        size: 100,
        meta: { align: 'center', label: '优先级' },
        cell: ({ getValue }) => {
          const value = getValue<QueryPriority>()
          return <Tag color={priorityColors[value]}>{priorityLabels[value]}</Tag>
        }
      },
      {
        id: 'status',
        accessorFn: (row) => row.status,
        header: '处理状态',
        size: 120,
        meta: { align: 'center', label: '处理状态' },
        cell: ({ getValue }) => {
          const value = getValue<QueryStatus>()
          return <Tag color={statusColors[value]}>{statusLabels[value]}</Tag>
        }
      },
      {
        id: 'description',
        accessorFn: (row) => row.description,
        header: () => (
          <span className="tanstack-table-heading">
            请求描述
            <TableHeaderSearch
              title="请求描述"
              search={{ value: lastValues.description, onChange: (value) => handleHeaderSearch('description', value) }}
              loading={loading}
            />
          </span>
        ),
        size: 320,
        meta: { align: 'center', label: '请求描述' },
        cell: ({ getValue }) => <EllipsisParagraph tooltip={getValue<string>()}>{getValue<string>()}</EllipsisParagraph>
      },
      {
        id: 'updatedAt',
        accessorFn: (row) => row.updatedAt,
        header: ({ column }) => (
          <Button
            type="text"
            size="small"
            className="tanstack-table-sort"
            aria-label="排序更新时间"
            onClick={column.getToggleSortingHandler()}
          >
            更新时间{column.getIsSorted() === 'asc' ? ' ↑' : column.getIsSorted() === 'desc' ? ' ↓' : ''}
          </Button>
        ),
        enableSorting: true,
        size: 180,
        meta: { align: 'center', label: '更新时间' }
      },
      {
        id: 'actions',
        accessorFn: () => undefined,
        header: '操作',
        size: 90,
        meta: { align: 'center', fixed: 'right', label: '操作' },
        cell: ({ row }) => (
          <Button
            type="link"
            size="small"
            onClick={() => void message.info(`虚拟数据第 ${row.original.sequence} 条：${row.original.orderNo}`)}
          >
            查看
          </Button>
        )
      }
    ],
    [handleHeaderSearch, lastValues, loading, message]
  )
  const table = useTable({ features: appTableFeatures, columns, data: dataSource })
  const pageKeys: Key[] = dataSource.map((row) => row.id)
  const selectedOnPage = pageKeys.filter((key) => selectedRowKeys.includes(key))
  const allSelected = pageKeys.length > 0 && selectedOnPage.length === pageKeys.length
  const statusCounts = useMemo(() => ({
    pending: dataSource.filter((row) => row.status === 'pending').length,
    processing: dataSource.filter((row) => row.status === 'processing').length,
    completed: dataSource.filter((row) => row.status === 'completed').length,
    failed: dataSource.filter((row) => row.status === 'failed').length
  }), [dataSource])

  function updatePageSelection(checked: boolean) {
    setSelectedRowKeys((currentKeys) =>
      checked
        ? [...currentKeys, ...pageKeys.filter((key) => !currentKeys.includes(key))]
        : currentKeys.filter((key) => !pageKeys.includes(key))
    )
  }

  function updateRowSelection(key: Key, checked: boolean) {
    setSelectedRowKeys((currentKeys) =>
      checked
        ? currentKeys.includes(key) ? currentKeys : [...currentKeys, key]
        : currentKeys.filter((currentKey) => currentKey !== key)
    )
  }

  function handleExport() {
    const lines = [
      exportKeys.join(','),
      ...dataSource.map((row) => exportKeys.map((key) => escapeCsvCell(row[key])).join(','))
    ]
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `TanStack查询结果-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    void message.success(`已导出 ${dataSource.length} 条数据`)
  }

  return (
    <QueryContainer>
      <Card size="small" className="shrink-0">
        <QueryForm<QueryValues>
          fields={fields}
          loading={loading}
          name="tanstack-data-query"
          initialValues={{ category: 'all', status: 'all' }}
          onFinish={(values) => {
            resetPagination()
            void runQuery({ ...lastValues, ...values, pageCurrent: 1, pageSize })
          }}
          onReset={() => {
            resetPagination()
            void runQuery({ pageCurrent: 1, pageSize })
          }}
        />
      </Card>
      <TableContainer
        title={
          <TableToolbar
            {...tableSettings.toolbarProps}
            title="TanStack 数据列表"
            actions={<Button icon={<DownloadOutlined />} onClick={handleExport}>导出当前页</Button>}
            extra={<Typography.Text type="secondary">共 {total.toLocaleString()} 条 · TanStack Table</Typography.Text>}
            onRefresh={() => { void refresh() }}
            refreshing={loading}
          />
        }
      >
        <TanstackTable
          table={table}
          ariaLabel="TanStack 数据列表"
          density={tableSettings.density}
          loading={loading}
          selection={{
            width: 48,
            header: (
              <Checkbox
                aria-label="选择当前页全部行"
                checked={allSelected}
                indeterminate={selectedOnPage.length > 0 && !allSelected}
                disabled={!pageKeys.length}
                onChange={(event) => updatePageSelection(event.target.checked)}
              />
            ),
            renderCell: (row) => (
              <Checkbox
                aria-label={`选择第 ${row.index + 1} 行`}
                checked={selectedRowKeys.includes(row.original.id)}
                onChange={(event) => updateRowSelection(row.original.id, event.target.checked)}
              />
            )
          }}
          rowClassName={(row) =>
            selectedRowKeys.includes(row.original.id) ? 'is-selected' : undefined
          }
          empty={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无数据" />}
          summary={
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <Typography.Text strong>本页合计 {dataSource.length} 条</Typography.Text>
              <Typography.Text type="secondary">待处理 {statusCounts.pending} 条</Typography.Text>
              <Typography.Text type="secondary">处理中 {statusCounts.processing} 条</Typography.Text>
              <Typography.Text type="secondary">已完成 {statusCounts.completed} 条</Typography.Text>
              <Typography.Text type="secondary">处理失败 {statusCounts.failed} 条</Typography.Text>
              <Typography.Text type="secondary">已选 {selectedRowKeys.length} 条</Typography.Text>
            </div>
          }
          footer={<Pagination {...pagination} />}
        />
      </TableContainer>
    </QueryContainer>
  )
}

export default memo(TanstackPage)
