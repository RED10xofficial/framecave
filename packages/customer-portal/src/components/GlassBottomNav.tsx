'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getActiveNavIndex, navItems } from '@/lib/nav'

const ITEM_WIDTH = 75
const ITEM_HEIGHT = 45
const DOCK_PADDING = 3

export function GlassBottomNav() {
  const pathname = usePathname()
  const activeIndex = getActiveNavIndex(pathname)
  const dockRef = useRef<HTMLDivElement>(null)

  const pulseDock = () => {
    const dock = dockRef.current
    if (!dock) return
    dock.classList.remove('dock-tap')
    void dock.offsetWidth
    dock.classList.add('dock-tap')
  }

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 flex justify-center pointer-events-none pb-[calc(8px+env(safe-area-inset-bottom))] lg:hidden">
      <div
        ref={dockRef}
        className="glass-dock relative pointer-events-auto inline-flex items-center z-0"
        style={{ padding: DOCK_PADDING }}
        onAnimationEnd={(e) => {
          if (e.target === dockRef.current) {
            dockRef.current?.classList.remove('dock-tap')
          }
        }}
      >
        <div
          className="glass-dock-highlight absolute transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] pointer-events-none"
          style={{
            width: ITEM_WIDTH,
            height: ITEM_HEIGHT,
            borderRadius: ITEM_HEIGHT / 2,
            top: DOCK_PADDING,
            left: DOCK_PADDING,
            transform: `translateX(${activeIndex * ITEM_WIDTH}px)`,
          }}
        />

        {navItems.map((item, index) => {
          const active = index === activeIndex
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.href === '/' ? 'Home' : item.href.slice(1)}
              onClick={pulseDock}
              className={`relative z-10 inline-flex items-center justify-center transition-colors duration-200 ${
                active ? 'text-white' : 'text-white/60'
              }`}
              style={{ width: ITEM_WIDTH, height: ITEM_HEIGHT }}
            >
              <Icon size={20} strokeWidth={active ? 2.25 : 1.75} />
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export const DOCK_HEIGHT = DOCK_PADDING * 2 + ITEM_HEIGHT
