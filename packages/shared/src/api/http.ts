import { getApiBase } from './config'
import {
  ACCESS_TOKEN_STORAGE_KEY,
  REFRESH_TOKEN_STORAGE_KEY,
  type AuthTokens,
} from '../types/auth'

let refreshInFlight: Promise<boolean> | null = null

export function getStoredAccessToken(): string | null {
  if (typeof localStorage === 'undefined') return null
  return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
}

export function getStoredRefreshToken(): string | null {
  if (typeof localStorage === 'undefined') return null
  return localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)
}

/** @deprecated Use getStoredAccessToken */
export function getStoredToken(): string | null {
  return getStoredAccessToken()
}

export function setStoredTokens(accessToken: string, refreshToken: string): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken)
}

/** @deprecated Use setStoredTokens */
export function setStoredToken(token: string): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token)
}

export function clearStoredTokens(): void {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY)
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
}

/** @deprecated Use clearStoredTokens */
export function clearStoredToken(): void {
  clearStoredTokens()
}

export function buildHeaders(token?: string | null, json = true): HeadersInit {
  const headers: Record<string, string> = {}
  if (json) headers['Content-Type'] = 'application/json'

  const authToken = token ?? getStoredAccessToken()
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`

  return headers
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getStoredRefreshToken()
  if (!refreshToken) return false

  try {
    const res = await fetch(`${getApiBase()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })

    const data = (await res.json().catch(() => ({}))) as AuthTokens & { error?: string }

    if (!res.ok) {
      clearStoredTokens()
      return false
    }

    setStoredTokens(data.accessToken, data.refreshToken)
    return true
  } catch {
    clearStoredTokens()
    return false
  }
}

function usesJsonContentType(body: RequestInit['body']): boolean {
  return body == null || typeof body === 'string'
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
  retried = false
): Promise<T> {
  const res = await fetch(`${getApiBase()}${path}`, {
    ...options,
    headers: {
      ...buildHeaders(token, usesJsonContentType(options.body)),
      ...(options.headers as Record<string, string>),
    },
  })

  const data = await res.json().catch(() => ({}))

  if (res.status === 401 && !retried && !path.includes('/auth/refresh') && !path.includes('/auth/signin') && !path.includes('/auth/signup')) {
    if (!refreshInFlight) {
      refreshInFlight = refreshAccessToken().finally(() => {
        refreshInFlight = null
      })
    }

    const refreshed = await refreshInFlight
    if (refreshed) {
      return apiFetch<T>(path, options, getStoredAccessToken(), true)
    }
  }

  if (!res.ok) {
    throw new Error((data as { error?: string }).error || res.statusText)
  }

  return data as T
}
