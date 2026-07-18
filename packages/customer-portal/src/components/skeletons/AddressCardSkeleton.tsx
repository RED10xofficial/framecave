import { Sk } from '@/components/Skeleton'

/** Mimics SavedAddressCard + new-address row in StepAddress */
export function AddressCardSkeleton() {
  return (
    <div className="shrink-0 w-[240px] sm:w-[260px] h-[200px] sk-card rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <Sk className="h-5 w-16 rounded-md" />
        <Sk className="h-5 w-5 rounded-full" />
      </div>
      <div className="flex-1 flex flex-col gap-2 mt-1">
        <Sk className="h-3 w-full" />
        <Sk className="h-3 w-5/6" />
        <Sk className="h-3 w-3/4" />
        <Sk className="h-3 w-4/5" />
      </div>
    </div>
  )
}

export function AddressListSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-hidden py-1">
      {Array.from({ length: 2 }).map((_, i) => (
        <AddressCardSkeleton key={i} />
      ))}
    </div>
  )
}
