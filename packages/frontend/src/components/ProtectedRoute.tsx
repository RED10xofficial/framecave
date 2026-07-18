import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { UserType } from '@shared'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredType?: UserType
}

export function ProtectedRoute({ children, requiredType }: ProtectedRouteProps) {
  const { user, loading } = useAuth(requiredType)
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requiredType && user.user_type !== requiredType) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
