import { useAuth } from '../hooks/useAuth'
import { useOrders } from '../hooks/useOrders'
import { OrderTable } from '../components/OrderTable'

export function OrdersPage() {
  const { user } = useAuth()
  const { orders, loading, error } = useOrders(user?.id)

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Please log in to view your orders.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>
      )}

      <div className="card">
        {loading ? <p>Loading orders...</p> : <OrderTable orders={orders} />}
      </div>
    </div>
  )
}
