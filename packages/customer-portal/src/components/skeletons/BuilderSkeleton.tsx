import { Sk } from '@/components/Skeleton'

/**
 * Shown in place of the whole FrameBuilder (header + content card + sidebar)
 * while the frames catalog is loading. Mirrors the exact layout/classes of
 * FrameBuilder + BuilderStepperPanel so nothing jumps when real content mounts.
 */
export function BuilderSkeleton() {
  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
      <div className="flex-1 min-w-0 flex flex-col lg:flex-row lg:min-h-0">
        {/* Main column */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Header: step label, title, subtitle, mobile stepper */}
          <div className="shrink-0 px-4 lg:px-10 pt-4 lg:pt-5 pb-3 lg:pb-4">
            <Sk className="h-3 w-20 mb-2" />
            <Sk className="h-6 lg:h-7 w-48 mb-2" />
            <Sk className="h-4 w-64 max-w-full" />

            <div className="mt-3 lg:hidden px-4 pt-[22px] pb-3">
              <div className="relative flex items-start justify-center gap-2">
                <Sk className="absolute -top-[22px] left-[15%] h-[25px] w-[25px] -translate-x-1/2 rounded-full" />
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="flex flex-col items-center gap-1.5 min-w-[56px] sm:min-w-[72px]">
                      <Sk className="w-8 h-8 shrink-0 rounded-full" />
                      <Sk className="h-8 w-10" />
                    </div>
                    {i < 3 && <Sk className="mt-4 w-6 sm:w-8 h-0.5 shrink-0" />}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex justify-center">
                <Sk className="h-3 w-40 max-w-full" />
              </div>
            </div>
          </div>

          {/* Content card */}
          <div className="flex-1 min-h-0 mx-4 lg:mx-10 mb-4 lg:mb-5 rounded-2xl border border-gray-100 bg-white/60 overflow-hidden flex flex-col">
            <div className="flex flex-1 min-h-0 flex-col items-center w-full py-3 lg:py-4">
              <div className="flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 lg:h-full lg:min-h-0 lg:flex-1 lg:gap-5 lg:px-0 lg:pt-0">
                {/* Upload box placeholder */}
                <div className="flex w-full flex-1 items-center justify-center lg:min-h-0">
                  <Sk className="relative w-full max-w-2xl aspect-[4/3] max-h-[min(52vh,480px)] mx-auto rounded-2xl" />
                </div>
                {/* CTA button placeholder */}
                <Sk className="h-[52px] w-full shrink-0 rounded-2xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar stepper (desktop) */}
        <aside className="hidden lg:flex w-[min(100%,20rem)] xl:w-[22rem] shrink-0 self-stretch py-4 pr-4 pl-2">
          <div className="flex flex-1 flex-col min-h-0 rounded-2xl bg-white p-4 xl:p-5 shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
            <div className="flex flex-1 flex-col min-h-0 px-5 xl:px-6 pt-6 pb-5">
              <nav className="relative shrink-0 pl-11">
                {Array.from({ length: 4 }).map((_, i) => {
                  const isLast = i === 3
                  return (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <Sk className="h-9 w-9 shrink-0 rounded-full" />
                        {!isLast && (
                          <div className="my-1 w-px min-h-[2.75rem] flex-1 bg-gray-200" aria-hidden />
                        )}
                      </div>
                      <div className={`min-w-0 flex-1 ${isLast ? 'pb-0' : 'pb-5'}`}>
                        <Sk className="h-2.5 w-14 mb-2" />
                        <Sk className="h-4 w-32 mb-2" />
                        <Sk className="h-3 w-40 max-w-full" />
                      </div>
                    </div>
                  )
                })}
              </nav>

              {/* Tips box + peeking panda */}
              <div className="relative mt-8 w-full shrink-0 pt-11">
                <Sk className="absolute top-0 left-1/2 z-[2] h-14 w-[6.75rem] -translate-x-1/2 rounded-full" />
                <div className="relative z-[3] -mt-2 rounded-xl border border-gray-200/90 bg-white/85 px-4 py-4">
                  <Sk className="h-2.5 w-24 mb-3" />
                  <div className="space-y-2.5">
                    <Sk className="h-3 w-full" />
                    <Sk className="h-3 w-11/12" />
                    <Sk className="h-3 w-4/5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
