import { FRAME_NAME, FRAME_PRICE } from '@shared/constants/frames'
import { FRAME_MAT_INSET } from '@shared/constants/frameLayout'
import { formatCurrency } from '@shared/utils/currency'
import type { AdjustData } from '@/components/InteractiveFrame'

interface FramePreviewProps {
  imageUrl?: string
  adjustData?: AdjustData
}

const PREMIUM_FRAME_BORDER = 10

export function FramePreview({ imageUrl, adjustData }: FramePreviewProps) {
  return (
    <div className="w-full flex flex-col items-center">
      <div
        className="interactive-frame relative w-full max-w-[280px] mx-auto bg-white shadow-lg border-solid box-border border-gray-900"
        style={{
          aspectRatio: '210 / 297',
          borderWidth: PREMIUM_FRAME_BORDER,
        }}
      >
        <div
          className="absolute overflow-hidden bg-white"
          style={{
            top: FRAME_MAT_INSET,
            left: FRAME_MAT_INSET,
            right: FRAME_MAT_INSET,
            bottom: FRAME_MAT_INSET,
          }}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Frame preview"
              className="absolute inset-0 w-full h-full object-cover"
              style={
                adjustData
                  ? {
                      transform: `translate(${adjustData.offsetX}px, ${adjustData.offsetY}px) scale(${adjustData.scale})`,
                      transformOrigin: 'center center',
                    }
                  : undefined
              }
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              Your photo will appear here
            </div>
          )}
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-gray-500">{FRAME_NAME} · A4</p>
      <p className="text-center font-semibold text-gray-900">{formatCurrency(FRAME_PRICE)}</p>
    </div>
  )
}
