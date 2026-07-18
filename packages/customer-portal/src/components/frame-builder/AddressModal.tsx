'use client'

import { useEffect, useState } from 'react'
import { MapPin, Pencil, Phone, X } from 'lucide-react'
import type { DeliveryAddress } from '@shared/types/delivery-address'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { updateDeliveryAddress } from '@shared/api/client'
import { ButtonSpinner } from '@/components/ButtonSpinner'
import {
  AddressFormFields,
  addressToForm,
  validateAddressForm,
  type AddressFormState,
} from '@/components/frame-builder/AddressForm'

export type AddressModalMode = 'view' | 'edit'

interface AddressModalProps {
  mode: AddressModalMode | null
  address: DeliveryAddress | null
  userId: string
  onClose: () => void
  onUpdated: (address: DeliveryAddress) => void
  onError: (message: string) => void
}

export function AddressModal({
  mode,
  address,
  userId,
  onClose,
  onUpdated,
  onError,
}: AddressModalProps) {
  const [form, setForm] = useState<AddressFormState | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (mode === 'edit' && address) {
      setForm(addressToForm(address))
    } else {
      setForm(null)
    }
  }, [mode, address])

  const openEdit = () => {
    if (!address) return
    setForm(addressToForm(address))
  }

  if (!mode || !address) return null

  const isEditing = mode === 'edit' || form !== null
  const label = address.label || BUILDER_COPY.address.defaultLabel

  const handleSave = async () => {
    if (!form || !validateAddressForm(form)) {
      onError('Please fill in all required address fields')
      return
    }

    setSaving(true)
    try {
      const updated = await updateDeliveryAddress(userId, address.id, {
        label: form.label || undefined,
        recipient_name: form.recipient_name,
        phone: form.phone,
        address_line1: form.address_line1,
        address_line2: form.address_line2 || undefined,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        country: form.country || 'India',
      })
      onUpdated(updated)
      onClose()
    } catch {
      onError(BUILDER_COPY.errors.addressUpdateFailed)
    } finally {
      setSaving(false)
    }
  }

  const title = isEditing ? BUILDER_COPY.address.editTitle : BUILDER_COPY.address.viewTitle

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        type="button"
        aria-label="Close"
        className="sheet-backdrop animate-backdrop-in"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 animate-slide-up sm:animate-backdrop-in"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-gray-500">
              {label}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-gray-900">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isEditing && form ? (
          <div className="space-y-4">
            <AddressFormFields form={form} onChange={setForm} />
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (mode === 'view') {
                    setForm(null)
                  } else {
                    onClose()
                  }
                }}
                className="btn-secondary flex-1 text-sm py-2.5"
                disabled={saving}
              >
                {BUILDER_COPY.buttons.back}
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving}
                className="btn-primary flex-1 text-sm py-2.5 disabled:opacity-50"
              >
                {saving ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <ButtonSpinner />
                    {BUILDER_COPY.buttons.savingAddress}
                  </span>
                ) : (
                  BUILDER_COPY.address.saveChanges
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-base font-semibold text-gray-900">{address.recipient_name}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                <Phone className="h-3.5 w-3.5 text-gray-400" strokeWidth={2} />
                {address.phone}
              </p>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" strokeWidth={1.75} />
                <div className="space-y-1 text-sm leading-relaxed text-gray-700">
                  <p>{address.address_line1}</p>
                  {address.address_line2 ? <p>{address.address_line2}</p> : null}
                  <p>
                    {address.city}, {address.state} {address.pincode}
                  </p>
                  {address.country ? <p className="text-gray-500">{address.country}</p> : null}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">
                {BUILDER_COPY.buttons.back}
              </button>
              <button
                type="button"
                onClick={openEdit}
                className="btn-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl p-0"
                aria-label={BUILDER_COPY.address.edit}
              >
                <Pencil className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
