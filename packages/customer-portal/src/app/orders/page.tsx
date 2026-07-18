'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Order } from '@shared/types/order'
import { getOrdersPaginated } from '@shared/api/client'
import { useAuth } from '@/context/AuthProvider'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { OrderList } from '@/components/orders/OrderList'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { OrdersGridSkeleton } from '@/components/skeletons/OrderCardSkeleton'

const DESKTOP_PAGE_SIZE = 10
const MOBILE_PAGE_SIZE = 6

export default function OrdersPage() {
  const { user, openLoginModal } = useAuth()
  const userId = user?.id
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [page, setPage] = useState(1)
  const [mobilePage, setMobilePage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(true)

  const loadMoreRef = useRef<HTMLDivElement>(null)
  const fetchingRef = useRef(false)

  const fetchDesktopPage = useCallback(async (p: number) => {
    if (!userId) return
    setLoading(true)
    setError(null)
    try {
      const result = await getOrdersPaginated(userId, p, DESKTOP_PAGE_SIZE)
      setOrders(result.data)
      setTotalPages(result.pagination.totalPages)
      setTotal(result.pagination.total)
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Failed to load orders')
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [userId])

  const fetchMobilePage = useCallback(async (p: number, append: boolean) => {
    if (!userId || fetchingRef.current) return
    fetchingRef.current = true
    if (append) setLoadingMore(true)
    else {
      setLoading(true)
      setError(null)
    }

    try {
      const result = await getOrdersPaginated(userId, p, MOBILE_PAGE_SIZE)
      setOrders((prev) => (append ? [...prev, ...result.data] : result.data))
      setTotal(result.pagination.total)
      setTotalPages(result.pagination.totalPages)
      setHasMore(p < result.pagination.totalPages)
      setMobilePage(p)
    } catch (err) {
      console.error(err)
      if (!append) {
        setError(err instanceof Error ? err.message : 'Failed to load orders')
        setOrders([])
      }
    } finally {
      fetchingRef.current = false
      setLoading(false)
      setLoadingMore(false)
    }
  }, [userId])

  useEffect(() => {
    if (!userId) {
      setOrders([])
      setPage(1)
      setMobilePage(1)
      setHasMore(true)
      setError(null)
    }
  }, [userId])

  useEffect(() => {
    if (!userId || isDesktop !== true) return
    void fetchDesktopPage(page)
  }, [userId, isDesktop, page, fetchDesktopPage])

  useEffect(() => {
    if (!userId || isDesktop !== false) return
    void fetchMobilePage(1, false)
  }, [userId, isDesktop, fetchMobilePage])

  useEffect(() => {
    if (!userId || isDesktop !== false || !hasMore) return

    const node = loadMoreRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !fetchingRef.current) {
          void fetchMobilePage(mobilePage + 1, true)
        }
      },
      { rootMargin: '200px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [userId, isDesktop, hasMore, mobilePage, fetchMobilePage, orders.length])

  const handlePageChange = (p: number) => {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (isDesktop === null) {
    return (
      <div className="w-full px-4 lg:px-10 py-6 lg:py-10">
        <div className="sk rounded-2xl h-8 w-36 mb-6" />
        <OrdersGridSkeleton count={6} />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="w-full px-4 lg:px-10 py-16 flex justify-center">
        <div className="text-center max-w-lg">
          <h1 className="text-2xl font-bold text-gray-900">Your orders</h1>
          <p className="text-gray-500 mt-2 text-sm">Sign in to view and track your frame orders</p>
          <button type="button" onClick={() => openLoginModal()} className="btn-primary mt-8">
            Sign in
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full px-4 lg:px-10 py-6 lg:py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your orders</h1>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && orders.length === 0 ? (
        <OrdersGridSkeleton count={isDesktop ? 9 : 6} />
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-gray-500 text-sm bg-white rounded-2xl border border-gray-200">
          {BUILDER_COPY.orders.empty}
        </div>
      ) : (
        <OrderList
          orders={orders}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={isDesktop ? handlePageChange : undefined}
          paginationLoading={loading}
          loadMoreRef={loadMoreRef}
          loadingMore={loadingMore}
          hasMore={hasMore}
        />
      )}
    </div>
  )
}
