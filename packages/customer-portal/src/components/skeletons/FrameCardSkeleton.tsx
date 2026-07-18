import { Sk } from '@/components/Skeleton'

/** Mimics a FrameCard on the /frames catalog page */
export function FrameCardSkeleton() {
  return (
    <div className="sk-card rounded-2xl overflow-hidden">
      <Sk className="w-full aspect-square rounded-none border-0" />
      <div className="p-4 space-y-2">
        <Sk className="h-4 w-2/3" />
        <Sk className="h-4 w-1/3" />
      </div>
    </div>
  )
}

export function FramesCatalogSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <FrameCardSkeleton key={i} />
      ))}
    </div>
  )
}
