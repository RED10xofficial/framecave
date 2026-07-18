export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: PaginationMeta
}

export interface DashboardStats {
  totalCustomers: number
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  confirmedOrders: number
  recentOrders: number
}

export interface PaymentRecord {
  id: string
  order_id: string
  user_id: string
  customer_name: string
  customer_email: string
  amount: number
  razorpay_payment_id?: string
  razorpay_order_id?: string
  payment_status: 'paid' | 'pending' | 'failed'
  order_status: string
  created_at: string
}

export interface AdminCustomer {
  id: string
  fullname: string
  email: string
  phone: string
  order_count: number
  total_spent: number
  created_at: string
}

export interface AdminOrderRow {
  id: string
  user_id: string
  customer_name: string
  customer_email: string
  delivery_address_id?: string
  delivery_address?: {
    recipient_name: string
    phone: string
    address_line1: string
    address_line2?: string
    city: string
    state: string
    pincode: string
    country: string
  }
  image_url: string
  uploaded_image_url?: string
  frame_type: string
  frame_name?: string
  status: string
  delivery_partner_id?: string
  delivery_partner_name?: string
  shipment_number?: string
  amount: number
  razorpay_payment_id?: string
  razorpay_order_id?: string
  created_at: string
}

