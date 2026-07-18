import type { RazorpayCheckoutSession, RazorpayPaymentResponse } from '@shared/types/payment'

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void
    }
  }
}

export class RazorpayDismissedError extends Error {
  constructor() {
    super('Payment cancelled')
    this.name = 'RazorpayDismissedError'
  }
}

let scriptLoaded: Promise<void> | null = null

function loadRazorpayScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay checkout is only available in the browser'))
  }
  if (window.Razorpay) return Promise.resolve()
  if (scriptLoaded) return scriptLoaded

  scriptLoaded = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout'))
    document.body.appendChild(script)
  })

  return scriptLoaded
}

export async function openRazorpayCheckout(
  session: RazorpayCheckoutSession
): Promise<RazorpayPaymentResponse> {
  await loadRazorpayScript()

  return new Promise((resolve, reject) => {
    const options = {
      key: session.key,
      amount: session.amount,
      currency: session.currency,
      name: 'FrameCave',
      description: 'Framed happiness gift',
      order_id: session.razorpayOrderId,
      prefill: session.prefill,
      theme: { color: '#6366f1' },
      handler: (response: RazorpayPaymentResponse) => resolve(response),
      modal: {
        ondismiss: () => reject(new RazorpayDismissedError()),
      },
    }

    const razorpay = new window.Razorpay(options)
    razorpay.on('payment.failed', (response) => {
      reject(new Error(response.error?.description || 'Payment failed'))
    })
    razorpay.open()
  })
}
