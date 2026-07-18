'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Eye, Pencil, Plus } from 'lucide-react'
import type { DeliveryAddress, CreateDeliveryAddressInput } from '@shared/types/delivery-address'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { getDeliveryAddresses, createDeliveryAddress } from '@shared/api/client'
import { ButtonSpinner } from '@/components/ButtonSpinner'
import { AddressListSkeleton } from '@/components/skeletons/AddressCardSkeleton'
import {
  AddressFormFields,
  emptyAddressForm,
  validateAddressForm,
  type AddressFormState,
} from '@/components/frame-builder/AddressForm'
import { AddressModal, type AddressModalMode } from '@/components/frame-builder/AddressModal'

const CARD_WIDTH = 'w-[240px] sm:w-[260px]'
const CARD_HEIGHT = 'h-[200px]'

const ICON_BTN =
  'flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900'

function SavedAddressCard({
  addr,
  selected,
  onSelect,
  onView,
  onEdit,
}: {
  addr: DeliveryAddress
  selected: boolean
  onSelect: () => void
  onView: () => void
  onEdit: () => void
}) {
  const label = addr.label || BUILDER_COPY.address.defaultLabel

  return (
    <div
      className={`snap-start shrink-0 ${CARD_WIDTH} ${CARD_HEIGHT} flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-200 hover:border-gray-300 ${
        selected ? '' : 'shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.05)]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="flex min-h-0 flex-1 flex-col p-4 pb-2 text-left"
      >
        <div className="flex shrink-0 items-start justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-gray-600">
            {label}
          </span>
          {selected ? (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-900">
              <Check className="h-3 w-3 text-white" strokeWidth={3} />
            </span>
          ) : (
            <span className="h-5 w-5 shrink-0 rounded-full border-2 border-gray-200" aria-hidden />
          )}
        </div>

        <div className="mt-2.5 shrink-0">
          <p className="truncate text-[15px] font-semibold leading-snug text-gray-900">
            {addr.recipient_name}
          </p>
          <p className="mt-1 text-sm leading-snug text-gray-500">{addr.phone}</p>
        </div>

        <div className="mt-3 min-h-0 flex-1 border-t border-gray-100 pt-2.5">
          <p className="text-sm leading-snug text-gray-600 line-clamp-2">{addr.address_line1}</p>
          <p className="mt-1 text-sm leading-snug text-gray-500 line-clamp-1">
            {addr.city}, {addr.state} {addr.pincode}
          </p>
        </div>
      </button>

      <div className="flex shrink-0 items-center justify-center gap-1 border-t border-gray-100 px-2 py-1.5">
        <button
          type="button"
          onClick={onView}
          className={ICON_BTN}
          aria-label={BUILDER_COPY.address.view}
        >
          <Eye className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={onEdit}
          className={ICON_BTN}
          aria-label={BUILDER_COPY.address.edit}
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  )
}

function AddAddressCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={BUILDER_COPY.address.addNew}
      className={`snap-start shrink-0 ${CARD_WIDTH} ${CARD_HEIGHT} flex items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white transition-all duration-200 hover:border-gray-400 hover:bg-gray-50/50`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm">
        <Plus className="h-5 w-5 text-gray-500" strokeWidth={1.75} />
      </span>
    </button>
  )
}

function AddressCarousel({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  onViewAddress,
  onEditAddress,
}: {
  addresses: DeliveryAddress[]
  selectedAddressId: string | null
  onSelectAddress: (id: string) => void
  onAddAddress: () => void
  onViewAddress: (addr: DeliveryAddress) => void
  onEditAddress: (addr: DeliveryAddress) => void
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const edge = 4
    setCanScrollLeft(el.scrollLeft > edge)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - edge)
  }, [])

  useEffect(() => {
    if (!selectedAddressId || !scrollRef.current) return
    const el = scrollRef.current.querySelector(`[data-address-id="${selectedAddressId}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [selectedAddressId])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    updateScrollButtons()
    el.addEventListener('scroll', updateScrollButtons, { passive: true })
    window.addEventListener('resize', updateScrollButtons)
    const observer = new ResizeObserver(updateScrollButtons)
    observer.observe(el)
    return () => {
      el.removeEventListener('scroll', updateScrollButtons)
      window.removeEventListener('resize', updateScrollButtons)
      observer.disconnect()
    }
  }, [addresses.length, updateScrollButtons])

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current
    if (!el) return
    const firstItem = el.querySelector('[data-carousel-item]') as HTMLElement | null
    const step = firstItem ? firstItem.offsetWidth + 12 : 252
    el.scrollBy({ left: direction === 'left' ? -step : step, behavior: 'smooth' })
  }

  const navButtonClass =
    'flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm transition-colors hover:border-gray-300 hover:bg-gray-50 disabled:pointer-events-none disabled:opacity-35'

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-2 px-4 lg:px-0">
        <button
          type="button"
          onClick={() => scroll('left')}
          disabled={!canScrollLeft}
          className={navButtonClass}
          aria-label="Previous address"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={() => scroll('right')}
          disabled={!canScrollRight}
          className={navButtonClass}
          aria-label="Next address"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      <div className="relative -mx-4 lg:mx-0">
        <div
          ref={scrollRef}
          className="flex items-stretch gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory px-4 pb-1 lg:px-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          role="listbox"
          aria-label={BUILDER_COPY.address.title}
        >
          {addresses.map((addr) => (
            <div key={addr.id} data-address-id={addr.id} data-carousel-item role="presentation">
              <SavedAddressCard
                addr={addr}
                selected={selectedAddressId === addr.id}
                onSelect={() => onSelectAddress(addr.id)}
                onView={() => onViewAddress(addr)}
                onEdit={() => onEditAddress(addr)}
              />
            </div>
          ))}
          <div data-carousel-item role="presentation">
            <AddAddressCard onClick={onAddAddress} />
          </div>
        </div>
      </div>
    </div>
  )
}

