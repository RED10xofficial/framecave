import { Context } from 'hono'
import type { OrderStatus } from 'shared'
import type { AppContext } from '../types/env'
import { buildPaginationMeta, getPagination } from '../lib/pagination'

function mapOrderRow(row: Record<string, unknown>) {
  const hasAddress = Boolean(row.addr_recipient_name)
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    customer_name: (row.customer_name as string) || 'Unknown',
    customer_email: (row.customer_email as string) || '',
    delivery_address_id: row.delivery_address_id as string | undefined,
    delivery_address: hasAddress
      ? {
          recipient_name: row.addr_recipient_name as string,
          phone: row.addr_phone as string,
          address_line1: row.addr_address_line1 as string,
          address_line2: (row.addr_address_line2 as string) || undefined,
          city: row.addr_city as string,
          state: row.addr_state as string,
          pincode: row.addr_pincode as string,
          country: row.addr_country as string,
        }
      : undefined,
    image_url: row.image_url as string,
    uploaded_image_url: row.uploaded_image_url as string | undefined,
    frame_type: row.frame_type as string,
    frame_name: row.frame_name as string | undefined,
    status: row.status as OrderStatus,
    delivery_partner_id: row.delivery_partner_id as string | undefined,
    delivery_partner_name: row.delivery_partner_name as string | undefined,
    shipment_number: row.shipment_number as string | undefined,
    amount: row.amount as number,
    razorpay_payment_id: row.razorpay_payment_id as string | undefined,
    razorpay_order_id: row.razorpay_order_id as string | undefined,
    created_at: row.created_at as string,
  }
}

const ADMIN_ORDER_SELECT = `
  SELECT o.*,
         u.fullname as customer_name,
         u.email as customer_email,
         f.name as frame_name,
         dp.name as delivery_partner_name,
         da.recipient_name as addr_recipient_name,
         da.phone as addr_phone,
         da.address_line1 as addr_address_line1,
         da.address_line2 as addr_address_line2,
         da.city as addr_city,
         da.state as addr_state,
         da.pincode as addr_pincode,
         da.country as addr_country
  FROM orders o
  LEFT JOIN users u ON o.user_id = u.id
  LEFT JOIN frames f ON f.id = o.frame_id
  LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id
  LEFT JOIN delivery_addresses da ON da.id = o.delivery_address_id
`

/** Dashboard summary stats */
export async function getDashboardStats(c: Context<AppContext>) {
  try {
    const [customers, orders, revenue, pending, confirmed, recent] = await Promise.all([
      c.env.DB.prepare("SELECT COUNT(*) as count FROM users WHERE user_type = 'customer'").first(),
      c.env.DB.prepare('SELECT COUNT(*) as count FROM orders').first(),
      c.env.DB.prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM orders WHERE status IN ('confirmed', 'shipped', 'delivered')"
      ).first(),
      c.env.DB.prepare(
        "SELECT COUNT(*) as count FROM orders WHERE status IN ('pending', 'confirmed_not_paid')"
      ).first(),
      c.env.DB.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'confirmed'").first(),
      c.env.DB.prepare(
        "SELECT COUNT(*) as count FROM orders WHERE created_at >= datetime('now', '-7 days')"
      ).first(),
    ])

    return c.json({
      totalCustomers: (customers?.count as number) || 0,
      totalOrders: (orders?.count as number) || 0,
      totalRevenue: (revenue?.total as number) || 0,
      pendingOrders: (pending?.count as number) || 0,
      confirmedOrders: (confirmed?.count as number) || 0,
      recentOrders: (recent?.count as number) || 0,
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return c.json({ error: 'Failed to fetch dashboard stats' }, 500)
  }
}

/** Paginated orders list for admin */
export async function getOrdersPaginated(c: Context<AppContext>) {
  try {
    const { page, limit, offset } = getPagination(c)

    const countResult = await c.env.DB.prepare('SELECT COUNT(*) as count FROM orders').first()
    const total = (countResult?.count as number) || 0

    const result = await c.env.DB.prepare(
      `${ADMIN_ORDER_SELECT}
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`
    )
      .bind(limit, offset)
      .all()

    const data = (result.results || []).map((row) => mapOrderRow(row as Record<string, unknown>))

    return c.json({ data, pagination: buildPaginationMeta(page, limit, total) })
  } catch (error) {
    console.error('Get orders paginated error:', error)
    return c.json({ error: 'Failed to fetch orders' }, 500)
  }
}

/** Paginated payments list (derived from orders) */
export async function getPaymentsPaginated(c: Context<AppContext>) {
  try {
    const { page, limit, offset } = getPagination(c)

    const countResult = await c.env.DB.prepare('SELECT COUNT(*) as count FROM orders').first()
    const total = (countResult?.count as number) || 0

    const result = await c.env.DB.prepare(
      `SELECT o.*, u.fullname as customer_name, u.email as customer_email, f.name as frame_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       LEFT JOIN frames f ON f.id = o.frame_id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`
    )
      .bind(limit, offset)
      .all()

    const data = (result.results || []).map((row) => {
      const r = row as Record<string, unknown>
      const hasPayment = Boolean(r.razorpay_payment_id)
      const status = r.status as string

      let payment_status: 'paid' | 'pending' | 'failed' = 'pending'
      if (hasPayment || ['confirmed', 'shipped', 'delivered'].includes(status)) {
        payment_status = 'paid'
      } else if (status === 'cancelled') {
        payment_status = 'failed'
      }

      return {
        id: r.id as string,
        order_id: r.id as string,
        user_id: r.user_id as string,
        customer_name: (r.customer_name as string) || 'Unknown',
        customer_email: (r.customer_email as string) || '',
        amount: r.amount as number,
        razorpay_payment_id: r.razorpay_payment_id as string | undefined,
        razorpay_order_id: r.razorpay_order_id as string | undefined,
        payment_status,
        order_status: status,
        created_at: r.created_at as string,
      }
    })

    return c.json({ data, pagination: buildPaginationMeta(page, limit, total) })
  } catch (error) {
    console.error('Get payments paginated error:', error)
    return c.json({ error: 'Failed to fetch payments' }, 500)
  }
}

/** Paginated customers list */
export async function getCustomersPaginated(c: Context<AppContext>) {
  try {
    const { page, limit, offset } = getPagination(c)

    const countResult = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM users WHERE user_type = 'customer'"
    ).first()
    const total = (countResult?.count as number) || 0

    const result = await c.env.DB.prepare(
      `SELECT u.*,
              COUNT(o.id) as order_count,
              COALESCE(SUM(CASE WHEN o.status IN ('confirmed','shipped','delivered') THEN o.amount ELSE 0 END), 0) as total_spent
       FROM users u
       LEFT JOIN orders o ON u.id = o.user_id
       WHERE u.user_type = 'customer'
       GROUP BY u.id
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`
    )
      .bind(limit, offset)
      .all()

    const data = (result.results || []).map((row) => {
      const r = row as Record<string, unknown>
      return {
        id: r.id as string,
        fullname: r.fullname as string,
        email: r.email as string,
        phone: r.phone as string,
        order_count: r.order_count as number,
        total_spent: r.total_spent as number,
        created_at: r.created_at as string,
      }
    })

    return c.json({ data, pagination: buildPaginationMeta(page, limit, total) })
  } catch (error) {
    console.error('Get customers paginated error:', error)
    return c.json({ error: 'Failed to fetch customers' }, 500)
  }
}

