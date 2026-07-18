import { useState } from 'react'
import { Upload, Button, Image, Typography, message } from 'antd'
import { UploadOutlined, PictureOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd'
import { uploadPhoto } from '@shared/api/client'

const { Text } = Typography

interface FrameImageUploadProps {
  value?: string
  onChange?: (url: string) => void
  /** Shown under the upload button */
  hint?: string
  /** Ant Design Upload accept attribute */
  accept?: string
  emptyLabel?: string
  successMessage?: string
}

export function FrameImageUpload({
  value,
  onChange,
  hint = 'JPG, PNG, WebP, or GIF · up to 10MB · stored in R2',
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  emptyLabel = 'Choose image',
  successMessage = 'Frame image uploaded',
}: FrameImageUploadProps) {
  const [uploading, setUploading] = useState(false)

  const handleUpload: UploadProps['beforeUpload'] = async (file) => {
    if (!file.type.startsWith('image/')) {
      message.error('Please choose an image file')
      return Upload.LIST_IGNORE
    }

    if (file.size > 10 * 1024 * 1024) {
      message.error('Image must be 10MB or smaller')
      return Upload.LIST_IGNORE
    }

    setUploading(true)
    try {
      const { url } = await uploadPhoto(file, { folder: 'frames' })
      onChange?.(url)
      message.success(successMessage)
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }

    return false
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {value ? (
        <Image
          src={value}
          alt="Frame preview"
          width={200}
          height={150}
          style={{ objectFit: 'cover', borderRadius: 8, border: '1px solid #e5e7eb' }}
        />
      ) : (
        <div
          style={{
            width: 200,
            height: 150,
            borderRadius: 8,
            border: '1px dashed #d1d5db',
            background: '#f9fafb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#9ca3af',
          }}
        >
          <PictureOutlined style={{ fontSize: 28 }} />
        </div>
      )}

      <Upload accept={accept} showUploadList={false} beforeUpload={handleUpload}>
        <Button icon={<UploadOutlined />} loading={uploading}>
          {value ? 'Replace image' : emptyLabel}
        </Button>
      </Upload>

      <Text type="secondary" style={{ fontSize: 12 }}>
        {hint}
      </Text>
    </div>
  )
}
