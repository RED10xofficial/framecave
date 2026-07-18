import { FRAME_NAME, FRAME_PRICE } from '@shared'
import { formatCurrency } from '@shared'

interface FramePreviewProps {
  imageUrl?: string
  cropData?: { x: number; y: number; width: number; height: number }
}

export function FramePreview({ imageUrl, cropData }: FramePreviewProps) {
  return (
    <div className="card max-w-md mx-auto">
      <h3 className="text-lg font-semibold mb-4">{FRAME_NAME}</h3>
      <div className="relative aspect-[210/297] overflow-hidden rounded border-[10px] border-gray-900 bg-white">
        {imageUrl && !cropData && (
          <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
        )}
        {imageUrl && cropData && (
          <div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: `url(${imageUrl})`,
              backgroundPosition: `${cropData.x}px ${cropData.y}px`,
            }}
          />
        )}
        {!imageUrl && (
          <div className="flex items-center justify-center h-full text-gray-400">
            Upload a photo to preview
          </div>
        )}
      </div>
      <p className="mt-4 text-center font-medium">{formatCurrency(FRAME_PRICE)}</p>
    </div>
  )
}
