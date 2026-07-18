import type { DeliveryAddress } from '@shared/types/delivery-address'
import { BUILDER_COPY } from '@shared/constants/builderCopy'

export const INPUT_CLASS =
  'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition-colors'

export type AddressFormState = {
  label: string
  recipient_name: string
  phone: string
  address_line1: string
  address_line2: string
  city: string
  state: string
  pincode: string
  country: string
}

export const emptyAddressForm = (): AddressFormState => ({
  label: '',
  recipient_name: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
})

export function addressToForm(addr: DeliveryAddress): AddressFormState {
  return {
    label: addr.label ?? '',
    recipient_name: addr.recipient_name,
    phone: addr.phone,
    address_line1: addr.address_line1,
    address_line2: addr.address_line2 ?? '',
    city: addr.city,
    state: addr.state,
    pincode: addr.pincode,
    country: addr.country || 'India',
  }
}

export function validateAddressForm(form: AddressFormState): boolean {
  return Boolean(
    form.recipient_name && form.phone && form.address_line1 && form.city && form.state && form.pincode
  )
}

interface AddressFormFieldsProps {
  form: AddressFormState
  onChange: (form: AddressFormState) => void
}

export function AddressFormFields({ form, onChange }: AddressFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <input
        placeholder={BUILDER_COPY.address.label}
        value={form.label}
        onChange={(e) => onChange({ ...form, label: e.target.value })}
        className={`${INPUT_CLASS} sm:col-span-2`}
      />
      <input
        placeholder={BUILDER_COPY.address.recipientName}
        value={form.recipient_name}
        onChange={(e) => onChange({ ...form, recipient_name: e.target.value })}
        className={INPUT_CLASS}
        required
      />
      <input
        placeholder={BUILDER_COPY.address.phone}
        value={form.phone}
        onChange={(e) => onChange({ ...form, phone: e.target.value })}
        className={INPUT_CLASS}
        required
      />
      <input
        placeholder={BUILDER_COPY.address.line1}
        value={form.address_line1}
        onChange={(e) => onChange({ ...form, address_line1: e.target.value })}
        className={`${INPUT_CLASS} sm:col-span-2`}
        required
      />
      <input
        placeholder={BUILDER_COPY.address.line2}
        value={form.address_line2}
        onChange={(e) => onChange({ ...form, address_line2: e.target.value })}
        className={`${INPUT_CLASS} sm:col-span-2`}
      />
      <input
        placeholder={BUILDER_COPY.address.city}
        value={form.city}
        onChange={(e) => onChange({ ...form, city: e.target.value })}
        className={INPUT_CLASS}
        required
      />
      <input
        placeholder={BUILDER_COPY.address.state}
        value={form.state}
        onChange={(e) => onChange({ ...form, state: e.target.value })}
        className={INPUT_CLASS}
        required
      />
      <input
        placeholder={BUILDER_COPY.address.pincode}
        value={form.pincode}
        onChange={(e) =>
          onChange({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
        }
        className={INPUT_CLASS}
        required
      />
      <input
        placeholder={BUILDER_COPY.address.country}
        value={form.country}
        onChange={(e) => onChange({ ...form, country: e.target.value })}
        className={INPUT_CLASS}
      />
    </div>
  )
}
