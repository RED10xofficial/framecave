import { Context } from 'hono'
import type { OrderStatus } from 'shared'
import type { Env } from './upload'

/** Get all orders (admin) */
export async function getAllOrders(c: Context<{ Bindings: Env }>) {
  try {
    const result = await c.env.DB.prepare(
      'SELECT * FROM orders ORDER BY created_at DESC'
    ).all()

    const orders = (result.results || []).map((row) => ({
      id: row.id as string,
      user_id: row.user_id as string,
      image_url: row.image_url as string,
      frame_type: row.frame_type as string,
      crop_data: JSON.parse(row.crop_data as string),
      status: row.status as OrderStatus,
      razorpay_payment_id: row.razorpay_payment_id as string | undefined,
      razorpay_order_id: row.razorpay_order_id as string | undefined,
      amount: row.amount as number,
      created_at: row.created_at as string,
    }))

    return c.json(orders)
  } catch (error) {
    console.error('Get all orders error:', error)
    return c.json({ error: 'Failed to fetch orders' }, 500)
  }
}

/** Update order status (admin) */
export async function updateOrderStatus(c: Context<{ Bindings: Env }>) {
  try {
    const orderId = c.req.param('id')
    const { status } = await c.req.json<{ status: OrderStatus }>()

    const validStatuses: OrderStatus[] = [
      'pending',
      'confirmed',
      'shipped',
      'delivered',
      'cancelled',
    ]

    if (!status || !validStatuses.includes(status)) {
      return c.json({ error: 'Invalid status' }, 400)
    }

    const result = await c.env.DB.prepare(
      'UPDATE orders SET status = ? WHERE id = ?'
    )
      .bind(status, orderId)
      .run()

    if (result.meta.changes === 0) {
      return c.json({ error: 'Order not found' }, 404)
    }

    const order = await c.env.DB.prepare('SELECT * FROM orders WHERE id = ?')
      .bind(orderId)
      .first()

    return c.json({
      id: order?.id,
      status: order?.status,
      message: 'Order status updated',
    })
  } catch (error) {
    console.error('Update order status error:', error)
    return c.json({ error: 'Failed to update order status' }, 500)
  }
}
