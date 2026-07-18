import type { CatalogFrame } from '../types/frame'

export function getFrameEffectivePrice(frame: Pick<CatalogFrame, 'price' | 'offer_price'>): number {
  if (
    frame.offer_price != null &&
    frame.offer_price > 0 &&
    frame.offer_price < frame.price
  ) {
    return frame.offer_price
  }
  return frame.price
}

export function frameHasOffer(frame: Pick<CatalogFrame, 'price' | 'offer_price'>): boolean {
  return (
    frame.offer_price != null &&
    frame.offer_price > 0 &&
    frame.offer_price < frame.price
  )
}

export function frameHasPreviewOverlay(
  frame: Pick<CatalogFrame, 'preview_image'>
): frame is CatalogFrame & { preview_image: string } {
  return Boolean(frame.preview_image?.trim())
}
