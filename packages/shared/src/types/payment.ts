export interface RazorpayCheckoutSession {
  key: string
  razorpayOrderId: string
  amount: number
  currency: string
  frameOrderId: string
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

export interface VerifyRazorpayPaymentInput {
  orderId: string
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

export interface VerifyRazorpayPaymentResult {
  id: string
  status: string
  razorpay_payment_id?: string
  razorpay_order_id?: string
}
