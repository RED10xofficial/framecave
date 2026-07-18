import type { OrderStatus } from '../types/order'

/** Human-readable order status label */
export function formatOrderStatus(status: OrderStatus | string): string {
  switch (status) {
    case 'confirmed_not_paid':
      return 'Confirmed · unpaid'
    case 'pending':
      return 'Pending'
    case 'confirmed':
      return 'Confirmed'
    case 'shipped':
      return 'Shipped'
    case 'delivered':
      return 'Delivered'
    case 'cancelled':
      return 'Cancelled'
    default:
      return String(status).replace(/_/g, ' ')
  }
}

/** Suggested filename for downloading a frame image */
export function getFrameDownloadName(orderId: string): string {
  return `framecave-${orderId.slice(0, 8)}.jpg`
}

/** Suggested filename for downloading the original uploaded photo */
export function getUploadDownloadName(orderId: string): string {
  return `framecave-upload-${orderId.slice(0, 8)}.jpg`
}

/** Suggested filename for address + frame label image */
export function getAddressLabelDownloadName(orderId: string): string {
  return `framecave-label-${orderId.slice(0, 8)}.png`
}

/** Trigger a browser download for a remote file URL */
export async function downloadFileFromUrl(url: string, filename: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Download failed')
  }
  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(objectUrl)
}

/** Download original upload and composed frame sequentially */
export async function downloadOrderImages(
  orderId: string,
  uploadedImageUrl: string | undefined,
  frameImageUrl: string
): Promise<void> {
  if (uploadedImageUrl) {
    await downloadFileFromUrl(uploadedImageUrl, getUploadDownloadName(orderId))
    await new Promise((resolve) => setTimeout(resolve, 350))
  }
  await downloadFileFromUrl(frameImageUrl, getFrameDownloadName(orderId))
}
