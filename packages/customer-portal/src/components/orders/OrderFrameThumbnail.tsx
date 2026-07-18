import { ImageIcon } from 'lucide-react'
import { getFrameDownloadName } from '@shared/utils/order'

interface OrderFrameThumbnailProps {
  imageUrl?: string | null
  orderId?: string
  className?: string
  showDownload?: boolean
}

export function OrderFrameThumbnail({
  imageUrl,
  orderId,
  className = '',
  showDownload = false,
}: OrderFrameThumbnailProps) {
  const downloadName = orderId ? getFrameDownloadName(orderId) : 'frame.jpg'

  return (
    <div className={`relative overflow-hidden bg-gray-100 border border-gray-200 shrink-0 ${className}`}>
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt="Ordered frame"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {showDownload && (
            <a
              href={imageUrl}
              download={downloadName}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-1 right-1 z-10 text-[10px] font-medium bg-white/95 px-2 py-0.5 rounded-full border border-gray-200 shadow-sm hover:bg-white"
            >
              Download
            </a>
          )}
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
          <ImageIcon className="h-8 w-8 text-gray-400" strokeWidth={1.5} />
        </div>
      )}
    </div>
  )
}
