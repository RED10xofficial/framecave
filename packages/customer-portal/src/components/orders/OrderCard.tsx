import { Order } from '@shared/types/order'
import { formatCurrency } from '@shared/utils/currency'
import { formatFrameLabel } from '@shared/constants/frames'
import { formatDateTime } from '@shared/utils/date'
import { OrderFrameThumbnail } from '@/components/orders/OrderFrameThumbnail'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { OrderShipmentInfo } from '@/components/orders/OrderShipmentInfo'

interface OrderCardProps {
  order: Order
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <article className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
      <OrderFrameThumbnail
        imageUrl={order.image_url}
        orderId={order.id}
        className="w-full aspect-[4/3] rounded-none border-0 border-b border-gray-100"
      />
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-semibold text-gray-900">{formatFrameLabel(order.frame_type, order.frame_name)}</h2>
            <p className="text-xs text-gray-400 mt-1">
              {formatDateTime(new Date(order.created_at))}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <OrderShipmentInfo order={order} />
        <div className="flex items-center justify-between pt-1 border-t border-gray-100">
          <span className="text-xs text-gray-400 font-mono">#{order.id.slice(0, 8)}</span>
          <span className="text-lg font-bold text-gray-900">{formatCurrency(order.amount)}</span>
        </div>
      </div>
    </article>
  )
}
