/** A4 portrait (210 × 297 mm) */
export const A4_ASPECT_RATIO = 210 / 297

export type FrameOrientation = 'portrait' | 'landscape'

export const FRAME_DISPLAY_WIDTH = 280
export const FRAME_DISPLAY_HEIGHT = Math.round(FRAME_DISPLAY_WIDTH / A4_ASPECT_RATIO)

/** Black outer frame border width (px) */
export const PREMIUM_FRAME_BORDER = 10
export const PREMIUM_FRAME_COLOR = '#111827'

/** White mat padding inside the frame border */
export const FRAME_MAT_INSET = 22

export const FRAME_EXPORT_SCALE = 3

export function getFrameDisplayDimensions(orientation: FrameOrientation = 'portrait') {
  if (orientation === 'portrait') {
    return { width: FRAME_DISPLAY_WIDTH, height: FRAME_DISPLAY_HEIGHT }
  }
  return { width: FRAME_DISPLAY_HEIGHT, height: FRAME_DISPLAY_WIDTH }
}

export function getFrameViewportSize(
  borderWidth = PREMIUM_FRAME_BORDER,
  orientation: FrameOrientation = 'portrait'
) {
  const { width, height } = getFrameDisplayDimensions(orientation)
  return {
    width: width - borderWidth * 2 - FRAME_MAT_INSET * 2,
    height: height - borderWidth * 2 - FRAME_MAT_INSET * 2,
  }
}

export interface ResponsiveFrameLayout {
  /** Ratio of the rendered frame size to its natural (full) size, 0 < scale <= 1 */
  scale: number
  frameWidth: number
  frameHeight: number
  borderWidth: number
  matInset: number
  viewportWidth: number
  viewportHeight: number
}

/** Never shrink the frame below this fraction of its natural size, so it stays usable. */
const MIN_RESPONSIVE_SCALE = 0.45

/**
 * Computes a frame layout that fits within the given available width/height,
 * scaling the border and mat proportionally so the frame always looks
 * correctly proportioned instead of just clamping the outer box (which would
 * either overflow the viewport or clip content).
 *
 * Pass the space actually available to the frame (e.g. a measured container
 * width on web, or `useWindowDimensions()` minus chrome on mobile). Omit a
 * dimension to leave it unconstrained.
 */
export function getResponsiveFrameLayout(
  orientation: FrameOrientation = 'portrait',
  maxWidth?: number,
  maxHeight?: number
): ResponsiveFrameLayout {
  const natural = getFrameDisplayDimensions(orientation)

  let scale = 1
  if (maxWidth && maxWidth > 0) scale = Math.min(scale, maxWidth / natural.width)
  if (maxHeight && maxHeight > 0) scale = Math.min(scale, maxHeight / natural.height)
  scale = Math.max(MIN_RESPONSIVE_SCALE, Math.min(1, scale))

  const frameWidth = Math.round(natural.width * scale)
  const frameHeight = Math.round(natural.height * scale)
  const borderWidth = Math.max(4, Math.round(PREMIUM_FRAME_BORDER * scale))
  const matInset = Math.max(8, Math.round(FRAME_MAT_INSET * scale))

  return {
    scale,
    frameWidth,
    frameHeight,
    borderWidth,
    matInset,
    viewportWidth: Math.max(20, frameWidth - borderWidth * 2 - matInset * 2),
    viewportHeight: Math.max(20, frameHeight - borderWidth * 2 - matInset * 2),
  }
}
