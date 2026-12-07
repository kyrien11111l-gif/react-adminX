import { SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons'
import { Card, Col, Empty, Row, Statistic, Tag, Typography } from 'antd'
import { useTable } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { PageContainer } from '@/components/pageContainer'
import { TanstackTable } from '@/components/tanstackTable'
import { appTableFeatures, type AppTableFeatures } from '@/components/tanstackTable/utils'

interface RoleRow {
  id: number
  name: string
  code: string
  members: number
  scope: string
  builtIn: boolean
}

const roles: RoleRow[] = [
  {
    id: 1,
    name: '超级管理员',
    code: 'admin',
    members: 1,
    scope: '全部数据',
    builtIn: true
  },
  {
    id: 2,
    name: '运营管理员',
    code: 'operator',
    members: 8,
    scope: '本部门数据',
    builtIn: false
  },
  {
    id: 3,
    name: '只读审计员',
    code: 'auditor',
    members: 3,
    scope: '全部数据（只读）',
    builtIn: false
  },
  {
    id: 4,
    name: '只读审计员',
    code: 'auditor',
    members: 4,
    scope: '全部数据（只读）',
    builtIn: false
  }
]

const columns: Array<ColumnDef<AppTableFeatures, RoleRow>> = [
  {
    id: 'name',
    accessorKey: 'name',
    header: '角色名称',
    cell: ({ getValue, row }) => (
      <div>
        <Typography.Text strong>{getValue<string>()}</Typography.Text>
        {row.original.builtIn ? <Tag className="ml-2">内置</Tag> : null}
      </div>
    )
  },
  {
    id: 'code',
    accessorKey: 'code',
    header: '角色编码',
    cell: ({ getValue }) => <Typography.Text code>{getValue<string>()}</Typography.Text>
  },
  { id: 'members', accessorKey: 'members', header: '成员数' },
  {
    id: 'scope',
    accessorKey: 'scope',
    header: '数据范围',
    meta: { responsive: 'md' }
  }
]

export default function RolePage() {
  const table = useTable({ features: appTableFeatures, columns, data: roles })

  return (
    <PageContainer>
      <Card title="角色列表">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="角色总数" value={3} prefix={<SafetyCertificateOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="已分配成员" value={12} prefix={<TeamOutlined />} />
            </Card>
          </Col>
        </Row>

        <div className="h-96 min-h-0">
          <TanstackTable
            table={table}
            ariaLabel="角色列表"
            className="h-full"
            minTableWidth={640}
            empty={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无角色" />}
          />
        </div>
      </Card>
    </PageContainer>
  )
}
