'use client'

import { useEffect, useState } from 'react'
import { Order } from '@shared'
import { getOrders } from '@shared/api/client'
import { formatCurrency, formatDateTime } from '@shared'

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, get userId from auth session
    const userId = localStorage.getItem('framecave_user_id')
    if (userId) {
      getOrders(userId)
        .then(setOrders)
        .catch(console.error)
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  if (loading) {
    return (
      <section className="container mx-auto px-4 py-12 text-center">
        <p>Loading orders...</p>
      </section>
    )
  }

  return (
    <section className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <p className="text-gray-600">
          No orders yet. <a href="/upload" className="text-indigo-600 hover:underline">Upload a photo</a> to get started.
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow p-6 flex justify-between items-center">
              <div>
                <p className="font-medium capitalize">{order.frame_type} Frame</p>
                <p className="text-sm text-gray-500">{formatDateTime(new Date(order.created_at))}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatCurrency(order.amount)}</p>
                <span className="text-sm capitalize text-gray-600">{order.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
