import { NextRequest, NextResponse } from 'next/server'
import { getApiBase } from '@shared/api/config'

/** Razorpay webhook handler for payment events */
export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('x-razorpay-signature')
    const body = await request.text()

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    // Forward to the backend API for processing — same backend the rest of
    // the app talks to (NEXT_PUBLIC_API_URL), so there's a single source of truth.
    const apiUrl = getApiBase()
    const response = await fetch(`${apiUrl}/payment/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': signature,
      },
      body,
    })

    if (!response.ok) {
      return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
    }

    return NextResponse.json({ status: 'ok' })
  } catch (error) {
    console.error('Razorpay webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
