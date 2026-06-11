import { Context } from 'hono'
import type { FrameType, OrderStatus } from 'shared'
import type { Env } from './upload'

interface CreateOrderBody {
  userId: string
  imageUrl: string
  frameType: FrameType
  cropData: {
    x: number
    y: number
    width: number
    height: number
    rotation?: number
    scale?: number
  }
  amount: number
}

/** Create a new frame order */
export async function createOrder(c: Context<{ Bindings: Env }>) {
  try {
    const body = await c.req.json<CreateOrderBody>()

    if (!body.userId || !body.imageUrl || !body.frameType || !body.cropData || !body.amount) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    const orderId = crypto.randomUUID()
    const cropDataJson = JSON.stringify(body.cropData)

    await c.env.DB.prepare(
      `INSERT INTO orders (id, user_id, image_url, frame_type, crop_data, amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`
    )
      .bind(orderId, body.userId, body.imageUrl, body.frameType, cropDataJson, body.amount)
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

/** Get all orders for a specific user */
export async function getUserOrders(c: Context<{ Bindings: Env }>) {
  try {
    const userId = c.req.param('id')

    if (!userId) {
      return c.json({ error: 'User ID required' }, 400)
    }

    const result = await c.env.DB.prepare(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC'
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
    image_url: row.image_url as string,
    frame_type: row.frame_type as FrameType,
    crop_data: JSON.parse(row.crop_data as string),
    status: row.status as OrderStatus,
    razorpay_payment_id: row.razorpay_payment_id as string | undefined,
    razorpay_order_id: row.razorpay_order_id as string | undefined,
    amount: row.amount as number,
    created_at: row.created_at as string,
  }
}
