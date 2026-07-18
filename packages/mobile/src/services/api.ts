import type { CropData, Order, OrderStatus, FrameAdjustData } from '@shared/types/order'
import type { PaginatedResponse } from '@shared/types/admin'
import { normalizePaginatedResponse } from '@shared/api/pagination'
import { authenticatedFetch } from './auth'
import { getStoredAccessToken } from '../lib/storage'
import { getApiBase } from '@shared/api/config'

export async function getOrders(userId: string): Promise<Order[]> {
  return authenticatedFetch<Order[]>(`/users/${userId}/orders`, { method: 'GET' })
}

export async function getOrdersPaginated(
  userId: string,
  page = 1,
  limit = 10
): Promise<PaginatedResponse<Order>> {
  const raw = await authenticatedFetch<PaginatedResponse<Order> | Order[]>(
    `/users/${userId}/orders?page=${page}&limit=${limit}`,
    { method: 'GET' }
  )
  return normalizePaginatedResponse(raw, page, limit)
}

import type { CreateDeliveryAddressInput, DeliveryAddress, UpdateDeliveryAddressInput } from '@shared/types/delivery-address'

export async function getDeliveryAddresses(userId: string): Promise<DeliveryAddress[]> {
  return authenticatedFetch<DeliveryAddress[]>(`/users/${userId}/addresses`, { method: 'GET' })
}

export async function createDeliveryAddress(
  data: CreateDeliveryAddressInput
): Promise<DeliveryAddress> {
  return authenticatedFetch<DeliveryAddress>(`/users/${data.user_id}/addresses`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateDeliveryAddress(
  userId: string,
  addressId: string,
  data: UpdateDeliveryAddressInput
): Promise<DeliveryAddress> {
  return authenticatedFetch<DeliveryAddress>(`/users/${userId}/addresses/${addressId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function deleteDeliveryAddress(userId: string, addressId: string): Promise<void> {
  return authenticatedFetch(`/users/${userId}/addresses/${addressId}`, { method: 'DELETE' })
}

export async function createOrder(data: {
  imageUrl: string
  uploadedImageUrl?: string
  frameId: string
  cropData: CropData | FrameAdjustData
  deliveryAddressId: string
}): Promise<Order> {
  return authenticatedFetch<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getFrames(): Promise<import('@shared/types/frame').CatalogFrame[]> {
  const res = await fetch(`${getApiBase()}/frames`)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || res.statusText)
  }
  return data as import('@shared/types/frame').CatalogFrame[]
}

export async function uploadPhoto(file: Blob & { name?: string }): Promise<{ url: string; key: string }> {
  const accessToken = await getStoredAccessToken()
  const headers: Record<string, string> = {}
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`

  const res = await fetch(`${getApiBase()}/upload`, {
    method: 'POST',
    body: file,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || res.statusText)
  }

  return data as { url: string; key: string }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  return authenticatedFetch(`/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export type { Order }
