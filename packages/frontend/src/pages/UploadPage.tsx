import { useState, ChangeEvent } from 'react'
import { FrameType } from '@shared'
import { FRAME_TYPES, FRAME_PRICING } from '@shared/constants/frames'
import { uploadPhoto, createOrder } from '@shared/api/client'
import { FramePreview } from '../components/FramePreview'
import { ImageCropper } from '../components/ImageCropper'
import { RazorpayCheckout } from '../components/RazorpayCheckout'
import { useAuth } from '../hooks/useAuth'

export function UploadPage() {
  const { user } = useAuth()
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [frameType, setFrameType] = useState<FrameType>('wooden')
  const [cropData, setCropData] = useState<{ x: number; y: number; width: number; height: number } | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setError(null)

    try {
      const result = await uploadPhoto(file)
      setImageUrl(result.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateOrder = async () => {
    if (!user || !imageUrl || !cropData) return

    setLoading(true)
    setError(null)

    try {
      const order = await createOrder({
        userId: user.id,
        imageUrl,
        frameType,
        cropData,
        amount: FRAME_PRICING[frameType],
      })
      setOrderId(order.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-8">Upload Your Photo</h1>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="card">
            <label className="block">
              <span className="text-sm font-medium">Choose a photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={loading}
                className="mt-2 block w-full text-sm"
              />
            </label>
          </div>

          {imageUrl && (
            <div className="card">
              <h2 className="font-semibold mb-4">Crop Your Photo</h2>
              <ImageCropper imageUrl={imageUrl} onCrop={setCropData} />
            </div>
          )}

          <div className="card">
            <label className="block">
              <span className="text-sm font-medium">Frame Type</span>
              <select
                value={frameType}
                onChange={(e) => setFrameType(e.target.value as FrameType)}
                className="mt-2 block w-full border rounded-lg px-3 py-2"
              >
                {FRAME_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type} — ₹{FRAME_PRICING[type]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {cropData && !orderId && (
            <button
              onClick={handleCreateOrder}
              disabled={loading || !user}
              className="btn-primary w-full disabled:opacity-50"
            >
              {loading ? 'Creating order...' : 'Create Order'}
            </button>
          )}

          {orderId && (
            <RazorpayCheckout
              amount={FRAME_PRICING[frameType]}
              orderId={orderId}
              onSuccess={() => alert('Payment successful!')}
              onFailure={setError}
            />
          )}
        </div>

        <FramePreview frameType={frameType} imageUrl={imageUrl || undefined} cropData={cropData || undefined} />
      </div>
    </div>
  )
}
