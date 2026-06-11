export interface CropData {
  x: number
  y: number
  width: number
  height: number
  rotation?: number
  scale?: number
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export interface Order {
  id: string
  user_id: string
  image_url: string
  frame_type: import('./frame').FrameType
  crop_data: CropData
  status: OrderStatus
  razorpay_payment_id?: string
  razorpay_order_id?: string
  amount: number
  created_at: Date
}
