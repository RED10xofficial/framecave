import { Metadata } from 'next'
import { FRAME_PRICING, FRAME_TYPES } from '@shared/constants/frames'
import { FrameCard } from '@/components/FrameCard'
import { generatePageMetadata } from '@/lib/seo'

export const metadata: Metadata = generatePageMetadata({
  title: 'Frame Catalog',
  description:
    'Browse our collection of premium wooden, metal, canvas, and custom frames. Find the perfect frame for your photos.',
  path: '/frames',
})

export default function FramesPage() {
  return (
    <section className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-center mb-4">Frame Catalog</h1>
      <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
        Choose from {FRAME_TYPES.length} frame styles, each crafted with premium materials
        to showcase your memories beautifully.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {FRAME_TYPES.map((type) => (
          <FrameCard key={type} frameType={type} price={FRAME_PRICING[type]} />
        ))}
      </div>
    </section>
  )
}
