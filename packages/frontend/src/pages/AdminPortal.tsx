import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useOrders } from '../hooks/useOrders'
import { OrderTable } from '../components/OrderTable'
import { updateOrderStatus } from '@shared/api/client'
import type { OrderStatus } from '@shared'

export function AdminPortal() {
  const { user, logout } = useAuth()
  const { orders, loading, refetch } = useOrders(undefined, true)
  const [error, setError] = useState<string | null>(null)

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status)
      refetch()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status')
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Please log in to access the admin portal.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">FrameCave Admin Portal</h1>
        <button onClick={logout} className="text-sm text-gray-600 hover:text-gray-900">
          Logout
        </button>
      </header>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>
      )}

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">All Orders</h2>
        {loading ? (
          <p>Loading orders...</p>
        ) : (
          <OrderTable orders={orders} isAdmin onStatusChange={handleStatusChange} />
        )}
      </div>
    </div>
  )
}
