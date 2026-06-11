import { FrameType } from '../types/frame'
import { OrderStatus } from '../types/order'

export const FRAME_TYPES: FrameType[] = ['wooden', 'metal', 'canvas', 'custom']

export const FRAME_PRICING: Record<FrameType, number> = {
  wooden: 499,
  metal: 799,
  canvas: 1299,
  custom: 1999,
}

export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
]
