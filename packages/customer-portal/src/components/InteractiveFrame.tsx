'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { RectangleHorizontal, RectangleVertical, Minus, Plus } from 'lucide-react'
import {
  PREMIUM_FRAME_COLOR,
  getResponsiveFrameLayout,
  type FrameOrientation,
} from '@shared/constants/frameLayout'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import type { CatalogFrame } from '@shared/types/frame'
import { frameHasPreviewOverlay } from '@shared/utils/frame'
import { FramePicker } from '@/components/frame-builder/FramePicker'

export interface AdjustData {
  scale: number
  offsetX: number
  offsetY: number
  orientation: FrameOrientation
}

interface InteractiveFrameProps {
  imageUrl: string
  adjustData: AdjustData
  onChange: (data: AdjustData) => void
  frames: CatalogFrame[]
  selectedFrame: CatalogFrame
  onFrameSelect: (frame: CatalogFrame) => void
}

const MIN_SCALE = 0.5
const MAX_SCALE = 3
const ZOOM_STEP = 0.15

const FRAME_3D_SHADOW =
  '0 1px 2px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.1), 0 16px 40px rgba(0,0,0,0.14), 0 32px 64px rgba(0,0,0,0.08)'

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function getTouchDistance(touches: React.TouchEvent['touches']) {
  const a = touches.item(0)
  const b = touches.item(1)
  if (!a || !b) return 0
  const dx = a.clientX - b.clientX
  const dy = a.clientY - b.clientY
  return Math.hypot(dx, dy)
}

export function InteractiveFrame({
  imageUrl,
  adjustData,
  onChange,
  frames,
  selectedFrame,
  onFrameSelect,
}: InteractiveFrameProps) {
  const orientation = adjustData.orientation ?? 'portrait'
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState<number | null>(null)
  const dragStart = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null)
  const pinchStart = useRef<{ distance: number; scale: number } | null>(null)

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => setContainerWidth(el.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const layout = getResponsiveFrameLayout(orientation, containerWidth ?? undefined)
  const displayScale = layout.scale
  const usesPreviewOverlay = frameHasPreviewOverlay(selectedFrame)

  const setOrientation = (next: FrameOrientation) => {
    if (next === orientation) return
    onChange({ orientation: next, scale: 1, offsetX: 0, offsetY: 0 })
  }

  const zoomIn = () => {
    onChange({
      ...adjustData,
      scale: clamp(adjustData.scale + ZOOM_STEP, MIN_SCALE, MAX_SCALE),
    })
  }

  const zoomOut = () => {
    onChange({
      ...adjustData,
      scale: clamp(adjustData.scale - ZOOM_STEP, MIN_SCALE, MAX_SCALE),
    })
  }

  const atMaxZoom = adjustData.scale >= MAX_SCALE - 0.001
  const atMinZoom = adjustData.scale <= MIN_SCALE + 0.001

  const onPointerDown = (e: React.PointerEvent) => {
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: adjustData.offsetX,
      offsetY: adjustData.offsetY,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragStart.current || pinchStart.current) return
    onChange({
      ...adjustData,
      offsetX: dragStart.current.offsetX + (e.clientX - dragStart.current.x) / displayScale,
      offsetY: dragStart.current.offsetY + (e.clientY - dragStart.current.y) / displayScale,
    })
  }

  const onPointerUp = (e: React.PointerEvent) => {
    dragStart.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.06 : 0.06
    onChange({
      ...adjustData,
      scale: clamp(adjustData.scale + delta, MIN_SCALE, MAX_SCALE),
    })
  }

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      dragStart.current = null
      pinchStart.current = {
        distance: getTouchDistance(e.touches),
        scale: adjustData.scale,
      }
    }
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 2 || !pinchStart.current) return
    e.preventDefault()
    const distance = getTouchDistance(e.touches)
    const ratio = distance / pinchStart.current.distance
    onChange({
      ...adjustData,
      scale: clamp(pinchStart.current.scale * ratio, MIN_SCALE, MAX_SCALE),
    })
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStart.current = null
    }
  }

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-3 w-full">
      {/* Orientation toggle + frame picker: wraps onto its own line on
          narrow screens instead of overflowing the container. */}
      <div className="flex flex-wrap items-center justify-center w-full gap-2">
        <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 shrink-0">
          <button
            type="button"
            onClick={() => setOrientation('portrait')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              orientation === 'portrait'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <RectangleVertical className="h-4 w-4" strokeWidth={1.75} />
            {BUILDER_COPY.adjust.portrait}
          </button>
          <button
            type="button"
            onClick={() => setOrientation('landscape')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              orientation === 'landscape'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <RectangleHorizontal className="h-4 w-4" strokeWidth={1.75} />
            {BUILDER_COPY.adjust.landscape}
          </button>
        </div>
        <FramePicker frames={frames} selectedFrame={selectedFrame} onSelect={onFrameSelect} />
      </div>

      {/* Frame: sized to fit the measured container width so it never
          overflows in either orientation, with border/mat scaled to match. */}
      <div
        className="relative rounded-sm transition-all duration-300"
        style={{
          width: layout.frameWidth,
          height: layout.frameHeight,
          boxShadow: FRAME_3D_SHADOW,
        }}
      >
        <div
          className="interactive-frame absolute inset-0 box-border transition-all duration-300"
          style={{
            backgroundColor: usesPreviewOverlay ? 'transparent' : PREMIUM_FRAME_COLOR,
            padding: layout.borderWidth,
          }}
        >
          <div
            className="h-full w-full bg-white flex items-center justify-center box-border"
            style={{ padding: layout.matInset }}
          >
            <div
              className="relative overflow-hidden bg-white touch-none cursor-grab active:cursor-grabbing"
              style={{
                width: layout.viewportWidth,
                height: layout.viewportHeight,
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={onWheel}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <img
                src={imageUrl}
                alt="Adjust inside frame"
                draggable={false}
                className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
                style={{
                  transform: `translate(${adjustData.offsetX * displayScale}px, ${adjustData.offsetY * displayScale}px) scale(${adjustData.scale})`,
                  transformOrigin: 'center center',
                }}
              />
            </div>
          </div>
        </div>
        {usesPreviewOverlay ? (
          <img
            key={selectedFrame.id}
            src={selectedFrame.preview_image}
            alt=""
            aria-hidden
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full select-none object-fill"
          />
        ) : null}
      </div>

      {/* Zoom controls sit below the frame so they never need extra
          horizontal room next to it (which used to overflow on mobile). */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={zoomOut}
          disabled={atMinZoom}
          aria-label={BUILDER_COPY.adjust.zoomOut}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-sm transition-colors hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-4 w-4" strokeWidth={2} />
        </button>
        <span className="w-11 text-center text-xs font-medium tabular-nums text-gray-400">
          {Math.round(adjustData.scale * 100)}%
        </span>
        <button
          type="button"
          onClick={zoomIn}
          disabled={atMaxZoom}
          aria-label={BUILDER_COPY.adjust.zoomIn}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-sm transition-colors hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      <p className="text-sm text-center text-gray-500">{BUILDER_COPY.adjust.hint}</p>
    </div>
  )
}
