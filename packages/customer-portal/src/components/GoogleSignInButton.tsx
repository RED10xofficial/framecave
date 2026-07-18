'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google'

interface GoogleSignInButtonProps {
  onSuccess: (response: CredentialResponse) => void
  onError: () => void
  disabled?: boolean
}

/** Google logo SVG — matches Google's brand colours */
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

/**
 * Full-width Google sign-in button.
 *
 * Google's iframe button ignores percentage widths and shrinks to a fixed
 * "Continue as …" size once it loads. We render our own full-width label and
 * stretch an invisible Google button overlay so the click target always matches
 * the rest of the form controls.
 */
export function GoogleSignInButton({ onSuccess, onError, disabled }: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  // Google accepts 120–400 px; we measure the container and cap at 400.
  const googleWidth = containerWidth > 0 ? Math.min(400, Math.floor(containerWidth)) : 400
  const scaleX = containerWidth > 0 && googleWidth > 0 ? containerWidth / googleWidth : 1

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return

    const update = () => setContainerWidth(el.clientWidth)
    update()

    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-12 ${disabled ? 'pointer-events-none opacity-50' : ''}`}
    >
      {/* Visible, always full-width button */}
      <div
        aria-hidden
        className="absolute inset-0 z-0 flex items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 font-medium text-gray-800"
      >
        <GoogleIcon />
        Continue with Google
      </div>

      {/* Invisible Google iframe — scaled horizontally to cover the full width */}
      {containerWidth > 0 && (
        <div className="absolute inset-0 z-10 overflow-hidden rounded-xl opacity-[0.01]">
          <div
            style={{
              width: googleWidth,
              transform: `scaleX(${scaleX})`,
              transformOrigin: 'left center',
            }}
          >
            <GoogleLogin
              onSuccess={onSuccess}
              onError={onError}
              useOneTap={false}
              type="standard"
              theme="outline"
              size="large"
              width={googleWidth}
              text="continue_with"
              shape="rectangular"
              auto_select={false}
            />
          </div>
        </div>
      )}
    </div>
  )
}
