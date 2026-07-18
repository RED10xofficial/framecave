import type { CompanySettings } from 'shared/types/companySettings'

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  about:
    'FrameCave turns your favourite photos into beautifully framed gifts. Upload a photo, adjust the crop, and we print, frame, and deliver it to your door.',
  phone: '',
  email: '',
}

export function parseCompanySettingsRow(row: Record<string, unknown>): CompanySettings {
  return {
    about: (row.about as string) ?? '',
    phone: (row.phone as string) ?? '',
    email: (row.email as string) ?? '',
    updated_at: row.updated_at as string | undefined,
  }
}
