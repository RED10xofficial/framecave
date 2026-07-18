import { Home, ClipboardList, HelpCircle, type LucideIcon } from 'lucide-react'

export const navItems: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/orders', label: 'Orders', icon: ClipboardList },
  { href: '/help', label: 'Help', icon: HelpCircle },
]

export function getActiveNavIndex(pathname: string): number {
  if (pathname === '/') return 0
  const index = navItems.findIndex(
    (item) => item.href !== '/' && (pathname === item.href || pathname.startsWith(`${item.href}/`))
  )
  return index >= 0 ? index : 0
}
