import type {
  AuthResponse,
  AuthTokens,
  GoogleSignInInput,
  MeResponse,
  SignInInput,
  SignUpInput,
} from '@shared/types/auth'
import { getApiBase } from '@shared/api/config'
import {
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  setStoredTokens,
} from '../lib/storage'

let refreshInFlight: Promise<boolean> | null = null

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = await getStoredRefreshToken()
  if (!refreshToken) return false

  try {
    const res = await fetch(`${getApiBase()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })

    const data = (await res.json().catch(() => ({}))) as AuthTokens & { error?: string }

    if (!res.ok) {
      await clearStoredTokens()
      return false
    }

    await setStoredTokens(data.accessToken, data.refreshToken)
    return true
  } catch {
    await clearStoredTokens()
    return false
  }
}

async function authenticatedFetch<T>(
  path: string,
  options: RequestInit = {},
  retried = false
): Promise<T> {
  const accessToken = await getStoredAccessToken()
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string>),
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const res = await fetch(`${getApiBase()}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))

  if (
    res.status === 401 &&
    !retried &&
    !path.includes('/auth/refresh') &&
    !path.includes('/auth/signin') &&
    !path.includes('/auth/google')
  ) {
    if (!refreshInFlight) {
      refreshInFlight = refreshAccessToken().finally(() => {
        refreshInFlight = null
      })
    }

    const refreshed = await refreshInFlight
    if (refreshed) {
      return authenticatedFetch<T>(path, options, true)
    }
  }

  if (!res.ok) {
    throw new Error((data as { error?: string }).error || res.statusText)
  }

  return data as T
}

export async function signIn(data: SignInInput): Promise<AuthResponse> {
  const response = await authenticatedFetch<AuthResponse>('/auth/signin', {
    method: 'POST',
    body: JSON.stringify(data),
  })

  await setStoredTokens(response.accessToken, response.refreshToken)
  return response
}

export async function signUp(data: SignUpInput): Promise<AuthResponse> {
  const response = await authenticatedFetch<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  })

  await setStoredTokens(response.accessToken, response.refreshToken)
  return response
}

export async function signInWithGoogle(data: GoogleSignInInput): Promise<AuthResponse> {
  const response = await authenticatedFetch<AuthResponse>('/auth/google', {
    method: 'POST',
    body: JSON.stringify(data),
  })

  await setStoredTokens(response.accessToken, response.refreshToken)
  return response
}

export async function signOut(): Promise<void> {
  const refreshToken = await getStoredRefreshToken()

  try {
    await authenticatedFetch('/auth/signout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    })
  } catch {
    // Clear local tokens even if server call fails
  }

  await clearStoredTokens()
}

export async function getMe(): Promise<MeResponse> {
  return authenticatedFetch<MeResponse>('/auth/me', { method: 'GET' })
}

export { authenticatedFetch }
