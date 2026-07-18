import type { Metadata } from 'next'
import { generatePageMetadata } from '@/lib/seo'

export const metadata: Metadata = generatePageMetadata({
  title: 'My Orders',
  description: 'Track the status of your custom framed photo gifts from FrameCave.',
  path: '/orders',
  noIndex: true,
})

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return children
}
