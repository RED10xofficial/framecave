import { useCallback, useEffect, useState } from 'react'
import {
  Table,
  Tag,
  Alert,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  Space,
  Popconfirm,
  Image,
  message,
} from 'antd'
import type { TablePaginationConfig } from 'antd'
import {
  getAdminFramesPaginated,
  createAdminFrame,
  updateAdminFrame,
  deleteAdminFrame,
} from '@shared/api/client'
import type { CatalogFrame } from '@shared/types/frame'
import { formatCurrency } from '@shared/utils/currency'
import { frameHasOffer } from '@shared/utils/frame'
import { PageShell } from '../../components/admin/PageShell'
import { FrameImageUpload } from '../../components/admin/FrameImageUpload'

interface FrameFormValues {
  name: string
  image: string
  preview_image: string
  price: number
  offer_price?: number | null
  is_active: boolean
}

export function FramesPage() {
  const [frames, setFrames] = useState<CatalogFrame[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CatalogFrame | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<FrameFormValues>()

  const fetchFrames = useCallback(async (p: number, limit: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await getAdminFramesPaginated(p, limit)
      setFrames(result.data)
      setTotal(result.pagination.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load frames')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFrames(page, pageSize)
  }, [page, pageSize, fetchFrames])

  const openCreate = () => {
    setEditing(null)
    form.setFieldsValue({
      name: '',
      image: '',
      preview_image: '',
      price: 999,
      offer_price: undefined,
      is_active: true,
    })
    setModalOpen(true)
  }

  const openEdit = (frame: CatalogFrame) => {
    setEditing(frame)
    form.setFieldsValue({
      name: frame.name,
      image: frame.image,
      preview_image: frame.preview_image ?? '',
      price: frame.price,
      offer_price: frame.offer_price ?? undefined,
      is_active: frame.is_active !== false,
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      setSaving(true)
      const payload = {
        name: values.name.trim(),
        image: values.image.trim(),
        preview_image: values.preview_image.trim(),
        price: values.price,
        offer_price: values.offer_price ?? null,
        is_active: values.is_active,
      }

      if (editing) {
        await updateAdminFrame(editing.id, payload)
        message.success('Frame updated')
      } else {
        await createAdminFrame(payload)
        message.success('Frame created')
      }

      setModalOpen(false)
      fetchFrames(page, pageSize)
    } catch (err) {
      if (err instanceof Error && err.message) {
        message.error(err.message)
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (frameId: string) => {
    try {
      await deleteAdminFrame(frameId)
      message.success('Frame deleted')
      fetchFrames(page, pageSize)
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Failed to delete frame')
    }
  }

  const columns = [
    {
      title: 'Image',
      dataIndex: 'image',
      key: 'image',
      width: 88,
      render: (src: string, row: CatalogFrame) => (
        <Image src={src} alt={row.name} width={56} height={42} style={{ objectFit: 'cover', borderRadius: 8 }} />
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Price',
      key: 'price',
      render: (_: unknown, row: CatalogFrame) =>
        frameHasOffer(row) ? (
          <Space size={8}>
            <span style={{ textDecoration: 'line-through', color: '#9ca3af' }}>
              {formatCurrency(row.price)}
            </span>
            <span style={{ fontWeight: 600, color: '#4f46e5' }}>{formatCurrency(row.offer_price!)}</span>
          </Space>
        ) : (
          formatCurrency(row.price)
        ),
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (active: boolean | undefined) =>
        active !== false ? <Tag color="green">Active</Tag> : <Tag color="default">Inactive</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, row: CatalogFrame) => (
        <Space>
          <Button type="link" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <Popconfirm
            title="Delete this frame?"
            description="Only frames without orders can be deleted."
            onConfirm={() => handleDelete(row.id)}
          >
            <Button type="link" danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const pagination: TablePaginationConfig = {
    current: page,
    pageSize,
    total,
    showSizeChanger: true,
    showTotal: (t) => `Total ${t} frames`,
    onChange: (p, ps) => {
      setPage(p)
      setPageSize(ps)
    },
  }

  if (error && !frames.length) {
    return <Alert type="error" message={error} showIcon />
  }

  return (
    <PageShell
      title="Frames"
      description="Manage frame products shown in the customer builder"
      flush
      extra={
        <Button type="primary" onClick={openCreate}>
          Add frame
        </Button>
      }
    >
      <Table
        rowKey="id"
        columns={columns}
        dataSource={frames}
        loading={loading}
        pagination={{ ...pagination, style: { padding: '16px 24px', margin: 0 } }}
        scroll={{ x: 720 }}
        size="middle"
      />

      <Modal
        title={editing ? 'Edit frame' : 'Add frame'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        confirmLoading={saving}
        okText={editing ? 'Save changes' : 'Create frame'}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Name is required' }]}>
            <Input placeholder="Premium Frame" />
          </Form.Item>
          <Form.Item
            name="image"
            label="Catalog thumbnail"
            rules={[{ required: true, message: 'Upload a catalog thumbnail' }]}
            extra="Product thumbnail shown in the frame picker"
          >
            <FrameImageUpload />
          </Form.Item>
          <Form.Item
            name="preview_image"
            label="Frame preview overlay"
            rules={[{ required: true, message: 'Upload a frame preview image' }]}
            extra="Transparent PNG overlay used in the builder preview (A4 proportions)"
          >
            <FrameImageUpload
              accept="image/png"
              hint="PNG with transparency · up to 10MB · stored in R2"
              emptyLabel="Choose preview PNG"
              successMessage="Frame preview uploaded"
            />
          </Form.Item>
          <Form.Item name="price" label="Price (₹)" rules={[{ required: true, message: 'Price is required' }]}>
            <InputNumber min={1} className="w-full" />
          </Form.Item>
          <Form.Item name="offer_price" label="Offer price (₹)" extra="Leave empty for no offer">
            <InputNumber min={1} className="w-full" />
          </Form.Item>
          <Form.Item name="is_active" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </PageShell>
  )
}
