import { useState, ChangeEvent, useEffect } from 'react'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { formatDeliveryAddress } from '@shared/utils/address'
import type { DeliveryAddress } from '@shared/types/delivery-address'
import { uploadPhoto, createOrder, getDeliveryAddresses, getFrames } from '@shared/api/client'
import { FramePreview } from '../components/FramePreview'
import { ImageCropper } from '../components/ImageCropper'
import { RazorpayCheckout } from '../components/RazorpayCheckout'
import { useAuth } from '../hooks/useAuth'

export function UploadPage() {
  const { user } = useAuth()
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [cropData, setCropData] = useState<{ x: number; y: number; width: number; height: number } | null>(null)
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [orderAmount, setOrderAmount] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void getFrames()
      .then((list) => setSelectedFrameId(list[0]?.id ?? null))
      .catch(() => setError('Failed to load frames'))
  }, [])

  useEffect(() => {
    if (!user) {
      setAddresses([])
      setSelectedAddressId(null)
      return
    }
    void getDeliveryAddresses(user.id)
      .then((list) => {
        setAddresses(list)
        const defaultAddr = list.find((a) => a.is_default) ?? list[0]
        if (defaultAddr) setSelectedAddressId(defaultAddr.id)
      })
      .catch(() => setError(BUILDER_COPY.errors.addressesLoadFailed))
  }, [user])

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
    if (!user || !imageUrl || !cropData || !selectedAddressId || !selectedFrameId) return

    setLoading(true)
    setError(null)

    try {
      const order = await createOrder({
        imageUrl,
        frameId: selectedFrameId,
        cropData,
        deliveryAddressId: selectedAddressId,
      })
      setOrderId(order.id)
      setOrderAmount(order.amount)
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

          {user && cropData && (
            <div className="card space-y-3">
              <h2 className="font-semibold">{BUILDER_COPY.address.title}</h2>
              {addresses.length === 0 ? (
                <p className="text-sm text-gray-500">{BUILDER_COPY.address.empty}</p>
              ) : (
                addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`block rounded-lg border p-3 cursor-pointer ${
                      selectedAddressId === addr.id ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      className="sr-only"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                    />
                    <p className="font-medium text-sm">{addr.recipient_name}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDeliveryAddress(addr)}</p>
                  </label>
                ))
              )}
            </div>
          )}

          {cropData && !orderId && (
            <button
              onClick={handleCreateOrder}
              disabled={loading || !user || !selectedAddressId}
              className="btn-primary w-full disabled:opacity-50"
            >
              {loading ? BUILDER_COPY.buttons.submitting : BUILDER_COPY.buttons.completeOrder}
            </button>
          )}

          {orderId && orderAmount != null && (
            <RazorpayCheckout
              amount={orderAmount}
              orderId={orderId}
              onSuccess={() => alert('Payment successful!')}
              onFailure={setError}
            />
          )}
        </div>

        <FramePreview imageUrl={imageUrl || undefined} cropData={cropData || undefined} />
      </div>
    </div>
  )
}
