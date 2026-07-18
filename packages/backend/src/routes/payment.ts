import { Context } from 'hono'
import type { AppContext } from '../types/env'
import { createRazorpayOrder, verifyRazorpaySignature } from '../lib/razorpay'

interface RazorpayWebhookPayload {
  event: string
  payload: {
    payment?: {
      entity: {
        id: string
        order_id: string
        status: string
      }
    }
  }
}

interface VerifyPaymentBody {
  orderId: string
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

function getRazorpayCredentials(c: Context<AppContext>) {
  const key = c.env.RAZORPAY_KEY
  const secret = c.env.RAZORPAY_SECRET
  if (!key || !secret) {
    return null
  }
  return { key, secret }
}

/** Create a Razorpay order for an existing frame order (checkout session). */
export async function createRazorpayCheckout(c: Context<AppContext>) {
  try {
    const creds = getRazorpayCredentials(c)
    if (!creds) {
      return c.json({ error: 'Payment gateway not configured' }, 503)
    }

    const userId = c.get('userId')
    const { orderId } = await c.req.json<{ orderId: string }>()

    if (!orderId) {
      return c.json({ error: 'Order ID required' }, 400)
    }

    const order = await c.env.DB.prepare(
      'SELECT id, user_id, amount, status, razorpay_order_id FROM orders WHERE id = ?'
    )
      .bind(orderId)
      .first<{
        id: string
        user_id: string
        amount: number
        status: string
        razorpay_order_id: string | null
      }>()

    if (!order || order.user_id !== userId) {
      return c.json({ error: 'Order not found' }, 404)
    }

    if (order.status === 'confirmed') {
      return c.json({ error: 'Order already paid' }, 400)
    }

    const user = await c.env.DB.prepare(
      'SELECT fullname, email, phone FROM users WHERE id = ?'
    )
      .bind(userId)
      .first<{ fullname: string; email: string; phone: string }>()

    const amountInPaise = Math.round(order.amount * 100)
    const razorpayOrder = await createRazorpayOrder(
      creds.key,
      creds.secret,
      amountInPaise,
      order.id
    )

    await c.env.DB.prepare(
      'UPDATE orders SET razorpay_order_id = ?, status = ? WHERE id = ?'
    )
      .bind(razorpayOrder.id, 'confirmed_not_paid', order.id)
      .run()

    return c.json({
      key: creds.key,
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      frameOrderId: order.id,
      prefill: user
        ? { name: user.fullname, email: user.email, contact: user.phone }
        : undefined,
    })
  } catch (error) {
    console.error('Create Razorpay checkout error:', error)
    return c.json(
      { error: error instanceof Error ? error.message : 'Failed to start payment' },
      500
    )
  }
}

/** Verify Razorpay payment signature and mark order as paid. */
export async function verifyRazorpayPayment(c: Context<AppContext>) {
  try {
    const creds = getRazorpayCredentials(c)
    if (!creds) {
      return c.json({ error: 'Payment gateway not configured' }, 503)
    }

    const userId = c.get('userId')
    const body = await c.req.json<VerifyPaymentBody>()
    const { orderId, razorpay_payment_id, razorpay_order_id, razorpay_signature } = body

    if (!orderId || !razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return c.json({ error: 'Missing payment verification fields' }, 400)
    }

    const valid = await verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      creds.secret
    )

    if (!valid) {
      return c.json({ error: 'Invalid payment signature' }, 400)
    }

    const order = await c.env.DB.prepare(
      'SELECT id, user_id, razorpay_order_id FROM orders WHERE id = ?'
    )
      .bind(orderId)
      .first<{ id: string; user_id: string; razorpay_order_id: string | null }>()

    if (!order || order.user_id !== userId) {
      return c.json({ error: 'Order not found' }, 404)
    }

    if (order.razorpay_order_id && order.razorpay_order_id !== razorpay_order_id) {
      return c.json({ error: 'Payment order mismatch' }, 400)
    }

    await c.env.DB.prepare(
      `UPDATE orders
       SET status = 'confirmed',
           razorpay_payment_id = ?,
           razorpay_order_id = ?
       WHERE id = ?`
    )
      .bind(razorpay_payment_id, razorpay_order_id, orderId)
      .run()

    const updated = await c.env.DB.prepare('SELECT * FROM orders WHERE id = ?')
      .bind(orderId)
      .first()

    return c.json({
      id: updated?.id,
      status: updated?.status,
      razorpay_payment_id: updated?.razorpay_payment_id,
      razorpay_order_id: updated?.razorpay_order_id,
    })
  } catch (error) {
    console.error('Verify Razorpay payment error:', error)
    return c.json({ error: 'Payment verification failed' }, 500)
  }
}

/** Handle Razorpay payment webhook events (backup confirmation). */
export async function razorpayWebhook(c: Context<AppContext>) {
  try {
    const signature = c.req.header('x-razorpay-signature')
    const body = await c.req.text()

    if (!signature) {
      return c.json({ error: 'Missing webhook signature' }, 400)
    }

    // TODO: verify webhook signature with RAZORPAY_WEBHOOK_SECRET when configured
    const payload = JSON.parse(body) as RazorpayWebhookPayload

    if (payload.event === 'payment.captured' && payload.payload.payment) {
      const payment = payload.payload.payment.entity

      await c.env.DB.prepare(
        `UPDATE orders
         SET status = 'confirmed',
             razorpay_payment_id = ?,
             razorpay_order_id = ?
         WHERE razorpay_order_id = ?`
      )
        .bind(payment.id, payment.order_id, payment.order_id)
        .run()
    }

    return c.json({ status: 'ok' })
  } catch (error) {
    console.error('Razorpay webhook error:', error)
    return c.json({ error: 'Webhook processing failed' }, 500)
  }
}
