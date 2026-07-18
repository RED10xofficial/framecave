import {
  FRAME_MAT_INSET,
  FRAME_EXPORT_SCALE,
  PREMIUM_FRAME_BORDER,
  PREMIUM_FRAME_COLOR,
  getFrameDisplayDimensions,
  getFrameViewportSize,
} from '@shared/constants/frameLayout'
import type { FrameAdjustData } from '@shared/types/order'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (src.startsWith('http://') || src.startsWith('https://')) {
      img.crossOrigin = 'anonymous'
    }
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image for frame export'))
    img.src = src
  })
}

function drawAdjustedPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  adjustData: FrameAdjustData,
  photoX: number,
  photoY: number,
  photoW: number,
  photoH: number
) {
  const scale = adjustData.scale
  const offsetX = adjustData.offsetX * FRAME_EXPORT_SCALE
  const offsetY = adjustData.offsetY * FRAME_EXPORT_SCALE

  ctx.save()
  ctx.beginPath()
  ctx.rect(photoX, photoY, photoW, photoH)
  ctx.clip()

  const imgAspect = img.width / img.height
  const viewAspect = photoW / photoH
  let drawW: number
  let drawH: number
  if (imgAspect > viewAspect) {
    drawW = photoW
    drawH = photoW / imgAspect
  } else {
    drawH = photoH
    drawW = photoH * imgAspect
  }

  drawW *= scale
  drawH *= scale

  const cx = photoX + photoW / 2 + offsetX
  const cy = photoY + photoH / 2 + offsetY

  ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH)
  ctx.restore()
}

/** Render the composed frame (mat + adjusted photo + optional PNG overlay) to a JPEG blob. */
export async function renderFrameToBlob(
  imageUrl: string,
  adjustData: FrameAdjustData,
  previewImageUrl?: string | null,
  quality = 0.92
): Promise<Blob> {
  const img = await loadImage(imageUrl)
  const orientation = adjustData.orientation ?? 'portrait'
  const frameSize = getFrameDisplayDimensions(orientation)
  const viewport = getFrameViewportSize(PREMIUM_FRAME_BORDER, orientation)
  const usesPreviewOverlay = Boolean(previewImageUrl?.trim())

  const width = frameSize.width * FRAME_EXPORT_SCALE
  const height = frameSize.height * FRAME_EXPORT_SCALE
  const border = PREMIUM_FRAME_BORDER * FRAME_EXPORT_SCALE
  const mat = FRAME_MAT_INSET * FRAME_EXPORT_SCALE

  const photoX = border + mat
  const photoY = border + mat
  const photoW = viewport.width * FRAME_EXPORT_SCALE
  const photoH = viewport.height * FRAME_EXPORT_SCALE

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')

  if (usesPreviewOverlay) {
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, width, height)
    drawAdjustedPhoto(ctx, img, adjustData, photoX, photoY, photoW, photoH)

    const overlay = await loadImage(previewImageUrl!)
    ctx.drawImage(overlay, 0, 0, width, height)
  } else {
    ctx.fillStyle = PREMIUM_FRAME_COLOR
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(border, border, width - border * 2, height - border * 2)

    drawAdjustedPhoto(ctx, img, adjustData, photoX, photoY, photoW, photoH)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Failed to export frame image'))
      },
      'image/jpeg',
      quality
    )
  })
}
