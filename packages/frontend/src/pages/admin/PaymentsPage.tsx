import { useCallback, useEffect, useState } from 'react'
import { Table, Tag, Alert } from 'antd'
import type { TablePaginationConfig } from 'antd'
import { getAdminPaymentsPaginated } from '@shared/api/client'
import type { PaymentRecord } from '@shared'
import { formatCurrency, formatDateTime } from '@shared'
import { PageShell } from '../../components/admin/PageShell'

const paymentStatusColors = {
  paid: 'green',
  pending: 'orange',
  failed: 'red',
}

export function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const fetchPayments = useCallback(async (p: number, limit: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await getAdminPaymentsPaginated(p, limit)
      setPayments(result.data)
      setTotal(result.pagination.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load payments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPayments(page, pageSize)
  }, [page, pageSize, fetchPayments])

  const columns = [
    {
      title: 'Payment ID',
      dataIndex: 'id',
      key: 'id',
      render: (id: string) => id.slice(0, 8),
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_: unknown, record: PaymentRecord) => (
        <div>
          <div>{record.customer_name}</div>
          <div className="text-xs opacity-60">{record.customer_email}</div>
        </div>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (v: number) => formatCurrency(v),
    },
    {
      title: 'Status',
      dataIndex: 'payment_status',
      key: 'payment_status',
      render: (status: keyof typeof paymentStatusColors) => (
        <Tag color={paymentStatusColors[status]}>{status.toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Order Status',
      dataIndex: 'order_status',
      key: 'order_status',
      render: (s: string) => <Tag>{s}</Tag>,
    },
    {
      title: 'Razorpay ID',
      dataIndex: 'razorpay_payment_id',
      key: 'razorpay_payment_id',
      render: (v?: string) => v || '—',
    },
    {
      title: 'Date',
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
    showTotal: (t) => `Total ${t} payments`,
    onChange: (p, ps) => {
      setPage(p)
      setPageSize(ps)
    },
  }

  if (error && !payments.length) {
    return <Alert type="error" message={error} showIcon />
  }

  return (
    <PageShell title="Payments" description="Track payment status across all orders" flush>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={payments}
        loading={loading}
        pagination={{ ...pagination, style: { padding: '16px 24px', margin: 0 } }}
        scroll={{ x: 900 }}
        size="middle"
      />
    </PageShell>
  )
}
