'use client'

import { useState } from 'react'
import { Copy, ExternalLink } from 'lucide-react'
import type { Order } from '@shared/types/order'
import { buildDeliveryTrackingUrl } from '@shared/utils/delivery'

interface OrderShipmentInfoProps {
  order: Pick<
    Order,
    'delivery_partner_name' | 'delivery_partner_tracking_url' | 'shipment_number' | 'status'
  >
  className?: string
}

export function OrderShipmentInfo({ order, className = '' }: OrderShipmentInfoProps) {
  const [copied, setCopied] = useState(false)

  const hasPartner = Boolean(order.delivery_partner_name)
  const hasTracking = Boolean(order.shipment_number)
  const trackingUrl = buildDeliveryTrackingUrl(
    order.delivery_partner_tracking_url,
    order.shipment_number
  )

  if (!hasPartner && !hasTracking) return null

  const handleCopyTracking = async () => {
    if (!order.shipment_number) return
    try {
      await navigator.clipboard.writeText(order.shipment_number)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleOpenTracking = () => {
    if (!trackingUrl) return
    window.open(trackingUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className={`rounded-xl border border-violet-100 bg-violet-50/70 px-3 py-2.5 text-sm ${className}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-violet-700">Shipment</p>
      {hasPartner ? (
        <p className="mt-1 text-gray-800">
          <span className="text-gray-500">Partner:</span> {order.delivery_partner_name}
        </p>
      ) : null}
      {hasTracking ? (
        <p className="mt-0.5 text-gray-800 font-mono text-[13px]">
          <span className="text-gray-500 font-sans">Tracking:</span> {order.shipment_number}
        </p>
      ) : null}
      {hasTracking ? (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyTracking}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-2.5 py-1.5 text-xs font-medium text-violet-800 transition-colors hover:bg-violet-50"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden />
            {copied ? 'Copied' : 'Copy tracking ID'}
          </button>
          {trackingUrl ? (
            <button
              type="button"
              onClick={handleOpenTracking}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-2.5 py-1.5 text-xs font-medium text-violet-800 transition-colors hover:bg-violet-50"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              Track shipment
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
