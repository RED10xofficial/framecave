import type { DeliveryAddress } from '../types/delivery-address'

export function formatDeliveryAddress(addr: DeliveryAddress): string {
  const parts = [
    addr.address_line1,
    addr.address_line2,
    `${addr.city}, ${addr.state} ${addr.pincode}`,
    addr.country,
  ].filter(Boolean)
  return parts.join(', ')
}

export function formatDeliveryAddressShort(addr: DeliveryAddress): string {
  const label = addr.label ? `${addr.label} · ` : ''
  return `${label}${addr.recipient_name} · ${addr.city}`
}

/** Comma-separated address body for shipping labels (phone excluded — render separately) */
export function formatAddressLabelLine(
  addr: Pick<
    DeliveryAddress,
    | 'recipient_name'
    | 'address_line1'
    | 'address_line2'
    | 'city'
    | 'state'
    | 'pincode'
    | 'country'
  >
): string {
  return [
    addr.recipient_name,
    addr.address_line1,
    addr.address_line2,
    addr.city,
    addr.state,
    addr.pincode,
    addr.country,
  ]
    .filter(Boolean)
    .join(', ')
}
