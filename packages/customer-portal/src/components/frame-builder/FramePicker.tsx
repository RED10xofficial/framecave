'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { CatalogFrame } from '@shared/types/frame'
import { FramePriceDisplay } from '@/components/frame-builder/FramePriceDisplay'

interface FramePickerProps {
  frames: CatalogFrame[]
  selectedFrame: CatalogFrame
  onSelect: (frame: CatalogFrame) => void
}

export function FramePicker({ frames, selectedFrame, onSelect }: FramePickerProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDocClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [open])

  const frame = frames[0] ?? selectedFrame

  if (frames.length <= 1) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 shadow-sm shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={frame.image} alt="" className="h-8 w-8 rounded-md object-cover bg-gray-100" />
        <div className="text-left min-w-0">
          <p className="text-xs font-semibold text-gray-900 truncate max-w-[100px]">{frame.name}</p>
          <FramePriceDisplay frame={frame} size="sm" />
        </div>
      </div>
    )
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 shadow-sm hover:border-indigo-200 transition-colors"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={selectedFrame.image}
          alt=""
          className="h-8 w-8 rounded-md object-cover bg-gray-100"
        />
        <div className="text-left min-w-0">
          <p className="text-xs font-semibold text-gray-900 truncate max-w-[100px] sm:max-w-[160px]">
            {selectedFrame.name}
          </p>
          <FramePriceDisplay frame={selectedFrame} size="sm" />
        </div>
        <ChevronDown
          className={`h-3.5 w-3.5 text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-20 mt-2 w-[min(100vw-2rem,280px)] rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
          {frames.map((f) => {
            const isSelected = f.id === selectedFrame.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  onSelect(f)
                  setOpen(false)
                }}
                className={`flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-gray-50 ${
                  isSelected ? 'bg-indigo-50/60' : ''
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.image} alt="" className="h-10 w-10 rounded-lg object-cover bg-gray-100 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900 truncate">{f.name}</p>
                  <FramePriceDisplay frame={f} size="sm" />
                </div>
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
