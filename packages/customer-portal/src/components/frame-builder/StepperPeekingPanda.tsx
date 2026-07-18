'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

const MOVE_MS = 480
const PANDA_SIZE = 25
const PANDA_TOP = -20

interface StepperPeekingPandaProps {
  currentStep: number
  stepCount: number
  circleRefs: React.MutableRefObject<(HTMLDivElement | null)[]>
  containerRef: React.RefObject<HTMLElement | null>
}

function measureCircleCentersX(
  container: HTMLElement,
  circles: HTMLDivElement[]
): number[] {
  const containerLeft = container.getBoundingClientRect().left
  return circles.map((el) => {
    const rect = el.getBoundingClientRect()
    return rect.left - containerLeft + rect.width / 2
  })
}

export function StepperPeekingPanda({
  currentStep,
  stepCount,
  circleRefs,
  containerRef,
}: StepperPeekingPandaProps) {
  const [pandaX, setPandaX] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const hasInitializedRef = useRef(false)

  const remeasure = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    const circles = circleRefs.current.slice(0, stepCount)
    if (circles.length !== stepCount || circles.some((el) => !el)) return

    const next = measureCircleCentersX(container, circles as HTMLDivElement[])

    if (!hasInitializedRef.current) {
      setPandaX(next[currentStep - 1] ?? 0)
      hasInitializedRef.current = true
      setIsReady(true)
      return
    }

    setPandaX(next[currentStep - 1] ?? 0)
  }, [circleRefs, containerRef, currentStep, stepCount])

  useEffect(() => {
    const runMeasure = () => remeasure()
    runMeasure()

    const raf = requestAnimationFrame(runMeasure)
    const container = containerRef.current
    if (!container) return () => cancelAnimationFrame(raf)

    const observer = new ResizeObserver(runMeasure)
    observer.observe(container)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [containerRef, remeasure])

  if (!isReady) return null

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-20 -translate-x-1/2"
      style={{
        top: PANDA_TOP,
        left: pandaX,
        width: PANDA_SIZE,
        height: PANDA_SIZE,
        transition: `left ${MOVE_MS}ms cubic-bezier(0.33, 1, 0.68, 1)`,
      }}
    >
      <Image
        src="/peeking-panda.png"
        alt=""
        width={PANDA_SIZE}
        height={PANDA_SIZE}
        unoptimized
        className="h-[25px] w-[25px] select-none object-contain"
      />
    </div>
  )
}
