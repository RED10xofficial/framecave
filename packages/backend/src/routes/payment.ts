import { Context } from 'hono'
import type { Env } from './upload'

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

/** Handle Razorpay payment webhook events */
export async function razorpayWebhook(c: Context<{ Bindings: Env }>) {
  try {
    const signature = c.req.header('x-razorpay-signature')
    const body = await c.req.text()

    if (!signature) {
      return c.json({ error: 'Missing webhook signature' }, 400)
    }

    // In production, verify signature using RAZORPAY_SECRET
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
