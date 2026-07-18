import { useCallback, useEffect, useState } from 'react'
import { Table, Tag, Alert } from 'antd'
import type { TablePaginationConfig } from 'antd'
import { getAdminCustomersPaginated } from '@shared/api/client'
import type { AdminCustomer } from '@shared'
import { formatCurrency, formatDateTime } from '@shared'
import { PageShell } from '../../components/admin/PageShell'

export function CustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const fetchCustomers = useCallback(async (p: number, limit: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await getAdminCustomersPaginated(p, limit)
      setCustomers(result.data)
      setTotal(result.pagination.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCustomers(page, pageSize)
  }, [page, pageSize, fetchCustomers])

  const columns = [
    {
      title: 'Name',
      dataIndex: 'fullname',
      key: 'fullname',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Orders',
      dataIndex: 'order_count',
      key: 'order_count',
      render: (v: number) => <Tag color="blue">{v}</Tag>,
    },
    {
      title: 'Total Spent',
      dataIndex: 'total_spent',
      key: 'total_spent',
      render: (v: number) => formatCurrency(v),
    },
    {
      title: 'Joined',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (v: string) => formatDateTime(new Date(v)),
    },
  ]

  const pagination: TablePaginationConfig = {
    current: page,
    pageSize,
    total,
    showSizeChanger: true,
    showTotal: (t) => `Total ${t} customers`,
    onChange: (p, ps) => {
      setPage(p)
      setPageSize(ps)
    },
  }

  if (error && !customers.length) {
    return <Alert type="error" message={error} showIcon />
  }

  return (
    <PageShell title="Customers" description="View registered customers and their activity" flush>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={customers}
        loading={loading}
        pagination={{ ...pagination, style: { padding: '16px 24px', margin: 0 } }}
        scroll={{ x: 800 }}
        size="middle"
      />
    </PageShell>
  )
}
