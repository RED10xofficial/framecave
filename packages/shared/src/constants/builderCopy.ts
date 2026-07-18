/** Customer-facing copy for the frame builder — web & mobile */

export const BUILDER_COPY = {
  title: 'Build the happiness gift',
  tagline: 'Turn a treasured photo into a framed gift they’ll keep forever.',

  steps: ['Pick a memory', 'Perfect your gift', 'Delivery address', 'Payment'] as const,

  stepSubtitles: [
    'Choose a treasured photo to begin',
    'Crop and frame it just right',
    'Tell us where to send your gift',
    'Review and complete your order',
  ] as const,

  upload: {
    cta: 'Add a memory',
    loading: 'Getting your photo ready…',
    hint: 'JPG, PNG, WebP, or GIF · up to 10MB',
    hint2: 'Click here to upload a photo',
    changePhoto: 'Choose another',
  },

  adjust: {
    hint: 'Pinch or use +/− to zoom · drag to reposition',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    orientationLabel: 'Frame orientation',
    portrait: 'Portrait',
    landscape: 'Landscape',
  },

  buttons: {
    next: 'Onward — almost there',
    back: 'Go back',
    toAddress: 'Where should we deliver?',
    proceedToPayment: 'Proceed to payment',
    completeOrder: 'Complete your gift order',
    submitPrefix: 'Gift it',
    submitting: 'Wrapping your gift…',
    savingAddress: 'Saving address…',
  },

  address: {
    title: 'Where should we send your gift?',
    empty: 'No saved addresses yet — add one below.',
    addNew: 'Add new address',
    useSelected: 'Use this address',
    label: 'Label (optional)',
    recipientName: 'Recipient name',
    phone: 'Phone number',
    line1: 'Address line 1',
    line2: 'Address line 2 (optional)',
    city: 'City',
    state: 'State',
    pincode: 'Pincode',
    country: 'Country',
    defaultLabel: 'Home',
    view: 'View',
    edit: 'Edit',
    viewTitle: 'Delivery address',
    editTitle: 'Edit address',
    saveChanges: 'Save changes',
  },

  payment: {
    summary: 'Order summary',
    deliverTo: 'Deliver to',
    secureNote: 'Secure payment powered by Razorpay. UPI, cards, and net banking accepted.',
    payWithRazorpay: 'Pay with Razorpay',
    verifyingPayment: 'Confirming payment…',
    preparingOrder: 'Preparing your order…',
  },

  success: {
    title: 'Your happiness gift is on its way!',
    body: 'Your order is confirmed and paid. We’ll print, frame, and ship it soon.',
    again: 'Create another gift',
    viewOrders: 'View my orders',
  },

  errors: {
    submitFailed: 'Couldn’t send your gift — please try again',
    imageLoadFailed: 'Couldn’t load that photo',
    addressRequired: 'Please select or add a delivery address',
    addressSaveFailed: 'Couldn’t save that address — please try again',
    addressUpdateFailed: 'Couldn’t update that address — please try again',
    addressesLoadFailed: 'Couldn’t load your addresses',
    paymentFailed: 'Payment failed — please try again',
    paymentVerifyFailed: 'Couldn’t confirm your payment — contact support if you were charged',
  },

  sidebar: {
    uploadTitle: 'Start with joy',
    uploadTips: [
      'Sharp, high-res photos print beautifully as gifts.',
      'JPG, PNG, WebP, or GIF · up to 10MB.',
      'Well-lit faces and clear subjects shine on the wall.',
    ],
    adjustTitle: 'Make it gift-ready',
    adjustTips: [
      'Pinch to zoom on touch devices.',
      'Drag to centre what matters most in the frame.',
      'What you see is exactly what we print and deliver.',
    ],
    addressTitle: 'Deliver with care',
    addressTips: [
      'Choose where your framed gift should arrive.',
      'Save addresses for faster checkout next time.',
      'Double-check the pincode for smooth delivery.',
    ],
    paymentTitle: 'Almost there',
    paymentTips: [
      'Review your delivery details before paying.',
      'Pay securely with Razorpay — UPI, cards, and net banking.',
      'We print, frame, and ship once payment is confirmed.',
    ],
  },

  orders: {
    empty: 'No happiness gifts yet — start one on Home!',
  },

  frames: {
    cta: 'Start your gift',
  },

  meta: {
    description:
      'Build the happiness gift — upload a photo, frame it beautifully, and send joy to someone you love.',
  },
} as const

export function submitLabel(priceLabel: string): string {
  return `${BUILDER_COPY.buttons.submitPrefix} · ${priceLabel}`
}
