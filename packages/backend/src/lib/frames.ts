import type { CatalogFrame } from 'shared/types/frame'

export function parseFrameRow(row: Record<string, unknown>): CatalogFrame {
  return {
    id: row.id as string,
    name: row.name as string,
    image: row.image as string,
    preview_image: (row.preview_image as string | null) ?? null,
    price: row.price as number,
    offer_price: (row.offer_price as number | null) ?? null,
    is_active: Boolean(row.is_active ?? 1),
    created_at: row.created_at as string | undefined,
    updated_at: row.updated_at as string | undefined,
  }
}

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
