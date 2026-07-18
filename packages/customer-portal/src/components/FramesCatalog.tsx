'use client'

import { useEffect, useState } from 'react'
import { getFrames } from '@shared/api/client'
import type { CatalogFrame } from '@shared/types/frame'
import { FrameCard } from '@/components/FrameCard'
import { FramesCatalogSkeleton } from '@/components/skeletons/FrameCardSkeleton'

export function FramesCatalog() {
  const [frames, setFrames] = useState<CatalogFrame[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void getFrames()
      .then(setFrames)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <FramesCatalogSkeleton />
  }

  if (frames.length === 0) {
    return <p className="text-center text-gray-500">No frames available yet.</p>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
      {frames.map((frame) => (
        <FrameCard key={frame.id} frame={frame} />
      ))}
    </div>
  )
}
