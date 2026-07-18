'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { X } from 'lucide-react'

type ViewState = 'waiting' | 'open' | 'closing' | 'minimized'
type PanelAnim = 'opening' | 'idle' | 'closing'

const BOTTOM =
  'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 sm:right-6 lg:bottom-6'

const MAC_OPEN_MS = 520
const MAC_CLOSE_MS = 380

/** Bottom-right instruction on step 2 — macOS dock-style open/close from the panda FAB. */
export function AdjustInstructionCallout() {
  const [portalReady, setPortalReady] = useState(false)
  const [view, setView] = useState<ViewState>('waiting')
  const [panelAnim, setPanelAnim] = useState<PanelAnim>('idle')

  useEffect(() => {
    setPortalReady(true)
  }, [])

  useEffect(() => {
    if (view !== 'waiting') return
    const timer = window.setTimeout(() => {
      setView('open')
      setPanelAnim('opening')
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [view])

  useEffect(() => {
    if (view !== 'open' || panelAnim !== 'opening') return
    const timer = window.setTimeout(() => setPanelAnim('idle'), MAC_OPEN_MS)
    return () => window.clearTimeout(timer)
  }, [view, panelAnim])

  useEffect(() => {
    if (view !== 'closing') return
    const timer = window.setTimeout(() => {
      setView('minimized')
      setPanelAnim('idle')
    }, MAC_CLOSE_MS)
    return () => window.clearTimeout(timer)
  }, [view])

  const openCallout = () => {
    setView('open')
    setPanelAnim('opening')
  }

  const dismiss = () => {
    setPanelAnim('closing')
    setView('closing')
  }

  if (!portalReady) return null

  const panelVisible = view === 'open' || view === 'closing'
  const panelAnimClass =
    panelAnim === 'opening'
      ? 'animate-mac-dock-open'
      : panelAnim === 'closing'
        ? 'animate-mac-dock-close'
        : ''

  const backdropAnimClass =
    view === 'closing' ? 'animate-mac-backdrop-close' : 'animate-mac-backdrop-open'

  return createPortal(
    <>
      {panelVisible && (
        <>
          <div
            className={`fixed inset-0 z-[100] bg-black/25 pointer-events-none ${backdropAnimClass}`}
            aria-hidden
          />

          <div
            role="dialog"
            aria-modal="false"
            aria-label="Photo adjustment notice"
            className={`fixed z-[101] w-[min(92vw,28rem)] sm:w-[min(90vw,32rem)] origin-bottom-right ${BOTTOM} ${panelAnimClass}`}
          >
            <div className="relative">
              <button
                type="button"
                onClick={dismiss}
                aria-label="Dismiss instruction"
                className="absolute -top-2.5 -right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-md transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                <X className="h-4 w-4" strokeWidth={2.25} />
              </button>

              <Image
                src="/instruction.png"
                alt="We may make minor adjustments to your uploaded photo, such as cropping, positioning, brightness, contrast, or color enhancement, to ensure it fits the selected frame properly and looks visually appealing."
                width={1572}
                height={651}
                className="h-auto w-full"
                unoptimized
              />
            </div>
          </div>
        </>
      )}

      {view === 'minimized' && (
        <button
          type="button"
          onClick={openCallout}
          aria-label="Show photo adjustment notice"
          className={`fixed z-[101] ${BOTTOM} animate-instruction-fab flex h-16 w-16 items-center justify-center transition-transform hover:scale-105 active:scale-95`}
        >
          <Image
            src="/panda-speech-bubble.png"
            alt=""
            width={662}
            height={503}
            className="h-full w-full object-contain"
            unoptimized
            aria-hidden
          />
        </button>
      )}
    </>,
    document.body
  )
}
