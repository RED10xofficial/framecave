'use client'

import { useRef } from 'react'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { StepperPeekingPanda } from '@/components/frame-builder/StepperPeekingPanda'

interface StepperProps {
  steps: string[]
  currentStep: number
  orientation?: 'horizontal' | 'vertical'
}

function StepIndicator({
  label,
  stepNumber,
  isActive,
  isComplete,
}: {
  label: string
  stepNumber: number
  isActive: boolean
  isComplete: boolean
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
          isActive || isComplete
            ? 'bg-gray-900 text-white'
            : 'bg-white border border-gray-300 text-gray-700'
        }`}
      >
        {isComplete ? '✓' : stepNumber}
      </div>
      <span
        className={`text-sm font-medium ${
          isActive ? 'text-gray-900 font-semibold' : 'text-gray-700'
        }`}
      >
        {label}
      </span>
    </div>
  )
}

export function Stepper({ steps, currentStep, orientation = 'horizontal' }: StepperProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const circleRefs = useRef<(HTMLDivElement | null)[]>([])

  if (orientation === 'vertical') {
    return (
      <div className="flex flex-col">
        {steps.map((label, index) => {
          const stepNumber = index + 1
          const isActive = stepNumber === currentStep
          const isComplete = stepNumber < currentStep

          return (
            <div key={label} className="flex flex-col">
              <StepIndicator
                label={label}
                stepNumber={stepNumber}
                isActive={isActive}
                isComplete={isComplete}
              />
              {index < steps.length - 1 && (
                <div
                  className={`w-0.5 h-8 ml-4 my-1 ${isComplete ? 'bg-gray-900' : 'bg-gray-300'}`}
                />
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="px-4 pt-[22px] pb-3">
      <div ref={containerRef} className="relative flex items-start justify-center gap-2">
        <StepperPeekingPanda
          currentStep={currentStep}
          stepCount={steps.length}
          circleRefs={circleRefs}
          containerRef={containerRef}
        />
        {steps.map((label, index) => {
          const stepNumber = index + 1
          const isActive = stepNumber === currentStep
          const isComplete = stepNumber < currentStep

          return (
            <div key={label} className="flex items-start gap-2">
              <div className="flex flex-col items-center gap-1.5 min-w-[56px] sm:min-w-[72px]">
                <div
                  ref={(el) => {
                    circleRefs.current[index] = el
                  }}
                  className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-gray-900 text-white'
                      : isComplete
                        ? 'bg-gray-900 text-white'
                        : 'bg-white border border-gray-300 text-gray-700'
                  }`}
                >
                  {isComplete ? '✓' : stepNumber}
                </div>
                <span
                  className={`min-h-8 text-xs font-medium text-center leading-tight ${
                    isActive ? 'text-gray-900 font-semibold' : 'text-gray-600'
                  }`}
                >
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`mt-4 w-6 sm:w-8 h-0.5 shrink-0 ${isComplete ? 'bg-gray-900' : 'bg-gray-300'}`} />
              )}
            </div>
          )
        })}
      </div>
      <p className="mt-5 text-center text-xs text-gray-500 px-2">
        {BUILDER_COPY.stepSubtitles[currentStep - 1]}
      </p>
    </div>
  )
}
