import { useRef, useEffect, useCallback } from 'react'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'

interface ImageCropperProps {
  imageUrl: string
  onCrop: (data: { x: number; y: number; width: number; height: number }) => void
}

export function ImageCropper({ imageUrl, onCrop }: ImageCropperProps) {
  const imageRef = useRef<HTMLImageElement>(null)
  const cropperRef = useRef<Cropper | null>(null)

  const handleCrop = useCallback(() => {
    if (!cropperRef.current) return
    const data = cropperRef.current.getData()
    onCrop({
      x: Math.round(data.x),
      y: Math.round(data.y),
      width: Math.round(data.width),
      height: Math.round(data.height),
    })
  }, [onCrop])

  useEffect(() => {
    if (!imageRef.current) return

    cropperRef.current = new Cropper(imageRef.current, {
      aspectRatio: 1,
      viewMode: 1,
      crop: handleCrop,
    })

    return () => {
      cropperRef.current?.destroy()
    }
  }, [imageUrl, handleCrop])

  return (
    <div className="max-w-lg mx-auto">
      <img ref={imageRef} src={imageUrl} alt="Crop" className="max-w-full" />
    </div>
  )
}
