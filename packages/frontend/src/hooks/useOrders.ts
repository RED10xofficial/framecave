import { useState, useEffect, useCallback } from 'react'
import { Order } from '@shared'
import { getOrders, getAllOrders } from '@shared/api/client'

export function useOrders(userId?: string, isAdmin = false) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const data = isAdmin ? await getAllOrders() : await getOrders(userId!)
      setOrders(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }, [userId, isAdmin])

  useEffect(() => {
    if (isAdmin || userId) {
      fetchOrders()
    } else {
      setLoading(false)
    }
  }, [userId, isAdmin, fetchOrders])

  return { orders, loading, error, refetch: fetchOrders }
}
