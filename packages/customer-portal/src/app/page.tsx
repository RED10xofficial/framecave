import type { Metadata } from 'next'
import { FrameBuilder } from '@/components/frame-builder/FrameBuilder'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { generatePageMetadata, SITE_NAME } from '@/lib/seo'

export const metadata: Metadata = generatePageMetadata({
  // Root layout's title template doesn't apply to page.tsx in the same segment,
  // so the site name is spelled out explicitly here.
  title: `${BUILDER_COPY.title} | ${SITE_NAME}`,
  description: BUILDER_COPY.meta.description,
  path: '/',
})

export default function HomePage() {
  return <FrameBuilder />
}
