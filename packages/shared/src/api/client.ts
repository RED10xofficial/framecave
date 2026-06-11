import type { CropData, FrameType, Order, OrderStatus } from '../types'

const API_BASE = process.env.API_URL || 'https://api.framecave.com'

export async function uploadPhoto(file: File): Promise<{ url: string; key: string }> {
  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: file,
  })

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.statusText}`)
  }

  return res.json()
}

export async function createOrder(data: {
  userId: string
  imageUrl: string
  frameType: FrameType
  cropData: CropData
  amount: number
}): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    throw new Error(`Create order failed: ${res.statusText}`)
  }

  return res.json()
}

export async function getOrders(userId: string): Promise<Order[]> {
  const res = await fetch(`${API_BASE}/users/${userId}/orders`)

  if (!res.ok) {
    throw new Error(`Fetch orders failed: ${res.statusText}`)
  }

  return res.json()
}

export async function getAllOrders(): Promise<Order[]> {
  const res = await fetch(`${API_BASE}/admin/orders`)

  if (!res.ok) {
    throw new Error(`Fetch all orders failed: ${res.statusText}`)
  }

  return res.json()
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })

  if (!res.ok) {
    throw new Error(`Update order status failed: ${res.statusText}`)
  }

  return res.json()
}
