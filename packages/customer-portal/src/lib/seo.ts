import { Metadata } from 'next'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://framecave.creativejiz.com').replace(/\/$/, '')
export const SITE_NAME = 'FrameCave'

/** Default social share image — used whenever a page doesn't supply its own. */
export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/share-image.png`,
  width: 532,
  height: 547,
  alt: `${SITE_NAME} — Build the happiness gift`,
}

interface PageMetadataOptions {
  title: string
  description: string
  path?: string
  image?: string
  /** Set true for private/account pages that should not be indexed by search engines. */
  noIndex?: boolean
}

export function generatePageMetadata({
  title,
  description,
  path = '',
  image,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const url = `${SITE_URL}${path}`
  const ogImage = image ? { url: image } : DEFAULT_OG_IMAGE

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
    alternates: {
      canonical: url,
    },
    ...(noIndex && {
      robots: { index: false, follow: false },
    }),
  }
}
