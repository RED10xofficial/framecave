import Link from 'next/link'
import { FrameType } from '@shared'
import { formatCurrency } from '@shared'

interface FrameCardProps {
  frameType: FrameType
  price: number
}

const FRAME_DESCRIPTIONS: Record<FrameType, string> = {
  wooden: 'Classic wooden frame with natural finish',
  metal: 'Sleek metal frame for modern spaces',
  canvas: 'Gallery-style canvas wrap',
  custom: 'Fully customizable frame to your specs',
}

export function FrameCard({ frameType, price }: FrameCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="h-48 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
        <span className="text-4xl capitalize text-indigo-600">{frameType[0]}</span>
      </div>
      <div className="p-6">
        <h3 className="text-lg font-semibold capitalize">{frameType} Frame</h3>
        <p className="text-sm text-gray-600 mt-1">{FRAME_DESCRIPTIONS[frameType]}</p>
        <p className="text-xl font-bold text-indigo-600 mt-4">{formatCurrency(price)}</p>
        <Link
          href={`/upload?frame=${frameType}`}
          className="mt-4 block text-center btn-primary text-sm"
        >
          Choose This Frame
        </Link>
      </div>
    </div>
  )
}
