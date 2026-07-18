import { useEffect, useState } from 'react'
import { Card, Col, Row, Statistic, Spin, Alert, theme } from 'antd'
import {
  TeamOutlined,
  ShoppingOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  RiseOutlined,
} from '@ant-design/icons'
import { getAdminDashboard } from '@shared/api/client'
import type { DashboardStats } from '@shared'
import { formatCurrency } from '@shared'
import { PageShell } from '../../components/admin/PageShell'

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = theme.useToken()

  useEffect(() => {
    getAdminDashboard()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (error) {
    return <Alert type="error" message={error} showIcon />
  }

  const statCards = [
    {
      title: 'Total Customers',
      value: stats?.totalCustomers ?? 0,
      icon: <TeamOutlined />,
      color: '#6366f1',
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: <ShoppingOutlined />,
      color: '#3b82f6',
    },
    {
      title: 'Total Revenue',
      value: stats?.totalRevenue ?? 0,
      icon: <DollarOutlined />,
      color: '#22c55e',
      formatter: (v: number) => formatCurrency(v),
    },
    {
      title: 'Pending Orders',
      value: stats?.pendingOrders ?? 0,
      icon: <ClockCircleOutlined />,
      color: '#f59e0b',
    },
  ]

  return (
    <PageShell
      title="Dashboard"
      description="Overview of your frame business performance"
    >
      <Row gutter={[20, 20]}>
        {statCards.map((stat) => (
          <Col xs={24} sm={12} lg={6} key={stat.title}>
            <Card
              bordered={false}
              style={{
                background: token.colorBgElevated,
                border: `1px solid ${token.colorBorderSecondary}`,
              }}
              styles={{ body: { padding: 20 } }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Statistic
                  title={<span style={{ fontSize: 13 }}>{stat.title}</span>}
                  value={stat.value}
                  formatter={
                    stat.formatter
                      ? (v) => stat.formatter!(Number(v))
                      : undefined
                  }
                  valueStyle={{ fontSize: 28, fontWeight: 600 }}
                />
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: `${stat.color}18`,
                    color: stat.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                  }}
                >
                  {stat.icon}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[20, 20]} style={{ marginTop: 20 }}>
        <Col xs={24} md={12}>
          <Card
            title="Confirmed Orders"
            bordered={false}
            style={{
              background: token.colorBgElevated,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Statistic
              value={stats?.confirmedOrders ?? 0}
              prefix={<CheckCircleOutlined style={{ color: '#22c55e' }} />}
              valueStyle={{ fontWeight: 600 }}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card
            title="Orders (Last 7 Days)"
            bordered={false}
            style={{
              background: token.colorBgElevated,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Statistic
              value={stats?.recentOrders ?? 0}
              prefix={<RiseOutlined style={{ color: token.colorPrimary }} />}
              valueStyle={{ fontWeight: 600 }}
            />
          </Card>
        </Col>
      </Row>
    </PageShell>
  )
}
