import { useState } from 'react'

interface RazorpayCheckoutProps {
  amount: number
  orderId: string
  onSuccess: (paymentId: string) => void
  onFailure: (error: string) => void
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void }
  }
}

export function RazorpayCheckout({
  amount,
  orderId,
  onSuccess,
  onFailure,
}: RazorpayCheckoutProps) {
  const [loading, setLoading] = useState(false)

  const handlePayment = async () => {
    setLoading(true)

    try {
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY || '',
        amount: amount * 100,
        currency: 'INR',
        name: 'FrameCave',
        description: `Order ${orderId}`,
        order_id: orderId,
        handler: (response: { razorpay_payment_id: string }) => {
          onSuccess(response.razorpay_payment_id)
        },
        theme: { color: '#6366f1' },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      onFailure(error instanceof Error ? error.message : 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="btn-primary w-full disabled:opacity-50"
    >
      {loading ? 'Processing...' : `Pay ₹${amount}`}
    </button>
  )
}
