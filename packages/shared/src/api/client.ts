import type {
  AdminCustomer,
  AdminOrderRow,
  AuthResponse,
  AuthTokens,
  CatalogFrame,
  ChangePasswordInput,
  CompanySettings,
  CreateCatalogFrameInput,
  CropData,
  CreateDeliveryAddressInput,
  DashboardStats,
  DeliveryAddress,
  DeliveryPartner,
  CreateDeliveryPartnerInput,
  UpdateDeliveryPartnerInput,
  FrameAdjustData,
  MeResponse,
  Order,
  OrderStatus,
  PaginatedResponse,
  PaymentRecord,
  RefreshTokenInput,
  SignInInput,
  SignUpInput,
  GoogleSignInInput,
  UpdateCatalogFrameInput,
  UpdateCompanySettingsInput,
  UpdateDeliveryAddressInput,
  User,
} from '../types'
import type {
  RazorpayCheckoutSession,
  VerifyRazorpayPaymentInput,
  VerifyRazorpayPaymentResult,
} from '../types/payment'
import {
  apiFetch,
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  setStoredTokens,
} from './http'
import { normalizePaginatedResponse } from './pagination'

export { setApiBase, getApiBase } from './config'
export {
  getStoredAccessToken,
  getStoredRefreshToken,
  getStoredToken,
  setStoredTokens,
  setStoredToken,
  clearStoredTokens,
  clearStoredToken,
} from './http'

function persistAuthResponse(response: AuthResponse): AuthResponse {
  setStoredTokens(response.accessToken, response.refreshToken)
  return response
}

export async function signUp(data: SignUpInput): Promise<AuthResponse> {
  const response = await apiFetch<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return persistAuthResponse(response)
}

export async function signIn(data: SignInInput): Promise<AuthResponse> {
  const response = await apiFetch<AuthResponse>('/auth/signin', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return persistAuthResponse(response)
}

export async function signInWithGoogle(data: GoogleSignInInput): Promise<AuthResponse> {
  const response = await apiFetch<AuthResponse>('/auth/google', {
    method: 'POST',
    body: JSON.stringify(data),
  })
  return persistAuthResponse(response)
}

export async function refreshAuthTokens(refreshToken: string): Promise<AuthTokens> {
  const response = await apiFetch<AuthTokens>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken } satisfies RefreshTokenInput),
  })
  setStoredTokens(response.accessToken, response.refreshToken)
  return response
}

export async function signOut(): Promise<void> {
  const refreshToken = getStoredRefreshToken()
  try {
    await apiFetch('/auth/signout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    })
  } catch {
    // Clear local tokens even if server call fails
  }
  clearStoredTokens()
}

export async function getMe(): Promise<MeResponse> {
  return apiFetch<MeResponse>('/auth/me', { method: 'GET' })
}

export async function changePassword(data: ChangePasswordInput): Promise<{ message: string }> {
  const result = await apiFetch<{ message: string }>('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({
      ...data,
      refreshToken: getStoredRefreshToken(),
    }),
  })
  clearStoredTokens()
  return result
}

export async function getAdminDashboard(): Promise<DashboardStats> {
  return apiFetch<DashboardStats>('/admin/dashboard', { method: 'GET' })
}

export async function getAdminOrdersPaginated(
  page = 1,
  limit = 10
): Promise<PaginatedResponse<AdminOrderRow>> {
  return apiFetch(`/admin/orders/list?page=${page}&limit=${limit}`, { method: 'GET' })
}

export async function getAdminPaymentsPaginated(
  page = 1,
  limit = 10
): Promise<PaginatedResponse<PaymentRecord>> {
  return apiFetch(`/admin/payments?page=${page}&limit=${limit}`, { method: 'GET' })
}

export async function getAdminCustomersPaginated(
  page = 1,
  limit = 10
): Promise<PaginatedResponse<AdminCustomer>> {
  return apiFetch(`/admin/customers?page=${page}&limit=${limit}`, { method: 'GET' })
}

export async function uploadPhoto(
  file: File,
  options?: { folder?: 'uploads' | 'frames' }
): Promise<{ url: string; key: string }> {
  const headers: Record<string, string> = {
    'Content-Type': file.type || 'application/octet-stream',
  }
  const token = getStoredAccessToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const folder = options?.folder ?? 'uploads'
  return apiFetch(`/upload?folder=${folder}`, {
    method: 'POST',
    body: file,
    headers,
  })
}

