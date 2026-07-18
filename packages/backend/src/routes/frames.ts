import { Context } from 'hono'
import type { AppContext } from '../types/env'
import { buildPaginationMeta, getPagination } from '../lib/pagination'
import {
  frameHasOffer,
  getFrameEffectivePrice,
  parseFrameRow,
} from '../lib/frames'

interface CreateFrameBody {
  name: string
  image: string
  preview_image: string
  price: number
  offer_price?: number | null
  is_active?: boolean
}

interface UpdateFrameBody {
  name?: string
  image?: string
  preview_image?: string
  price?: number
  offer_price?: number | null
  is_active?: boolean
}

function validateFramePricing(price: number, offerPrice?: number | null): string | null {
  if (!Number.isFinite(price) || price <= 0) {
    return 'Price must be greater than zero'
  }
  if (offerPrice != null && offerPrice !== 0) {
    if (!Number.isFinite(offerPrice) || offerPrice <= 0) {
      return 'Offer price must be greater than zero'
    }
    if (offerPrice >= price) {
      return 'Offer price must be less than the regular price'
    }
  }
  return null
}

/** Public catalog — active frames only */
export async function getActiveFrames(c: Context<AppContext>) {
  try {
    const result = await c.env.DB.prepare(
      'SELECT * FROM frames WHERE is_active = 1 ORDER BY created_at ASC'
    ).all()

    const frames = (result.results || []).map(parseFrameRow)
    return c.json(frames)
  } catch (error) {
    console.error('Get frames error:', error)
    return c.json({ error: 'Failed to fetch frames' }, 500)
  }
}

/** Admin — paginated frame list */
export async function getFramesPaginated(c: Context<AppContext>) {
  try {
    const { page, limit, offset } = getPagination(c)

    const countRow = await c.env.DB.prepare('SELECT COUNT(*) as total FROM frames')
      .first<{ total: number }>()
    const total = countRow?.total ?? 0

    const result = await c.env.DB.prepare(
      'SELECT * FROM frames ORDER BY created_at DESC LIMIT ? OFFSET ?'
    )
      .bind(limit, offset)
      .all()

    const frames = (result.results || []).map(parseFrameRow)
    return c.json({ data: frames, pagination: buildPaginationMeta(page, limit, total) })
  } catch (error) {
    console.error('Get admin frames error:', error)
    return c.json({ error: 'Failed to fetch frames' }, 500)
  }
}

/** Admin — create frame */
export async function createFrame(c: Context<AppContext>) {
  try {
    const body = await c.req.json<CreateFrameBody>()

    if (!body.name?.trim() || !body.image?.trim() || !body.preview_image?.trim()) {
      return c.json({ error: 'Name, image, and preview image are required' }, 400)
    }

    const pricingError = validateFramePricing(body.price, body.offer_price)
    if (pricingError) {
      return c.json({ error: pricingError }, 400)
    }

    const id = crypto.randomUUID()
    const isActive = body.is_active === false ? 0 : 1
    const offerPrice =
      body.offer_price != null && body.offer_price > 0 ? body.offer_price : null

    await c.env.DB.prepare(
      `INSERT INTO frames (id, name, image, preview_image, price, offer_price, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        body.name.trim(),
        body.image.trim(),
        body.preview_image.trim(),
        Math.round(body.price),
        offerPrice,
        isActive
      )
      .run()

    const frame = await c.env.DB.prepare('SELECT * FROM frames WHERE id = ?').bind(id).first()
    return c.json(parseFrameRow(frame!), 201)
  } catch (error) {
    console.error('Create frame error:', error)
    return c.json({ error: 'Failed to create frame' }, 500)
  }
}

/** Admin — update frame */
export async function updateFrame(c: Context<AppContext>) {
  try {
    const frameId = c.req.param('id')
    const body = await c.req.json<UpdateFrameBody>()

    const existing = await c.env.DB.prepare('SELECT * FROM frames WHERE id = ?')
      .bind(frameId)
      .first<Record<string, unknown>>()

    if (!existing) {
      return c.json({ error: 'Frame not found' }, 404)
    }

    const nextPrice = body.price ?? (existing.price as number)
    const nextOffer =
      body.offer_price !== undefined
        ? body.offer_price != null && body.offer_price > 0
          ? body.offer_price
          : null
        : ((existing.offer_price as number | null) ?? null)

    const pricingError = validateFramePricing(nextPrice, nextOffer)
    if (pricingError) {
      return c.json({ error: pricingError }, 400)
    }

    const name = body.name?.trim() ?? (existing.name as string)
    const image = body.image?.trim() ?? (existing.image as string)
    const previewImage =
      body.preview_image !== undefined
        ? body.preview_image.trim()
        : ((existing.preview_image as string | null) ?? '')
    const isActive =
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : (existing.is_active as number)

    if (!name || !image || !previewImage) {
      return c.json({ error: 'Name, image, and preview image are required' }, 400)
    }

    await c.env.DB.prepare(
      `UPDATE frames
       SET name = ?, image = ?, preview_image = ?, price = ?, offer_price = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    )
      .bind(name, image, previewImage, Math.round(nextPrice), nextOffer, isActive, frameId)
      .run()

    const frame = await c.env.DB.prepare('SELECT * FROM frames WHERE id = ?').bind(frameId).first()
    return c.json(parseFrameRow(frame!))
  } catch (error) {
    console.error('Update frame error:', error)
    return c.json({ error: 'Failed to update frame' }, 500)
  }
}

/** Admin — delete frame (blocked if used by orders) */
export async function deleteFrame(c: Context<AppContext>) {
  try {
    const frameId = c.req.param('id')

    const orderCount = await c.env.DB.prepare(
      'SELECT COUNT(*) as total FROM orders WHERE frame_id = ?'
    )
      .bind(frameId)
      .first<{ total: number }>()

    if ((orderCount?.total ?? 0) > 0) {
      return c.json({ error: 'Cannot delete a frame that has orders — deactivate it instead' }, 400)
    }

    const result = await c.env.DB.prepare('DELETE FROM frames WHERE id = ?').bind(frameId).run()
    if (!result.meta.changes) {
      return c.json({ error: 'Frame not found' }, 404)
    }

    return c.json({ status: 'deleted' })
  } catch (error) {
    console.error('Delete frame error:', error)
    return c.json({ error: 'Failed to delete frame' }, 500)
  }
}

export { getFrameEffectivePrice, frameHasOffer }
