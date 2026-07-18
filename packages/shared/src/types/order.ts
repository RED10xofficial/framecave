export interface CropData {
  x?: number
  y?: number
  width?: number
  height?: number
  rotation?: number
  scale?: number
  offsetX?: number
  offsetY?: number
}

export interface FrameAdjustData {
  scale: number
  offsetX: number
  offsetY: number
  orientation?: import('../constants/frameLayout').FrameOrientation
}

export type OrderStatus =
  | 'pending'
  | 'confirmed_not_paid'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export interface OrderDeliveryAddressSummary {
  recipient_name: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  country: string
}

export interface Order {
  id: string
  user_id: string
  delivery_address_id?: string
  image_url: string
  uploaded_image_url?: string
  frame_id?: string
  frame_type: string
  frame_name?: string
  crop_data: CropData
  status: OrderStatus
  delivery_partner_id?: string
  delivery_partner_name?: string
  delivery_partner_tracking_url?: string | null
  shipment_number?: string
  razorpay_payment_id?: string
  razorpay_order_id?: string
  amount: number
  created_at: Date
}
