const TRACKING_PLACEHOLDERS = ['{tracking}', '{shipment}', '{shipment_number}'] as const

/** Build a tracking URL by replacing placeholders with the shipment number. */
export function buildDeliveryTrackingUrl(
  trackingUrlTemplate: string | null | undefined,
  shipmentNumber: string | null | undefined
): string | null {
  const template = trackingUrlTemplate?.trim()
  const tracking = shipmentNumber?.trim()
  if (!template || !tracking) return null

  let url = template
  for (const placeholder of TRACKING_PLACEHOLDERS) {
    url = url.split(placeholder).join(encodeURIComponent(tracking))
  }
  return url
}

export function deliveryPartnerHasTrackingUrl(
  trackingUrl: string | null | undefined
): boolean {
  return Boolean(trackingUrl?.trim())
}
