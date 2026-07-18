/** @deprecated Legacy single-frame slug — catalog frames use UUID ids */
export type FrameType = 'premium'

export interface CatalogFrame {
  id: string
  name: string
  image: string
  /** Transparent PNG overlay shown in the frame builder preview */
  preview_image?: string | null
  price: number
  offer_price: number | null
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface CreateCatalogFrameInput {
  name: string
  image: string
  preview_image: string
  price: number
  offer_price?: number | null
  is_active?: boolean
}

export interface UpdateCatalogFrameInput {
  name?: string
  image?: string
  preview_image?: string
  price?: number
  offer_price?: number | null
  is_active?: boolean
}

/** @deprecated Use CatalogFrame from API */
export interface Frame {
  type: FrameType
  name: string
  description: string
  price: number
}
