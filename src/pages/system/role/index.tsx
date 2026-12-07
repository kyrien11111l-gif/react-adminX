import { SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons'
import { Card, Col, Empty, Row, Statistic, Tag, Typography } from 'antd'
import type { TableColumnsType } from 'antd'
import { PageContainer } from '@/components/pageContainer'
import { TanstackTable } from '@/components/tanstackTable'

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

const columns: TableColumnsType<RoleRow> = [
  {
    key: 'name',
    dataIndex: 'name',
    title: '角色名称',
    render: (value: string, record) => (
      <div>
        <Typography.Text strong>{value}</Typography.Text>
        {record.builtIn ? <Tag className="ml-2">内置</Tag> : null}
      </div>
    )
  },
  {
    key: 'code',
    dataIndex: 'code',
    title: '角色编码',
    render: (value: string) => <Typography.Text code>{value}</Typography.Text>
  },
  { key: 'members', dataIndex: 'members', title: '成员数' },
  {
    key: 'scope',
    dataIndex: 'scope',
    title: '数据范围',
    responsive: ['md']
  }
]

export default function RolePage() {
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
            columns={columns}
            dataSource={roles}
            rowKey="id"
            ariaLabel="角色列表"
            bordered
            className="h-full"
            scroll={{ x: 640 }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="暂无角色"
                />
              )
            }}
          />
        </div>
      </Card>
    </PageContainer>
  )
}
