/** Razorpay REST helpers for Cloudflare Workers (fetch + Web Crypto). */

export interface RazorpayOrderResponse {
  id: string
  amount: number
  currency: string
  receipt: string
}

function getAuthHeader(key: string, secret: string): string {
  return `Basic ${btoa(`${key}:${secret}`)}`
}

export async function createRazorpayOrder(
  key: string,
  secret: string,
  amountInPaise: number,
  receipt: string
): Promise<RazorpayOrderResponse> {
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: getAuthHeader(key, secret),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
    }),
  })

  const data = (await res.json()) as RazorpayOrderResponse & { error?: { description?: string } }
  if (!res.ok) {
    throw new Error(data.error?.description || 'Failed to create Razorpay order')
  }
  return data
}

export async function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const body = encoder.encode(`${razorpayOrderId}|${razorpayPaymentId}`)
  const sigBuffer = await crypto.subtle.sign('HMAC', key, body)
  const expected = Array.from(new Uint8Array(sigBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
  return expected === signature
}
