import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { User } from '@shared/types/user'
import type { SignUpInput } from '@shared/types/auth'
import { getMe, signIn, signInWithGoogle, signOut, signUp } from '../services/auth'
import {
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  getStoredUser,
  setStoredUser,
} from '../lib/storage'

interface AuthContextValue {
  user: User | null
  loading: boolean
  loginModalVisible: boolean
  openLoginModal: (onSuccess?: () => void) => void
  closeLoginModal: () => void
  login: (email: string, password: string) => Promise<User>
  loginWithGoogle: (idToken: string) => Promise<User>
  signup: (data: SignUpInput) => Promise<User>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [loginModalVisible, setLoginModalVisible] = useState(false)
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>()

  const persistUser = useCallback(async (nextUser: User | null) => {
    setUser(nextUser)
    if (nextUser) {
      await setStoredUser(JSON.stringify(nextUser))
    } else {
      await clearStoredTokens()
    }
  }, [])

  const restoreSession = useCallback(async () => {
    const accessToken = await getStoredAccessToken()
    const refreshToken = await getStoredRefreshToken()

    if (!accessToken && !refreshToken) {
      await persistUser(null)
      return null
    }

    const cached = await getStoredUser()
    if (cached) setUser(JSON.parse(cached))

    try {
      const { user: me } = await getMe()
      await persistUser(me)
      return me
    } catch {
      await clearStoredTokens()
      setUser(null)
      return null
    }
  }, [persistUser])

  useEffect(() => {
    restoreSession().finally(() => setLoading(false))
  }, [restoreSession])

  const openLoginModal = useCallback((onSuccess?: () => void) => {
    setOnLoginSuccess(() => onSuccess)
    setLoginModalVisible(true)
  }, [])

  const closeLoginModal = useCallback(() => {
    setLoginModalVisible(false)
    setOnLoginSuccess(undefined)
  }, [])

  const finishLogin = useCallback(
    async (loggedInUser: User) => {
      await persistUser(loggedInUser)
      closeLoginModal()
      onLoginSuccess?.()
    },
    [closeLoginModal, onLoginSuccess, persistUser]
  )

  const rejectAdminAccount = useCallback(async (loggedInUser: User) => {
    if (loggedInUser.user_type === 'admin') {
      await signOut()
      throw new Error('Admin accounts must use the admin portal.')
    }
    return loggedInUser
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await signIn({ email, password })
      const loggedInUser = await rejectAdminAccount(result.user)
      await finishLogin(loggedInUser)
      return loggedInUser
    },
    [finishLogin, rejectAdminAccount]
  )

  const loginWithGoogleHandler = useCallback(
    async (idToken: string) => {
      const result = await signInWithGoogle({ idToken })
      const loggedInUser = await rejectAdminAccount(result.user)
      await finishLogin(loggedInUser)
      return loggedInUser
    },
    [finishLogin, rejectAdminAccount]
  )

  const signup = useCallback(
    async (data: SignUpInput) => {
      const result = await signUp({ ...data, user_type: 'customer' })
      await finishLogin(result.user)
      return result.user
    },
    [finishLogin]
  )

  const logout = useCallback(async () => {
    await signOut()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      loginModalVisible,
      openLoginModal,
      closeLoginModal,
      login,
      loginWithGoogle: loginWithGoogleHandler,
      signup,
      logout,
    }),
    [
      user,
      loading,
      loginModalVisible,
      openLoginModal,
      closeLoginModal,
      login,
      loginWithGoogleHandler,
      signup,
      logout,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
