import { useEffect, useState } from 'react'
import { Button, Form, Input, Modal, Select, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import {
  createDeliveryPartner,
  getDeliveryPartners,
  updateOrderShipment,
} from '@shared/api/client'
import type { AdminOrderRow, DeliveryPartner } from '@shared'

interface OrderShipmentModalProps {
  order: AdminOrderRow | null
  open: boolean
  onClose: () => void
  onSaved: (order: AdminOrderRow) => void
}

export function OrderShipmentModal({ order, open, onClose, onSaved }: OrderShipmentModalProps) {
  const [partners, setPartners] = useState<DeliveryPartner[]>([])
  const [loadingPartners, setLoadingPartners] = useState(false)
  const [saving, setSaving] = useState(false)
  const [addingPartner, setAddingPartner] = useState(false)
  const [newPartnerName, setNewPartnerName] = useState('')
  const [newPartnerTrackingUrl, setNewPartnerTrackingUrl] = useState('')
  const [partnerId, setPartnerId] = useState<string | undefined>()
  const [shipmentNumber, setShipmentNumber] = useState('')

  useEffect(() => {
    if (!open) return
    setPartnerId(order?.delivery_partner_id)
    setShipmentNumber(order?.shipment_number ?? '')
    setAddingPartner(false)
    setNewPartnerName('')
    setNewPartnerTrackingUrl('')

    setLoadingPartners(true)
    void getDeliveryPartners()
      .then(setPartners)
      .catch(() => message.error('Failed to load delivery partners'))
      .finally(() => setLoadingPartners(false))
  }, [open, order])

  const handleAddPartner = async () => {
    const name = newPartnerName.trim()
    if (!name) return

    try {
      const created = await createDeliveryPartner({
        name,
        tracking_url: newPartnerTrackingUrl.trim() || null,
      })
      setPartners((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)))
      setPartnerId(created.id)
      setNewPartnerName('')
      setNewPartnerTrackingUrl('')
      setAddingPartner(false)
      message.success('Delivery partner added')
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Failed to add partner')
    }
  }

  const handleSave = async () => {
    if (!order) return
    setSaving(true)
    try {
      const updated = await updateOrderShipment(order.id, {
        deliveryPartnerId: partnerId ?? null,
        shipmentNumber: shipmentNumber.trim() || null,
      })
      message.success('Shipment details saved')
      onSaved(updated)
      onClose()
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Failed to save shipment details')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title="Assign shipment"
      open={open}
      onCancel={onClose}
      onOk={handleSave}
      confirmLoading={saving}
      okText="Save"
      destroyOnClose
    >
      <Form layout="vertical" className="mt-2">
        <Form.Item label="Delivery partner">
          <Select
            allowClear
            placeholder="Select delivery partner"
            loading={loadingPartners}
            value={partnerId}
            onChange={setPartnerId}
            options={partners.map((partner) => ({
              label: partner.name,
              value: partner.id,
            }))}
            dropdownRender={(menu) => (
              <>
                {menu}
                <div className="border-t border-gray-100 p-2">
                  {addingPartner ? (
                    <div className="flex flex-col gap-2">
                      <Input
                        placeholder="Partner name"
                        value={newPartnerName}
                        onChange={(e) => setNewPartnerName(e.target.value)}
                        onPressEnter={handleAddPartner}
                      />
                      <Input
                        placeholder="Tracking URL (optional)"
                        value={newPartnerTrackingUrl}
                        onChange={(e) => setNewPartnerTrackingUrl(e.target.value)}
                        onPressEnter={handleAddPartner}
                      />
                      <Button type="primary" onClick={handleAddPartner}>
                        Add
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="link"
                      icon={<PlusOutlined />}
                      onClick={() => setAddingPartner(true)}
                      className="px-0"
                    >
                      Add delivery partner
                    </Button>
                  )}
                </div>
              </>
            )}
          />
        </Form.Item>
        <Form.Item label="Shipment number">
          <Input
            placeholder="Tracking / AWB number"
            value={shipmentNumber}
            onChange={(e) => setShipmentNumber(e.target.value)}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
