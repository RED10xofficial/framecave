import { FrameType } from '@shared'
import { FRAME_PRICING } from '@shared/constants/frames'
import { formatCurrency } from '@shared'

interface FramePreviewProps {
  frameType: FrameType
  imageUrl?: string
  cropData?: { x: number; y: number; width: number; height: number }
}

export function FramePreview({ frameType, imageUrl, cropData }: FramePreviewProps) {
  const frameStyles: Record<FrameType, string> = {
    wooden: 'border-8 border-amber-800 bg-amber-50',
    metal: 'border-4 border-gray-400 bg-gray-100',
    canvas: 'border-2 border-white shadow-xl bg-white',
    custom: 'border-8 border-gradient-to-r from-indigo-500 to-purple-500 bg-gray-50',
  }

  return (
    <div className="card max-w-md mx-auto">
      <h3 className="text-lg font-semibold capitalize mb-4">{frameType} Frame</h3>
      <div
        className={`relative aspect-square overflow-hidden rounded ${frameStyles[frameType]}`}
        style={
          cropData
            ? {
                backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: `${cropData.x}px ${cropData.y}px`,
              }
            : undefined
        }
      >
        {imageUrl && !cropData && (
          <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
        )}
        {!imageUrl && (
          <div className="flex items-center justify-center h-full text-gray-400">
            Upload a photo to preview
          </div>
        )}
      </div>
      <p className="mt-4 text-center font-medium">{formatCurrency(FRAME_PRICING[frameType])}</p>
    </div>
  )
}
