'use client'

import { BUILDER_COPY } from '@shared/constants/builderCopy'

const FRAME_SHADOW =
  '0 1px 2px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.1), 0 16px 40px rgba(0,0,0,0.14), 0 32px 64px rgba(0,0,0,0.08)'

interface PaymentSuccessCelebrationProps {
  frameImageUrl: string
  onCreateAnother: () => void
  onViewOrders: () => void
}

export function PaymentSuccessCelebration({
  frameImageUrl,
  onCreateAnother,
  onViewOrders,
}: PaymentSuccessCelebrationProps) {
  return (
    <div className="flex flex-col items-center px-4 lg:px-10 py-12 lg:py-16 max-w-md mx-auto w-full text-center">
      <div className="rounded-sm overflow-hidden" style={{ boxShadow: FRAME_SHADOW }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={frameImageUrl}
          alt="Your framed gift"
          className="block max-h-[min(52vh,420px)] w-auto max-w-full object-contain bg-white"
        />
      </div>

      <h2 className="mt-8 text-xl lg:text-2xl font-bold text-gray-900">{BUILDER_COPY.success.title}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed max-w-sm">{BUILDER_COPY.success.body}</p>

      <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <button type="button" onClick={onCreateAnother} className="btn-primary flex-1 sm:flex-none sm:min-w-[180px]">
          {BUILDER_COPY.success.again}
        </button>
        <button type="button" onClick={onViewOrders} className="btn-secondary flex-1 sm:flex-none sm:min-w-[180px]">
          {BUILDER_COPY.success.viewOrders}
        </button>
      </div>
    </div>
  )
}