export async function createOrder(data: {
  imageUrl: string
  uploadedImageUrl?: string
  frameId: string
  cropData: CropData | FrameAdjustData
  deliveryAddressId: string
}): Promise<Order> {
  return apiFetch<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getFrames(): Promise<CatalogFrame[]> {
  return apiFetch<CatalogFrame[]>('/frames', { method: 'GET' })
}

export async function getAdminFramesPaginated(
  page = 1,
  limit = 10
): Promise<PaginatedResponse<CatalogFrame>> {
  return apiFetch(`/admin/frames/list?page=${page}&limit=${limit}`, { method: 'GET' })
}

export async function createAdminFrame(data: CreateCatalogFrameInput): Promise<CatalogFrame> {
  return apiFetch<CatalogFrame>('/admin/frames', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateAdminFrame(
  frameId: string,
  data: UpdateCatalogFrameInput
): Promise<CatalogFrame> {
  return apiFetch<CatalogFrame>(`/admin/frames/${frameId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function deleteAdminFrame(frameId: string): Promise<void> {
  return apiFetch(`/admin/frames/${frameId}`, { method: 'DELETE' })
}

export async function getCompanySettings(): Promise<CompanySettings> {
  return apiFetch<CompanySettings>('/company-settings', { method: 'GET' })
}

export async function updateCompanySettings(
  data: UpdateCompanySettingsInput
): Promise<CompanySettings> {
  return apiFetch<CompanySettings>('/admin/company-settings', {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function createRazorpayCheckout(orderId: string): Promise<RazorpayCheckoutSession> {
  return apiFetch('/payment/razorpay/create', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  })
}

export async function verifyRazorpayPayment(
  data: VerifyRazorpayPaymentInput
): Promise<VerifyRazorpayPaymentResult> {
  return apiFetch('/payment/razorpay/verify', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getOrders(userId: string): Promise<Order[]> {
  return apiFetch<Order[]>(`/users/${userId}/orders`, { method: 'GET' })
}

export async function getOrdersPaginated(
  userId: string,
  page = 1,
  limit = 10
): Promise<PaginatedResponse<Order>> {
  const raw = await apiFetch<PaginatedResponse<Order> | Order[]>(
    `/users/${userId}/orders?page=${page}&limit=${limit}`,
    { method: 'GET' }
  )
  return normalizePaginatedResponse(raw, page, limit)
}

export async function getAllOrders(): Promise<Order[]> {
  return apiFetch<Order[]>('/admin/orders', { method: 'GET' })
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  return apiFetch(`/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function updateOrderShipment(
  orderId: string,
  data: {
    deliveryPartnerId?: string | null
    shipmentNumber?: string | null
  }
): Promise<AdminOrderRow> {
  return apiFetch<AdminOrderRow>(`/admin/orders/${orderId}/shipment`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function getDeliveryPartners(): Promise<DeliveryPartner[]> {
  return apiFetch<DeliveryPartner[]>('/admin/delivery-partners', { method: 'GET' })
}

export async function createDeliveryPartner(
  data: CreateDeliveryPartnerInput
): Promise<DeliveryPartner> {
  return apiFetch<DeliveryPartner>('/admin/delivery-partners', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateDeliveryPartner(
  id: string,
  data: UpdateDeliveryPartnerInput
): Promise<DeliveryPartner> {
  return apiFetch<DeliveryPartner>(`/admin/delivery-partners/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function deleteDeliveryPartner(id: string): Promise<void> {
  return apiFetch(`/admin/delivery-partners/${id}`, { method: 'DELETE' })
}

export async function getDeliveryAddresses(userId: string): Promise<DeliveryAddress[]> {
  return apiFetch<DeliveryAddress[]>(`/users/${userId}/addresses`, { method: 'GET' })
}

export async function createDeliveryAddress(
  data: CreateDeliveryAddressInput
): Promise<DeliveryAddress> {
  return apiFetch<DeliveryAddress>(`/users/${data.user_id}/addresses`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateDeliveryAddress(
  userId: string,
  addressId: string,
  data: UpdateDeliveryAddressInput
): Promise<DeliveryAddress> {
  return apiFetch<DeliveryAddress>(`/users/${userId}/addresses/${addressId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function deleteDeliveryAddress(userId: string, addressId: string): Promise<void> {
  return apiFetch(`/users/${userId}/addresses/${addressId}`, { method: 'DELETE' })
}

export type { User, AuthResponse, SignUpInput, SignInInput, AuthTokens, MeResponse }
