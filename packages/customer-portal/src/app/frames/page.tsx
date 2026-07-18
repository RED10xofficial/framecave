import { Metadata } from 'next'
import { FramesCatalog } from '@/components/FramesCatalog'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { getFrames } from '@shared/api/client'
import { getFrameEffectivePrice } from '@shared/utils/frame'
import { generatePageMetadata, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = generatePageMetadata({
  title: BUILDER_COPY.title,
  description: BUILDER_COPY.meta.description,
  path: '/frames',
})

// Re-fetch frame catalog (name/price/image) for structured data at most once an hour.
export const revalidate = 3600

export default async function FramesPage() {
  // Fetched at request/build time purely to emit accurate Product structured data —
  // the interactive catalog below still fetches and renders client-side for its skeleton UX.
  const frames = await getFrames().catch(() => [])

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: frames.map((frame, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: frame.name,
        image: frame.image,
        url: `${SITE_URL}/frames`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: getFrameEffectivePrice(frame),
          availability: 'https://schema.org/InStock',
        },
      },
    })),
  }

  return (
    <section className="w-full px-4 lg:px-10 py-12">
      {frames.length > 0 && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      <h1 className="text-4xl font-bold text-center mb-4">{BUILDER_COPY.title}</h1>
      <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
        {BUILDER_COPY.tagline}
      </p>

      <FramesCatalog />
    </section>
  )
}
