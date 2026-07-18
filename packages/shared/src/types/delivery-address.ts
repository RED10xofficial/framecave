export interface DeliveryAddress {
  id: string
  user_id: string
  label?: string
  recipient_name: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  country: string
  is_default: boolean
  created_at: Date
  updated_at: Date
}

export interface CreateDeliveryAddressInput {
  user_id: string
  label?: string
  recipient_name: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  country?: string
  is_default?: boolean
}

export interface UpdateDeliveryAddressInput {
  label?: string
  recipient_name?: string
  phone?: string
  address_line1?: string
  address_line2?: string
  city?: string
  state?: string
  pincode?: string
  country?: string
  is_default?: boolean
}
