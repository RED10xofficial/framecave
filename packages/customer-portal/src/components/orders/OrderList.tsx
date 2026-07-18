'use client'

import type { RefObject } from 'react'
import { Order } from '@shared/types/order'
import { formatCurrency } from '@shared/utils/currency'
import { formatFrameLabel } from '@shared/constants/frames'
import { formatDateTime } from '@shared/utils/date'
import { OrderFrameThumbnail } from '@/components/orders/OrderFrameThumbnail'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { OrderShipmentInfo } from '@/components/orders/OrderShipmentInfo'
import { OrderCard } from '@/components/orders/OrderCard'
import { Pagination } from '@/components/orders/Pagination'

interface OrderListProps {
  orders: Order[]
  /** Desktop table pagination */
  page?: number
  totalPages?: number
  total?: number
  onPageChange?: (page: number) => void
  paginationLoading?: boolean
  /** Mobile/tablet card grid — infinite scroll sentinel */
  loadMoreRef?: RefObject<HTMLDivElement | null>
  loadingMore?: boolean
  hasMore?: boolean
}

export function OrderList({
  orders,
  page = 1,
  totalPages = 1,
  total = orders.length,
  onPageChange,
  paginationLoading,
  loadMoreRef,
  loadingMore,
  hasMore,
}: OrderListProps) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden lg:block bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                <th className="text-left font-semibold text-gray-600 px-5 py-3.5 w-[88px]">Frame</th>
                <th className="text-left font-semibold text-gray-600 px-5 py-3.5">Product</th>
                <th className="text-left font-semibold text-gray-600 px-5 py-3.5">Date</th>
                <th className="text-left font-semibold text-gray-600 px-5 py-3.5">Status</th>
                <th className="text-left font-semibold text-gray-600 px-5 py-3.5">Shipment</th>
                <th className="text-right font-semibold text-gray-600 px-5 py-3.5">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders?.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-4">
                    <OrderFrameThumbnail
                      imageUrl={order.image_url}
                      orderId={order.id}
                      className="w-14 h-[72px] rounded-lg"
                    />
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-900">{formatFrameLabel(order.frame_type, order.frame_name)}</p>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">#{order.id.slice(0, 8)}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                    {formatDateTime(new Date(order.created_at))}
                  </td>
                  <td className="px-5 py-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-4 min-w-[180px]">
                    {order.delivery_partner_name || order.shipment_number ? (
                      <OrderShipmentInfo order={order} />
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-gray-900 whitespace-nowrap">
                    {formatCurrency(order.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {onPageChange && (
          <div className="px-5 pb-5 border-t border-gray-100">
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              onPageChange={onPageChange}
              disabled={paginationLoading}
            />
          </div>
        )}
      </div>

      {/* Mobile + tablet card grid */}
      <div className="lg:hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 min-[900px]:grid-cols-3 gap-4">
          {orders?.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>

        <div ref={loadMoreRef} className="h-4" aria-hidden />

        {loadingMore && (
          <div className="grid grid-cols-1 md:grid-cols-2 min-[900px]:grid-cols-3 gap-4 pt-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="sk-card rounded-2xl overflow-hidden">
                <div className="sk w-full aspect-[4/3] rounded-none border-0" />
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="sk h-4 w-3/4 rounded-xl" />
                      <div className="sk h-3 w-1/2 rounded-xl" />
                    </div>
                    <div className="sk h-6 w-20 rounded-full" />
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                    <div className="sk h-3 w-20 rounded-xl" />
                    <div className="sk h-5 w-16 rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loadingMore && !hasMore && orders.length > 0 && (
          <p className="text-center text-xs text-gray-400 py-6">All orders loaded</p>
        )}
      </div>
    </>
  )
}
