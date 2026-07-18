import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table'
import { Order, OrderStatus } from '@shared'
import { formatCurrency, formatDateTime, formatOrderStatus, getFrameDownloadName } from '@shared'
import { formatFrameLabel, ORDER_STATUSES } from '@shared/constants/frames'

interface OrderTableProps {
  orders: Order[]
  onStatusChange?: (orderId: string, status: OrderStatus) => void
  isAdmin?: boolean
}

const columnHelper = createColumnHelper<Order>()

export function OrderTable({ orders, onStatusChange, isAdmin = false }: OrderTableProps) {
  const columns = [
    columnHelper.display({
      id: 'frame_image',
      header: 'Frame',
      cell: (info) => {
        const url = info.row.original.image_url
        return url ? (
          <div className="flex items-center gap-2">
            <img src={url} alt="Frame" className="w-12 h-14 object-cover rounded border" />
            <a
              href={url}
              download={getFrameDownloadName(info.row.original.id)}
              className="text-xs text-blue-600 hover:underline"
            >
              Download
            </a>
          </div>
        ) : (
          '—'
        )
      },
    }),
    columnHelper.accessor('id', { header: 'Order ID', cell: (info) => info.getValue().slice(0, 8) }),
    columnHelper.accessor('frame_type', {
      header: 'Frame',
      cell: (info) => formatFrameLabel(info.getValue()),
    }),
    columnHelper.accessor('amount', {
      header: 'Amount',
      cell: (info) => formatCurrency(info.getValue()),
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: (info) => {
        const status = info.getValue()
        if (isAdmin && onStatusChange) {
          return (
            <select
              value={status}
              onChange={(e) => onStatusChange(info.row.original.id, e.target.value as OrderStatus)}
              className="border rounded px-2 py-1 text-sm"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {formatOrderStatus(s)}
                </option>
              ))}
            </select>
          )
        }
        return <span>{formatOrderStatus(status)}</span>
      },
    }),
    columnHelper.accessor('created_at', {
      header: 'Date',
      cell: (info) => formatDateTime(new Date(info.getValue())),
    }),
  ]

  const table = useReactTable({
    data: orders,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
