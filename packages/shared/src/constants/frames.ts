import { FrameType } from '../types/frame'
import { OrderStatus } from '../types/order'

export const FRAME_TYPE: FrameType = 'premium'

export const FRAME_NAME = 'Premium Frame'

export const FRAME_DESCRIPTION =
  'A4 portrait frame with white mat — upload your photo and we print, frame, and deliver.'

/** @deprecated Use FRAME_TYPE */
export const FRAME_TYPES: FrameType[] = [FRAME_TYPE]

export const FRAME_PRICE = 999

/** @deprecated Use FRAME_PRICE */
export const FRAME_PRICING: Record<FrameType, number> = {
  premium: FRAME_PRICE,
}

export function formatFrameLabel(frameType?: string | null, frameName?: string | null): string {
  if (frameName?.trim()) return frameName.trim()
  if (frameType === 'premium') return FRAME_NAME
  return frameType?.trim() || FRAME_NAME
}

export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed_not_paid',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
]
