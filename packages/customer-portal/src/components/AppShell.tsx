'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronDown, HelpCircle, LogIn, LogOut, User as UserIcon } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { GlassBottomNav } from '@/components/GlassBottomNav'
import { SidebarNav } from '@/components/SidebarNav'
import { LoginModal } from '@/components/LoginModal'
import { useAuth } from '@/context/AuthProvider'

function profileInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?'
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const { user, loading, openLoginModal, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:h-dvh lg:max-h-dvh lg:overflow-hidden">
      <header className="shrink-0 z-30 bg-white border-b border-gray-200 pt-[env(safe-area-inset-top)]">
        <div className="px-4 lg:px-8 h-14 flex items-center justify-between">
          <Logo height={28} priority />

          {loading ? (
            <div className="sk w-28 h-9 rounded-full" />
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Open profile menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-transparent hover:border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div
                  className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${
                    user ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'
                  }`}
                  aria-hidden
                >
                  {user ? profileInitial(user.fullname) : <UserIcon className="w-4 h-4" strokeWidth={2} />}
                </div>
                <span className="text-sm font-medium text-gray-700 truncate max-w-[100px] sm:max-w-[160px]">
                  {user ? user.fullname.split(' ')[0] : 'Guest'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                  strokeWidth={2}
                />
              </button>

              {menuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close menu"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={closeMenu}
                  />
                  <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden py-1.5 animate-backdrop-in">
                    <div className="flex items-center gap-3 px-4 py-3">
                      <div
                        className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${
                          user ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'
                        }`}
                        aria-hidden
                      >
                        {user ? profileInitial(user.fullname) : <UserIcon className="w-4 h-4" strokeWidth={2} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user ? user.fullname : 'Guest'}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user ? user.email : 'Not signed in'}
                        </p>
                      </div>
                    </div>
                    <div className="h-px bg-gray-100 my-1.5" />
                    <Link
                      href="/help"
                      onClick={closeMenu}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <HelpCircle className="w-[17px] h-[17px] text-gray-400" strokeWidth={2} />
                      Help
                    </Link>
                    <div className="h-px bg-gray-100 my-1.5" />
                    {user ? (
                      <button
                        type="button"
                        onClick={() => {
                          closeMenu()
                          logout()
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-[17px] h-[17px]" strokeWidth={2} />
                        Logout
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          closeMenu()
                          openLoginModal()
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                      >
                        <LogIn className="w-[17px] h-[17px] text-gray-400" strokeWidth={2} />
                        Sign in
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-1 min-h-0 lg:overflow-hidden">
        <aside className="hidden lg:flex lg:w-56 lg:shrink-0 lg:overflow-hidden bg-white border-r border-gray-200 px-4 py-6">
          <SidebarNav />
        </aside>

        <main
          className={`flex-1 min-w-0 min-h-0 w-full bg-gray-50 overflow-y-auto pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-0 ${
            isHome ? 'max-w-lg mx-auto lg:max-w-none lg:mx-0' : ''
          }`}
        >
          {children}
        </main>
      </div>

      <div className="lg:hidden">
        <GlassBottomNav />
      </div>
      <LoginModal />
    </div>
  )
}
