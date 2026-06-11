import { Metadata } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://framecave.com'

interface PageMetadataOptions {
  title: string
  description: string
  path?: string
  image?: string
}

export function generatePageMetadata({
  title,
  description,
  path = '',
  image,
}: PageMetadataOptions): Metadata {
  const url = `${SITE_URL}${path}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: 'FrameCave',
      type: 'website',
      ...(image && { images: [{ url: image }] }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: url,
    },
  }
}
