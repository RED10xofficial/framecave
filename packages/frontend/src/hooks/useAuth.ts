import { useState, useEffect, useCallback } from 'react'
import {
  User,
  UserType,
  SignUpInput,
  signIn,
  signUp,
  signOut,
  getMe,
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  USER_STORAGE_KEY,
} from '@shared'

export function useAuth(requiredType?: UserType) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const persistUser = (nextUser: User | null) => {
    setUser(nextUser)
    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  }

  const restoreSession = useCallback(async () => {
    const accessToken = getStoredAccessToken()
    const refreshToken = getStoredRefreshToken()

    if (!accessToken && !refreshToken) {
      persistUser(null)
      return null
    }

    try {
      const { user: me } = await getMe()
      persistUser(me)
      return me
    } catch {
      clearStoredTokens()
      persistUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem(USER_STORAGE_KEY)
    if (stored) {
      setUser(JSON.parse(stored))
    }
    restoreSession().finally(() => setLoading(false))
  }, [restoreSession])

  const login = async (email: string, password: string) => {
    setError(null)
    const result = await signIn({ email, password })
    if (requiredType && result.user.user_type !== requiredType) {
      await signOut()
      throw new Error(
        requiredType === 'admin'
          ? 'This account is not an admin. Use the customer portal to sign in.'
          : 'Admin accounts must use the admin portal.'
      )
    }
    persistUser(result.user)
    return result.user
  }

  const signup = async (data: SignUpInput) => {
    setError(null)
    const payload = { ...data, user_type: data.user_type ?? requiredType ?? 'customer' }
    const result = await signUp(payload)
    persistUser(result.user)
    return result.user
  }

  const logout = async () => {
    await signOut()
    persistUser(null)
  }

  return { user, loading, error, login, signup, logout, refresh: restoreSession, setError }
}
