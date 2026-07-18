export interface CompanySettings {
  about: string
  phone: string
  email: string
  updated_at?: string
}

export interface UpdateCompanySettingsInput {
  about?: string
  phone?: string
  email?: string
}
