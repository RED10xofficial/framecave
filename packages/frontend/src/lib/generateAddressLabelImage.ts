import { getAddressLabelDownloadName } from '@shared/utils/order'

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load frame image'))
    img.src = url
  })
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 8
): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth) {
      current = next
      continue
    }
    if (current) lines.push(current)
    current = word
    if (lines.length >= maxLines) break
  }

  if (current && lines.length < maxLines) {
    lines.push(current)
  }

  return lines
}

export async function generateAndDownloadAddressLabel(options: {
  addressLine: string
  phone?: string
  frameImageUrl: string
  orderId: string
}): Promise<void> {
  const canvas = document.createElement('canvas')
  const width = 1400
  const height = 900
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  const padding = 72
  const gutter = 48
  const leftWidth = Math.floor(width * 0.52) - padding - gutter / 2
  const rightX = padding + leftWidth + gutter
  const rightWidth = width - rightX - padding

  const fontSize = 38
  const lineHeight = 52
  const toAddressGap = 24
  const addressFont = `400 ${fontSize}px system-ui, -apple-system, Segoe UI, sans-serif`

  ctx.fillStyle = '#111827'
  ctx.font = addressFont

  let y = padding + fontSize
  ctx.fillText('To,', padding, y)

  y += toAddressGap + fontSize
  const lines = wrapTextLines(ctx, options.addressLine, leftWidth)
  for (const line of lines) {
    ctx.fillText(line, padding, y)
    y += lineHeight
  }

  if (options.phone?.trim()) {
    y += 12
    ctx.fillText(`Ph: ${options.phone.trim()}`, padding, y)
  }

  const frameImage = await loadImage(options.frameImageUrl)
  const frameAspect = frameImage.width / frameImage.height
  let drawWidth = rightWidth
  let drawHeight = drawWidth / frameAspect
  const maxHeight = height - padding * 2
  if (drawHeight > maxHeight) {
    drawHeight = maxHeight
    drawWidth = drawHeight * frameAspect
  }
  const drawX = rightX + (rightWidth - drawWidth) / 2
  const drawY = padding + (maxHeight - drawHeight) / 2

  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 2
  ctx.strokeRect(drawX - 4, drawY - 4, drawWidth + 8, drawHeight + 8)
  ctx.drawImage(frameImage, drawX, drawY, drawWidth, drawHeight)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result)
      else reject(new Error('Failed to export label image'))
    }, 'image/png')
  })

  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = getAddressLabelDownloadName(options.orderId)
  anchor.click()
  URL.revokeObjectURL(objectUrl)
}
