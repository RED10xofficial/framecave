import { useCallback, useEffect, useState } from 'react'
import {
  Table,
  Alert,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Popconfirm,
  message,
} from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import {
  getDeliveryPartners,
  createDeliveryPartner,
  updateDeliveryPartner,
  deleteDeliveryPartner,
} from '@shared/api/client'
import type { DeliveryPartner } from '@shared'
import { formatDateTime } from '@shared'
import { PageShell } from '../../components/admin/PageShell'

export function DeliveryPartnersPage() {
  const [partners, setPartners] = useState<DeliveryPartner[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DeliveryPartner | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<{ name: string; tracking_url?: string }>()

  const fetchPartners = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDeliveryPartners()
      setPartners(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load delivery partners')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPartners()
  }, [fetchPartners])

  const openCreate = () => {
    setEditing(null)
    form.setFieldsValue({ name: '', tracking_url: '' })
    setModalOpen(true)
  }

  const openEdit = (partner: DeliveryPartner) => {
    setEditing(partner)
    form.setFieldsValue({
      name: partner.name,
      tracking_url: partner.tracking_url ?? '',
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    const values = await form.validateFields()
    setSaving(true)
    try {
      const payload = {
        name: values.name.trim(),
        tracking_url: values.tracking_url?.trim() || null,
      }
      if (editing) {
        await updateDeliveryPartner(editing.id, payload)
        message.success('Delivery partner updated')
      } else {
        await createDeliveryPartner(payload)
        message.success('Delivery partner created')
      }
      setModalOpen(false)
      fetchPartners()
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteDeliveryPartner(id)
      message.success('Delivery partner deleted')
      fetchPartners()
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Tracking URL',
      dataIndex: 'tracking_url',
      key: 'tracking_url',
      ellipsis: true,
      render: (value: string | null | undefined) =>
        value ? (
          <span className="font-mono text-xs text-gray-600">{value}</span>
        ) : (
          <span className="text-gray-400">—</span>
        ),
    },
    {
      title: 'Added',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (value: string) => formatDateTime(new Date(value)),
    },
    {
      title: '',
      key: 'actions',
      width: 120,
      render: (_: unknown, record: DeliveryPartner) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm
            title="Delete this delivery partner?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="text" danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  if (error && !partners.length) {
    return <Alert type="error" message={error} showIcon />
  }

  return (
    <PageShell
      title="Delivery partners"
      description="Manage couriers used when assigning shipments to orders"
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Add partner
        </Button>
      }
      flush
    >
      <Table
        rowKey="id"
        columns={columns}
        dataSource={partners}
        loading={loading}
        pagination={false}
        size="middle"
      />

      <Modal
        title={editing ? 'Edit delivery partner' : 'Add delivery partner'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        confirmLoading={saving}
        okText="Save"
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-2">
          <Form.Item
            name="name"
            label="Partner name"
            rules={[{ required: true, message: 'Name is required' }]}
          >
            <Input placeholder="e.g. Blue Dart" />
          </Form.Item>
          <Form.Item
            name="tracking_url"
            label="Tracking link"
            extra='Use {tracking} where the shipment number goes, e.g. https://track.example.com?id={tracking}'
          >
            <Input placeholder="https://courier.com/track/{tracking}" />
          </Form.Item>
        </Form>
      </Modal>
    </PageShell>
  )
}