/** Update order status (admin) */
export async function updateOrderStatus(c: Context<AppContext>) {
  try {
    const orderId = c.req.param('id')
    const { status } = await c.req.json<{ status: OrderStatus }>()

    const validStatuses: OrderStatus[] = [
      'pending',
      'confirmed_not_paid',
      'confirmed',
      'shipped',
      'delivered',
      'cancelled',
    ]

    if (!status || !validStatuses.includes(status)) {
      return c.json({ error: 'Invalid status' }, 400)
    }

    const result = await c.env.DB.prepare('UPDATE orders SET status = ? WHERE id = ?')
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

/** Update delivery partner and shipment number (admin) */
export async function updateOrderShipment(c: Context<AppContext>) {
  try {
    const orderId = c.req.param('id')
    const body = await c.req.json<{
      deliveryPartnerId?: string | null
      shipmentNumber?: string | null
    }>()

    if (body.deliveryPartnerId) {
      const partner = await c.env.DB.prepare(
        'SELECT id FROM delivery_partners WHERE id = ?'
      )
        .bind(body.deliveryPartnerId)
        .first()

      if (!partner) {
        return c.json({ error: 'Invalid delivery partner' }, 400)
      }
    }

    const shipmentNumber =
      body.shipmentNumber === undefined || body.shipmentNumber === null
        ? null
        : body.shipmentNumber.trim() || null

    const deliveryPartnerId =
      body.deliveryPartnerId === undefined || body.deliveryPartnerId === null
        ? null
        : body.deliveryPartnerId

    const result = await c.env.DB.prepare(
      `UPDATE orders
       SET delivery_partner_id = ?, shipment_number = ?
       WHERE id = ?`
    )
      .bind(deliveryPartnerId, shipmentNumber, orderId)
      .run()

    if (result.meta.changes === 0) {
      return c.json({ error: 'Order not found' }, 404)
    }

    const row = await c.env.DB.prepare(`${ADMIN_ORDER_SELECT} WHERE o.id = ?`)
      .bind(orderId)
      .first()

    return c.json(mapOrderRow(row as Record<string, unknown>))
  } catch (error) {
    console.error('Update order shipment error:', error)
    return c.json({ error: 'Failed to update shipment details' }, 500)
  }
}

/** Legacy: all orders (non-paginated) */
export async function getAllOrders(c: Context<AppContext>) {
  try {
    const result = await c.env.DB.prepare(
      `${ADMIN_ORDER_SELECT}
       ORDER BY o.created_at DESC`
    ).all()

    const orders = (result.results || []).map((row) => mapOrderRow(row as Record<string, unknown>))
    return c.json(orders)
  } catch (error) {
    console.error('Get all orders error:', error)
    return c.json({ error: 'Failed to fetch orders' }, 500)
  }
}
