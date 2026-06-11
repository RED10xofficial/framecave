import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table'
import { Order, OrderStatus } from '@shared'
import { formatCurrency, formatDateTime } from '@shared'

interface OrderTableProps {
  orders: Order[]
  onStatusChange?: (orderId: string, status: OrderStatus) => void
  isAdmin?: boolean
}

const columnHelper = createColumnHelper<Order>()

export function OrderTable({ orders, onStatusChange, isAdmin = false }: OrderTableProps) {
  const columns = [
    columnHelper.accessor('id', { header: 'Order ID', cell: (info) => info.getValue().slice(0, 8) }),
    columnHelper.accessor('frame_type', { header: 'Frame', cell: (info) => info.getValue() }),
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
              {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(
                (s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                )
              )}
            </select>
          )
        }
        return <span className="capitalize">{status}</span>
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
