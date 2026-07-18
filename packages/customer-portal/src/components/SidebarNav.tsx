'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getActiveNavIndex, navItems } from '@/lib/nav'

export function SidebarNav() {
  const pathname = usePathname()
  const activeIndex = getActiveNavIndex(pathname)

  return (
    <nav className="flex flex-col gap-1 w-full">
      {navItems.map((item, index) => {
        const active = index === activeIndex
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              active
                ? 'bg-gray-900 text-white'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <Icon size={20} strokeWidth={active ? 2.25 : 1.75} />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
