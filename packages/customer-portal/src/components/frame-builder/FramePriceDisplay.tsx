'use client'

import type { CatalogFrame } from '@shared/types/frame'
import { formatCurrency } from '@shared/utils/currency'
import { frameHasOffer } from '@shared/utils/frame'

interface FramePriceDisplayProps {
  frame: Pick<CatalogFrame, 'price' | 'offer_price'>
  className?: string
  size?: 'sm' | 'md'
}

export function FramePriceDisplay({ frame, className = '', size = 'md' }: FramePriceDisplayProps) {
  const hasOffer = frameHasOffer(frame)
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm'

  if (!hasOffer) {
    return (
      <span className={`font-semibold text-gray-900 ${textSize} ${className}`}>
        {formatCurrency(frame.price)}
      </span>
    )
  }

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className={`text-gray-400 line-through ${textSize}`}>{formatCurrency(frame.price)}</span>
      <span className={`font-semibold text-indigo-600 ${textSize}`}>
        {formatCurrency(frame.offer_price!)}
      </span>
    </span>
  )
}
