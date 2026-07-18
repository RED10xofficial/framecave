import { useCallback, useEffect, useState } from 'react'
import { Table, Tag, Select, message, Alert, Button } from 'antd'
import { EnvironmentOutlined, EditOutlined } from '@ant-design/icons'
import type { TablePaginationConfig } from 'antd'
import { getAdminOrdersPaginated, updateOrderStatus } from '@shared/api/client'
import type { AdminOrderRow, OrderStatus } from '@shared'
import {
  formatCurrency,
  formatDateTime,
  formatOrderStatus,
  formatAddressLabelLine,
} from '@shared'
import { formatFrameLabel, ORDER_STATUSES } from '@shared/constants/frames'
import { PageShell } from '../../components/admin/PageShell'
import { OrderDownloadMenu } from '../../components/admin/OrderDownloadMenu'
import { OrderShipmentModal } from '../../components/admin/OrderShipmentModal'
import { generateAndDownloadAddressLabel } from '../../lib/generateAddressLabelImage'

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [shipmentOrder, setShipmentOrder] = useState<AdminOrderRow | null>(null)
  const [labelDownloadingId, setLabelDownloadingId] = useState<string | null>(null)

  const fetchOrders = useCallback(async (p: number, limit: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await getAdminOrdersPaginated(p, limit)
      setOrders(result.data)
      setTotal(result.pagination.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders(page, pageSize)
  }, [page, pageSize, fetchOrders])

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status)
      message.success('Order status updated')
      fetchOrders(page, pageSize)
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const handleDownloadLabel = async (record: AdminOrderRow) => {
    if (!record.delivery_address || !record.image_url) {
      message.warning('Address or frame image missing for this order')
      return
    }

    setLabelDownloadingId(record.id)
    try {
      await generateAndDownloadAddressLabel({
        addressLine: formatAddressLabelLine(record.delivery_address),
        phone: record.delivery_address.phone,
        frameImageUrl: record.image_url,
        orderId: record.id,
      })
    } catch {
      message.error('Failed to generate address label')
    } finally {
      setLabelDownloadingId(null)
    }
  }

  const handleShipmentSaved = (updated: AdminOrderRow) => {
    setOrders((prev) => prev.map((order) => (order.id === updated.id ? updated : order)))
  }

  const columns = [
    {
      title: 'Frame',
      key: 'frame_image',
      width: 88,
      render: (_: unknown, record: AdminOrderRow) => (
        <div className="w-14 h-[72px] rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
          {record.image_url ? (
            <img
              src={record.image_url}
              alt="Frame preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
              —
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Order ID',
      dataIndex: 'id',
      key: 'id',
      render: (id: string) => id.slice(0, 8),
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_: unknown, record: AdminOrderRow) => (
        <div>
          <div>{record.customer_name}</div>
          <div className="text-xs opacity-60">{record.customer_email}</div>
        </div>
      ),
    },
    {
      title: 'Frame',
      dataIndex: 'frame_type',
      key: 'frame_type',
      render: (v: string, row: AdminOrderRow) => formatFrameLabel(v, row.frame_name),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (v: number) => formatCurrency(v),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: OrderStatus, record: AdminOrderRow) => (
        <Select
          size="small"
          value={status}
          style={{ width: 160 }}
          onChange={(v) => handleStatusChange(record.id, v)}
          options={ORDER_STATUSES.map((s) => ({
            label: formatOrderStatus(s),
            value: s,
          }))}
        />
      ),
    },
    {
      title: 'Shipment',
      key: 'shipment',
      width: 168,
      render: (_: unknown, record: AdminOrderRow) => (
        <div className="space-y-1">
          {record.delivery_partner_name ? (
            <div className="text-sm">{record.delivery_partner_name}</div>
          ) : (
            <div className="text-xs text-gray-400">No partner</div>
          )}
          {record.shipment_number ? (
            <div className="text-xs font-mono text-gray-600">{record.shipment_number}</div>
          ) : (
            <div className="text-xs text-gray-400">No tracking #</div>
          )}
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            className="px-0 h-auto"
            onClick={() => setShipmentOrder(record)}
          >
            Assign
          </Button>
        </div>
      ),
    },
    {
      title: 'Payment',
      key: 'payment',
      render: (_: unknown, record: AdminOrderRow) =>
        record.razorpay_payment_id ? (
          <Tag color="green">Paid</Tag>
        ) : (
          <Tag color="orange">Unpaid</Tag>
        ),
    },
    {
      title: 'Date',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (v: string) => formatDateTime(new Date(v)),
    },
    {
      title: '',
      key: 'actions',
      width: 140,
      align: 'left' as const,
      render: (_: unknown, record: AdminOrderRow) => (
        <div className="flex items-center justify-start gap-3 min-w-[7rem]">
          <OrderDownloadMenu order={record} />
          <Button
            type="text"
            size="small"
            icon={<EnvironmentOutlined />}
            loading={labelDownloadingId === record.id}
            disabled={!record.delivery_address || !record.image_url}
            aria-label="Download address label"
            onClick={() => handleDownloadLabel(record)}
          />
        </div>
      ),
    },
  ]

  const pagination: TablePaginationConfig = {
    current: page,
    pageSize,
    total,
    showSizeChanger: true,
    showTotal: (t) => `Total ${t} orders`,
    onChange: (p, ps) => {
      setPage(p)
      setPageSize(ps)
    },
  }

  if (error && !orders.length) {
    return <Alert type="error" message={error} showIcon />
  }

  return (
    <PageShell title="Orders" description="Manage and update customer frame orders" flush>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={orders}
        loading={loading}
        pagination={{ ...pagination, style: { padding: '16px 24px', margin: 0 } }}
        scroll={{ x: 1200 }}
        size="middle"
      />

      <OrderShipmentModal
        order={shipmentOrder}
        open={Boolean(shipmentOrder)}
        onClose={() => setShipmentOrder(null)}
        onSaved={handleShipmentSaved}
      />
    </PageShell>
  )
}
