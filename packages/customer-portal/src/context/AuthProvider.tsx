'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  User,
  SignUpInput,
  signIn,
  signInWithGoogle,
  signUp,
  signOut,
  getMe,
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  USER_STORAGE_KEY,
} from '@shared'

interface AuthContextValue {
  user: User | null
  loading: boolean
  loginModalOpen: boolean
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
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>()

  const persistUser = useCallback((nextUser: User | null) => {
    setUser(nextUser)
    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  }, [])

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
  }, [persistUser])

  useEffect(() => {
    const stored = localStorage.getItem(USER_STORAGE_KEY)
    if (stored) setUser(JSON.parse(stored))
    restoreSession().finally(() => setLoading(false))
  }, [restoreSession])

  const openLoginModal = useCallback((onSuccess?: () => void) => {
    setOnLoginSuccess(() => onSuccess)
    setLoginModalOpen(true)
  }, [])

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false)
    setOnLoginSuccess(undefined)
  }, [])

  const finishLogin = useCallback(
    async (loggedInUser: User) => {
      persistUser(loggedInUser)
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
    persistUser(null)
  }, [persistUser])

  const value = useMemo(
    () => ({
      user,
      loading,
      loginModalOpen,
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
      loginModalOpen,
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
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
