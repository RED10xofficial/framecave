'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

const CLIMB_FRAMES = ['/climb-1.png', '/climb-2.png'] as const
const FRAME_MS = 90
const MS_PER_STEP = 580

interface StepperClimbingPandaProps {
  currentStep: number
  stepCount: number
  circleRefs: React.MutableRefObject<(HTMLDivElement | null)[]>
  navRef: React.RefObject<HTMLElement | null>
}

function measureCircleCenters(
  nav: HTMLElement,
  circles: HTMLDivElement[],
): number[] {
  const navTop = nav.getBoundingClientRect().top
  return circles.map((el) => {
    const rect = el.getBoundingClientRect()
    return rect.top - navTop + rect.height / 2
  })
}

export function StepperClimbingPanda({
  currentStep,
  stepCount,
  circleRefs,
  navRef,
}: StepperClimbingPandaProps) {
  const [pandaY, setPandaY] = useState(0)
  const [positions, setPositions] = useState<number[]>([])
  const [isClimbing, setIsClimbing] = useState(false)
  const [frameIndex, setFrameIndex] = useState(0)
  const [transitionMs, setTransitionMs] = useState(0)

  const [isReady, setIsReady] = useState(false)
  const prevStepRef = useRef(currentStep)
  const hasInitializedRef = useRef(false)
  const climbTimersRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const climbEndRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearClimbTimers = useCallback(() => {
    if (climbTimersRef.current) {
      clearInterval(climbTimersRef.current)
      climbTimersRef.current = null
    }
    if (climbEndRef.current) {
      clearTimeout(climbEndRef.current)
      climbEndRef.current = null
    }
  }, [])

  const remeasure = useCallback(() => {
    const nav = navRef.current
    if (!nav) return

    const circles = circleRefs.current.slice(0, stepCount)
    if (circles.length !== stepCount || circles.some((el) => !el)) return

    const next = measureCircleCenters(nav, circles as HTMLDivElement[])

    setPositions(next)

    if (!hasInitializedRef.current) {
      setPandaY(next[currentStep - 1] ?? 0)
      prevStepRef.current = currentStep
      hasInitializedRef.current = true
      setIsReady(true)
      return
    }

    if (!isClimbing) {
      setPandaY(next[currentStep - 1] ?? 0)
    }
  }, [circleRefs, currentStep, isClimbing, navRef, stepCount])

  useEffect(() => {
    const runMeasure = () => remeasure()
    runMeasure()

    const raf = requestAnimationFrame(runMeasure)
    const nav = navRef.current
    if (!nav) return () => cancelAnimationFrame(raf)

    const observer = new ResizeObserver(runMeasure)
    observer.observe(nav)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [navRef, remeasure])

  useEffect(() => {
    if (!hasInitializedRef.current || positions.length === 0) return

    const prevStep = prevStepRef.current
    if (prevStep === currentStep) return

    const targetY = positions[currentStep - 1]
    if (targetY === undefined) return

    clearClimbTimers()

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const stepDelta = Math.abs(currentStep - prevStep)
    const duration = prefersReducedMotion ? 0 : Math.max(480, stepDelta * MS_PER_STEP)

    prevStepRef.current = currentStep

    if (duration === 0) {
      setIsClimbing(false)
      setFrameIndex(0)
      setTransitionMs(0)
      setPandaY(targetY)
      return
    }

    setTransitionMs(duration)
    setIsClimbing(true)
    setFrameIndex(0)
    setPandaY(targetY)

    climbTimersRef.current = setInterval(() => {
      setFrameIndex((index) => (index + 1) % CLIMB_FRAMES.length)
    }, FRAME_MS)

    climbEndRef.current = setTimeout(() => {
      setIsClimbing(false)
      setFrameIndex(0)
      clearClimbTimers()
    }, duration)

    return clearClimbTimers
  }, [clearClimbTimers, currentStep, positions])

  useEffect(() => () => clearClimbTimers(), [clearClimbTimers])

  if (!isReady) return null

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-2 top-0 z-20 w-11 will-change-transform"
      style={{
        transform: `translate(-50%, -50%) translateY(${pandaY}px)`,
        transition:
          isClimbing && transitionMs > 0
            ? `transform ${transitionMs}ms cubic-bezier(0.33, 1, 0.68, 1)`
            : undefined,
      }}
    >
      <div className="relative h-[4.25rem] w-11">
        {CLIMB_FRAMES.map((src, index) => (
          <Image
            key={src}
            src={src}
            alt=""
            width={710}
            height={1189}
            unoptimized
            className={`absolute inset-0 h-full w-full object-contain object-bottom select-none transition-opacity duration-75 ${
              (!isClimbing && index === 0) || (isClimbing && frameIndex === index)
                ? 'opacity-100'
                : 'opacity-0'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