interface StepAddressProps {
  userId: string
  userPhone: string
  userName: string
  selectedAddressId: string | null
  onSelectAddress: (id: string) => void
  onBack: () => void
  onProceed: () => void
  proceeding?: boolean
}

export function StepAddress({
  userId,
  userPhone,
  userName,
  selectedAddressId,
  onSelectAddress,
  onBack,
  onProceed,
  proceeding,
}: StepAddressProps) {
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<AddressFormState>(emptyAddressForm())
  const [modal, setModal] = useState<{ mode: AddressModalMode; address: DeliveryAddress } | null>(
    null
  )

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    void getDeliveryAddresses(userId)
      .then((list) => {
        if (cancelled) return
        setAddresses(list)
        if (list.length === 0) {
          setShowForm(true)
          setForm({
            ...emptyAddressForm(),
            recipient_name: userName,
            phone: userPhone,
          })
        } else {
          setShowForm(false)
          const defaultAddr = list.find((a) => a.is_default) ?? list[0]
          onSelectAddress(defaultAddr.id)
        }
      })
      .catch(() => {
        if (!cancelled) setError(BUILDER_COPY.errors.addressesLoadFailed)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId, userName, userPhone, onSelectAddress])

  const openAddForm = () => {
    setShowForm(true)
    setForm({
      ...emptyAddressForm(),
      recipient_name: userName,
      phone: userPhone,
    })
  }

  const handleSelectAddress = (id: string) => {
    setShowForm(false)
    onSelectAddress(id)
  }

  const handleSaveAddress = async () => {
    if (!validateAddressForm(form)) {
      setError('Please fill in all required address fields')
      return
    }

    setSaving(true)
    setError(null)
    try {
      const payload: CreateDeliveryAddressInput = {
        user_id: userId,
        label: form.label || undefined,
        recipient_name: form.recipient_name,
        phone: form.phone,
        address_line1: form.address_line1,
        address_line2: form.address_line2 || undefined,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        country: form.country || 'India',
        is_default: addresses.length === 0,
      }
      const created = await createDeliveryAddress(payload)
      setAddresses((prev) => [created, ...prev])
      onSelectAddress(created.id)
      setShowForm(false)
      setForm(emptyAddressForm())
    } catch {
      setError(BUILDER_COPY.errors.addressSaveFailed)
    } finally {
      setSaving(false)
    }
  }

  const handleAddressUpdated = (updated: DeliveryAddress) => {
    setAddresses((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
    setModal((current) =>
      current?.address.id === updated.id ? { ...current, address: updated } : current
    )
  }

  const canProceed = Boolean(selectedAddressId) && !showForm && !saving && !modal
  const showCarousel = !loading && addresses.length > 0

  return (
    <>
      <div className="flex w-full max-w-2xl flex-col gap-4 px-4 lg:px-0 pt-2 lg:h-full lg:min-h-0 lg:flex-1 lg:gap-5 lg:pt-0">
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto space-y-5">
          {loading ? (
            <AddressListSkeleton />
          ) : (
            <>
              {showCarousel ? (
                <AddressCarousel
                  addresses={addresses}
                  selectedAddressId={selectedAddressId}
                  onSelectAddress={handleSelectAddress}
                  onAddAddress={openAddForm}
                  onViewAddress={(addr) => setModal({ mode: 'view', address: addr })}
                  onEditAddress={(addr) => setModal({ mode: 'edit', address: addr })}
                />
              ) : null}

              {showForm ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] space-y-4">
                  <p className="text-sm font-semibold tracking-tight text-gray-900">
                    {BUILDER_COPY.address.addNew}
                  </p>
                  <AddressFormFields form={form} onChange={setForm} />
                  <div className="flex gap-2 pt-1">
                    {addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="btn-secondary flex-1 text-sm py-2.5"
                      >
                        {BUILDER_COPY.buttons.back}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSaveAddress()}
                      disabled={saving}
                      className="btn-primary flex-1 text-sm py-2.5 disabled:opacity-50"
                    >
                      {saving ? (
                        <span className="inline-flex items-center justify-center gap-2">
                          <ButtonSpinner />
                          {BUILDER_COPY.buttons.savingAddress}
                        </span>
                      ) : (
                        BUILDER_COPY.address.useSelected
                      )}
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>

        <div className="flex gap-4 shrink-0">
          <button type="button" onClick={onBack} className="btn-secondary flex-1 shadow-sm">
            {BUILDER_COPY.buttons.back}
          </button>
          <button
            type="button"
            onClick={onProceed}
            disabled={!canProceed || proceeding}
            className="btn-primary flex-[2] shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {proceeding ? (
              <span className="inline-flex items-center justify-center gap-2">
                <ButtonSpinner />
                {BUILDER_COPY.buttons.proceedToPayment}
              </span>
            ) : (
              BUILDER_COPY.buttons.proceedToPayment
            )}
          </button>
        </div>
      </div>

      <AddressModal
        mode={modal?.mode ?? null}
        address={modal?.address ?? null}
        userId={userId}
        onClose={() => setModal(null)}
        onUpdated={handleAddressUpdated}
        onError={setError}
      />
    </>
  )
}
