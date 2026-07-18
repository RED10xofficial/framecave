import { Sk } from '@/components/Skeleton'

/** Mimics the layout of OrderCard */
export function OrderCardSkeleton() {
  return (
    <article className="sk-card rounded-2xl overflow-hidden">
      {/* thumbnail */}
      <Sk className="w-full aspect-[4/3] rounded-none border-0" />
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Sk className="h-4 w-3/4" />
            <Sk className="h-3 w-1/2" />
          </div>
          <Sk className="h-6 w-20 rounded-full" />
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-gray-100">
          <Sk className="h-3 w-20" />
          <Sk className="h-5 w-16" />
        </div>
      </div>
    </article>
  )
}

/** N stacked order card skeletons in a responsive grid */
export function OrdersGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <OrderCardSkeleton key={i} />
      ))}
    </div>
  )
}
