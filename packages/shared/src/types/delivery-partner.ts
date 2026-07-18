export interface DeliveryPartner {
  id: string
  name: string
  /** URL template with `{tracking}` placeholder for the shipment number */
  tracking_url?: string | null
  created_at: string
}

export interface CreateDeliveryPartnerInput {
  name: string
  tracking_url?: string | null
}

export interface UpdateDeliveryPartnerInput {
  name: string
  tracking_url?: string | null
}
