'use client'

import { MapPin, ShieldCheck } from 'lucide-react'
import type { DeliveryAddress } from '@shared/types/delivery-address'
import type { CatalogFrame } from '@shared/types/frame'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { formatDeliveryAddress } from '@shared/utils/address'
import { formatCurrency } from '@shared/utils/currency'
import { getFrameEffectivePrice } from '@shared/utils/frame'
import { ButtonSpinner } from '@/components/ButtonSpinner'
import { FramePriceDisplay } from '@/components/frame-builder/FramePriceDisplay'

interface StepPaymentProps {
  frame: CatalogFrame
  address: DeliveryAddress | null
  onBack: () => void
  onPay: () => void
  paying?: boolean
  payLabel?: string
}

export function StepPayment({
  frame,
  address,
  onBack,
  onPay,
  paying,
  payLabel,
}: StepPaymentProps) {
  const amount = getFrameEffectivePrice(frame)

  return (
    <div className="flex w-full flex-col gap-4 px-3 lg:px-4 lg:h-full lg:min-h-0 lg:flex-1 lg:gap-5">
      <div className="flex-1 min-h-0 overflow-y-auto space-y-4">
        {/* Order summary */}
        <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <p className="px-5 pt-4 pb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-400">
            {BUILDER_COPY.payment.summary}
          </p>

          <div className="flex items-center gap-3 px-5 pb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={frame.image}
              alt={frame.name}
              className="h-14 w-14 shrink-0 rounded-xl border border-gray-100 bg-gray-50 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">{frame.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">Custom framed print · A4</p>
            </div>
            <FramePriceDisplay frame={frame} />
          </div>

          <div className="flex items-center justify-between px-5 py-3.5 border-t border-gray-100 bg-gray-50/60">
            <span className="text-sm font-semibold text-gray-900">Total</span>
            <span className="text-base font-bold text-gray-900">{formatCurrency(amount)}</span>
          </div>
        </div>

        {/* Delivery address */}
        {address ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-1.5 mb-3">
              <MapPin className="h-3.5 w-3.5 text-gray-400" strokeWidth={2} />
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-400">
                {BUILDER_COPY.payment.deliverTo}
              </p>
            </div>
            <p className="text-sm font-semibold text-gray-900">{address.recipient_name}</p>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">{formatDeliveryAddress(address)}</p>
          </div>
        ) : null}

        {/* Secure payment note */}
        <div className="flex items-start gap-2.5 px-1">
          <ShieldCheck className="h-4 w-4 shrink-0 text-gray-400 mt-0.5" strokeWidth={2} />
          <p className="text-xs text-gray-500 leading-relaxed">{BUILDER_COPY.payment.secureNote}</p>
        </div>
      </div>

      <div className="flex gap-4 shrink-0">
        <button type="button" onClick={onBack} disabled={paying} className="btn-secondary flex-1 shadow-sm">
          {BUILDER_COPY.buttons.back}
        </button>
        <button
          type="button"
          onClick={onPay}
          disabled={paying || !address}
          className="btn-primary flex-[2] shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {paying ? (
            <span className="inline-flex items-center justify-center gap-2">
              <ButtonSpinner />
              {payLabel ?? BUILDER_COPY.payment.preparingOrder}
            </span>
          ) : (
            BUILDER_COPY.payment.payWithRazorpay
          )}
        </button>
      </div>
    </div>
  )
}
