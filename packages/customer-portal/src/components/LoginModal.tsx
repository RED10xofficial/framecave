'use client'

import { useState } from 'react'
import { type CredentialResponse } from '@react-oauth/google'
import { useAuth } from '@/context/AuthProvider'
import { loaderMessage } from '@shared/constants/loaderCopy'
import { ButtonSpinner } from '@/components/ButtonSpinner'
import { GoogleSignInButton } from '@/components/GoogleSignInButton'

type AuthMode = 'signin' | 'signup'

export function LoginModal() {
  const { loginModalOpen, closeLoginModal, login, loginWithGoogle, signup } = useAuth()

  const [mode, setMode] = useState<AuthMode>('signin')
  const [fullname, setFullname] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const googleConfigured = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

  if (!loginModalOpen) return null

  const reset = () => {
    setError(null)
    setFullname('')
    setPhone('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setMode('signin')
  }

  const handleClose = () => {
    reset()
    closeLoginModal()
  }

  const run = async (action: () => Promise<unknown>) => {
    setError(null)
    setSubmitting(true)
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleSuccess = (response: CredentialResponse) => {
    if (!response.credential) {
      setError('Google sign-in failed — no credential returned')
      return
    }
    void run(() => loginWithGoogle(response.credential!))
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        return
      }
      await run(() =>
        signup({
          fullname: fullname.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        })
      )
      return
    }

    await run(() => login(email, password))
  }

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close login"
        className="sheet-backdrop animate-backdrop-in"
        onClick={handleClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="sheet-panel w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 pb-8 sm:pb-6 animate-slide-up sm:animate-backdrop-in"
      >
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-6 sm:hidden" />

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {mode === 'signin' ? 'Sign in to continue' : 'Create your account'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-xl text-sm">{error}</div>
        )}

        {/* Google sign-in */}
        <div className="mb-6">
          {googleConfigured ? (
            <GoogleSignInButton
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google sign-in failed')}
              disabled={submitting}
            />
          ) : (
            <p className="text-sm text-center text-gray-500">
              Google sign-in is not configured yet.
            </p>
          )}
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-gray-400">or use email</span>
          </div>
        </div>

        {/* Sign in / Sign up toggle */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('signin')
              setError(null)
            }}
            className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              mode === 'signin' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError(null)
            }}
            className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              mode === 'signup' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <input
                type="text"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                placeholder="Full name"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
              />
            </>
          )}

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            required
            autoComplete="email"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            minLength={8}
            required
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />

          {mode === 'signup' && (
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              minLength={8}
              required
              autoComplete="new-password"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
            />
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full disabled:opacity-50"
          >
            {submitting ? (
              <span className="inline-flex items-center justify-center gap-2">
                <ButtonSpinner />
                {loaderMessage(mode === 'signup' ? 'signup' : 'login')}
              </span>
            ) : mode === 'signup' ? (
              'Create account'
            ) : (
              'Sign in with email'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
