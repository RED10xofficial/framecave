import { useState, useEffect } from 'react'
import { User } from '@shared'

const STORAGE_KEY = 'framecave_user'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      setUser(JSON.parse(stored))
    }
  }, [])

  const login = async (email: string) => {
    const mockUser: User = {
      id: crypto.randomUUID(),
      email,
      created_at: new Date(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUser))
    setUser(mockUser)
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return { user, login, logout }
}
