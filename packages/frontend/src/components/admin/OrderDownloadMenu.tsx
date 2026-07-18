import { useState } from 'react'
import { Button, Dropdown, message } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import type { MenuProps } from 'antd'
import type { AdminOrderRow } from '@shared'
import {
  downloadFileFromUrl,
  downloadOrderImages,
  getFrameDownloadName,
  getUploadDownloadName,
} from '@shared/utils/order'

interface OrderDownloadMenuProps {
  order: AdminOrderRow
}

export function OrderDownloadMenu({ order }: OrderDownloadMenuProps) {
  const [downloading, setDownloading] = useState(false)

  const runDownload = async (action: () => Promise<void>) => {
    setDownloading(true)
    try {
      await action()
    } catch {
      message.error('Download failed')
    } finally {
      setDownloading(false)
    }
  }

  const items: MenuProps['items'] = [
    {
      key: 'upload',
      label: 'Download image',
      disabled: !order.uploaded_image_url,
      onClick: () =>
        runDownload(async () => {
          if (!order.uploaded_image_url) return
          await downloadFileFromUrl(order.uploaded_image_url, getUploadDownloadName(order.id))
        }),
    },
    {
      key: 'frame',
      label: 'Download frame',
      disabled: !order.image_url,
      onClick: () =>
        runDownload(async () => {
          await downloadFileFromUrl(order.image_url, getFrameDownloadName(order.id))
        }),
    },
    {
      key: 'both',
      label: 'Download both',
      disabled: !order.image_url,
      onClick: () =>
        runDownload(async () => {
          await downloadOrderImages(order.id, order.uploaded_image_url, order.image_url)
        }),
    },
  ]

  if (!order.image_url && !order.uploaded_image_url) return null

  return (
    <Dropdown menu={{ items }} trigger={['click']} disabled={downloading}>
      <Button
        type="text"
        size="small"
        icon={<DownloadOutlined />}
        loading={downloading}
        aria-label="Download order images"
      />
    </Dropdown>
  )
}
