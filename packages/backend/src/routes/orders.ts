import { Context } from 'hono'
import type { OrderStatus } from 'shared'
import { buildPaginationMeta, getPagination } from '../lib/pagination'
import { getFrameEffectivePrice } from '../lib/frames'
import type { AppContext } from '../types/env'

interface CreateOrderBody {
  imageUrl: string
  uploadedImageUrl?: string
  frameId: string
  cropData: {
    x: number
    y: number
    width: number
    height: number
    rotation?: number
    scale?: number
    offsetX?: number
    offsetY?: number
    orientation?: string
  }
  deliveryAddressId?: string
}

/** Create a new frame order */
export async function createOrder(c: Context<AppContext>) {
  try {
    const body = await c.req.json<CreateOrderBody>()
    const userId = c.get('userId')

    if (!body.imageUrl || body.cropData == null) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    if (!body.deliveryAddressId) {
      return c.json({ error: 'Delivery address required' }, 400)
    }

    if (!body.frameId) {
      return c.json({ error: 'Frame selection required' }, 400)
    }

    const address = await c.env.DB.prepare(
      'SELECT id FROM delivery_addresses WHERE id = ? AND user_id = ?'
    )
      .bind(body.deliveryAddressId, userId)
      .first()

    if (!address) {
      return c.json({ error: 'Invalid delivery address' }, 400)
    }

    const frame = await c.env.DB.prepare(
      'SELECT id, name, price, offer_price, is_active FROM frames WHERE id = ?'
    )
      .bind(body.frameId)
      .first<{
        id: string
        name: string
        price: number
        offer_price: number | null
        is_active: number
      }>()

    if (!frame || !frame.is_active) {
      return c.json({ error: 'Invalid or inactive frame' }, 400)
    }

    const amount = getFrameEffectivePrice({
      price: frame.price,
      offer_price: frame.offer_price,
    })
    const orderId = crypto.randomUUID()
    const cropDataJson = JSON.stringify(body.cropData)

    await c.env.DB.prepare(
      `INSERT INTO orders (id, user_id, delivery_address_id, image_url, uploaded_image_url, frame_id, frame_type, crop_data, amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed_not_paid')`
    )
      .bind(
        orderId,
        userId,
        body.deliveryAddressId ?? null,
        body.imageUrl,
        body.uploadedImageUrl ?? null,
        frame.id,
        frame.id,
        cropDataJson,
        amount
      )
      .run()

    const order = await c.env.DB.prepare('SELECT * FROM orders WHERE id = ?')
      .bind(orderId)
      .first()

    return c.json(parseOrderRow(order), 201)
  } catch (error) {
    console.error('Create order error:', error)
    return c.json({ error: 'Failed to create order' }, 500)
  }
}

/** Get orders for a specific user (paginated when ?page= is set) */
export async function getUserOrders(c: Context<AppContext>) {
  try {
    const userId = c.req.param('id')

    if (!userId) {
      return c.json({ error: 'User ID required' }, 400)
    }

    if (c.req.query('page') !== undefined) {
      const { page, limit, offset } = getPagination(c)

      const countRow = await c.env.DB.prepare(
        'SELECT COUNT(*) as total FROM orders WHERE user_id = ?'
      )
        .bind(userId)
        .first<{ total: number }>()

      const total = countRow?.total ?? 0

      const result = await c.env.DB.prepare(
        `SELECT o.*, f.name AS frame_name, dp.name AS delivery_partner_name, dp.tracking_url AS delivery_partner_tracking_url
         FROM orders o
         LEFT JOIN frames f ON f.id = o.frame_id
         LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id
         WHERE o.user_id = ?
         ORDER BY o.created_at DESC
         LIMIT ? OFFSET ?`
      )
        .bind(userId, limit, offset)
        .all()

      const orders = (result.results || []).map(parseOrderRow)
      return c.json({ data: orders, pagination: buildPaginationMeta(page, limit, total) })
    }

    const result = await c.env.DB.prepare(
      `SELECT o.*, f.name AS frame_name, dp.name AS delivery_partner_name, dp.tracking_url AS delivery_partner_tracking_url
       FROM orders o
       LEFT JOIN frames f ON f.id = o.frame_id
       LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`
    )
      .bind(userId)
      .all()

    const orders = (result.results || []).map(parseOrderRow)
    return c.json(orders)
  } catch (error) {
    console.error('Get user orders error:', error)
    return c.json({ error: 'Failed to fetch orders' }, 500)
  }
}

function parseOrderRow(row: Record<string, unknown> | null) {
  if (!row) return null

  return {
    id: row.id as string,
    user_id: row.user_id as string,
    delivery_address_id: row.delivery_address_id as string | undefined,
    image_url: row.image_url as string,
    uploaded_image_url: row.uploaded_image_url as string | undefined,
    frame_id: row.frame_id as string | undefined,
    frame_type: row.frame_type as string,
    frame_name: row.frame_name as string | undefined,
    crop_data: JSON.parse(row.crop_data as string),
    status: row.status as OrderStatus,
    delivery_partner_id: row.delivery_partner_id as string | undefined,
    delivery_partner_name: row.delivery_partner_name as string | undefined,
    delivery_partner_tracking_url: (row.delivery_partner_tracking_url as string | null) ?? null,
    shipment_number: row.shipment_number as string | undefined,
    razorpay_payment_id: row.razorpay_payment_id as string | undefined,
    razorpay_order_id: row.razorpay_order_id as string | undefined,
    amount: row.amount as number,
    created_at: row.created_at as string,
  }
}
