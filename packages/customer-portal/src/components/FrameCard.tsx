'use client'

import Link from 'next/link'
import type { CatalogFrame } from '@shared/types/frame'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { FramePriceDisplay } from '@/components/frame-builder/FramePriceDisplay'

interface FrameCardProps {
  frame: CatalogFrame
}

export function FrameCard({ frame }: FrameCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow max-w-sm mx-auto lg:max-w-none">
      <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={frame.image} alt={frame.name} className="h-full w-full object-cover" />
      </div>
      <div className="p-6">
        <h3 className="text-lg font-semibold">{frame.name}</h3>
        <p className="text-sm text-gray-600 mt-1">{BUILDER_COPY.tagline}</p>
        <div className="mt-4">
          <FramePriceDisplay frame={frame} size="md" />
        </div>
        <Link href="/" className="mt-4 block text-center btn-primary text-sm">
          {BUILDER_COPY.frames.cta}
        </Link>
      </div>
    </div>
  )
}
