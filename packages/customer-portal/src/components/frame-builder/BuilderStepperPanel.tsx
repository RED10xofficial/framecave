'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { Check } from 'lucide-react'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { StepperClimbingPanda } from '@/components/frame-builder/StepperClimbingPanda'

interface BuilderStepperPanelProps {
  currentStep: number
  sidebarTitle: string
  sidebarTips: readonly string[]
}

export function BuilderStepperPanel({
  currentStep,
  sidebarTitle,
  sidebarTips,
}: BuilderStepperPanelProps) {
  const steps = BUILDER_COPY.steps
  const subtitles = BUILDER_COPY.stepSubtitles
  const navRef = useRef<HTMLElement>(null)
  const circleRefs = useRef<(HTMLDivElement | null)[]>([])

  return (
    <aside className="hidden lg:flex w-[min(100%,20rem)] xl:w-[22rem] shrink-0 self-stretch py-4 pr-4 pl-2">
      <div className="flex flex-1 flex-col min-h-0 rounded-2xl bg-white p-4 xl:p-5 shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
        <div className="relative flex flex-1 flex-col min-h-0 overflow-hidden rounded-xl">
          {/* Premium monochrome gradient */}
          <div
            className="absolute inset-0 bg-[linear-gradient(145deg,#fafafa_0%,#f5f5f5_42%,#ececec_100%)]"
            aria-hidden
          />
          <div
            className="absolute -top-20 -right-16 h-56 w-56 rounded-full bg-white/90 blur-3xl"
            aria-hidden
          />
          <div
            className="absolute bottom-8 -left-12 h-40 w-40 rounded-full bg-neutral-300/25 blur-2xl"
            aria-hidden
          />
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.95)_0%,transparent_55%)]"
            aria-hidden
          />

          <div className="relative flex flex-1 flex-col min-h-0 px-5 xl:px-6 pt-6 pb-5">
            <nav ref={navRef} className="relative shrink-0 z-10 pl-6" aria-label="Build progress">
              <StepperClimbingPanda
                currentStep={currentStep}
                stepCount={steps.length}
                circleRefs={circleRefs}
                navRef={navRef}
              />
              {steps.map((title, index) => {
                const stepNumber = index + 1
                const isActive = stepNumber === currentStep
                const isComplete = stepNumber < currentStep
                const isLast = index === steps.length - 1
                const subtitle = subtitles[index]

                return (
                  <div key={title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      {isComplete ? (
                        <div
                          ref={(el) => {
                            circleRefs.current[index] = el
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 shadow-sm"
                        >
                          <Check className="h-4 w-4 text-white" strokeWidth={3} />
                        </div>
                      ) : isActive ? (
                        <div
                          ref={(el) => {
                            circleRefs.current[index] = el
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white ring-[3px] ring-gray-900/15 ring-offset-2 ring-offset-neutral-100"
                        >
                          {stepNumber}
                        </div>
                      ) : (
                        <div
                          ref={(el) => {
                            circleRefs.current[index] = el
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-sm font-semibold text-gray-700"
                        >
                          {stepNumber}
                        </div>
                      )}
                      {!isLast ? (
                        <div
                          className={`my-1 w-px min-h-[2.75rem] flex-1 ${
                            isComplete ? 'bg-gray-900' : 'bg-gray-300'
                          }`}
                          aria-hidden
                        />
                      ) : null}
                    </div>

                    <div className={`min-w-0 flex-1 ${isLast ? 'pb-0' : 'pb-5'}`}>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                        Step {stepNumber}
                      </p>
                      <p
                        className={`mt-0.5 text-[15px] font-bold leading-snug ${
                          isActive ? 'text-gray-900' : 'text-gray-800'
                        }`}
                      >
                        {title}
                      </p>
                      <p
                        className={`mt-1 text-[13px] leading-relaxed ${
                          isActive ? 'text-gray-600' : 'text-gray-500'
                        }`}
                      >
                        {subtitle}
                      </p>
                    </div>
                  </div>
                )
              })}
            </nav>

            <div className="relative mt-8 w-full shrink-0 pt-11">
              <Image
                src="/peeking-panda.png"
                alt=""
                aria-hidden
                width={400}
                height={350}
                unoptimized
                className="pointer-events-none absolute top-[-20px] right-5 z-[4] h-auto w-[4.75rem] select-none"
              />

              <div className="relative z-[3] -mt-2 rounded-xl border border-gray-200/90 bg-white/85 backdrop-blur-sm px-4 py-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-900 mb-3">
                  {sidebarTitle}
                </h3>
                <ul className="w-full space-y-2.5">
                  {sidebarTips.map((tip) => (
                    <li key={tip} className="flex gap-2.5 text-[13px] leading-relaxed text-gray-700">
                      <span className="text-gray-900 shrink-0 font-bold">•</span>
                      <span className="min-w-0 flex-1">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
