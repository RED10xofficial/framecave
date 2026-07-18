import { Context } from 'hono'
import type { AppContext } from '../types/env'
import { DEFAULT_COMPANY_SETTINGS, parseCompanySettingsRow } from '../lib/companySettings'

interface UpdateCompanySettingsBody {
  about?: string
  phone?: string
  email?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Public — company info shown on Help screens */
export async function getCompanySettings(c: Context<AppContext>) {
  try {
    const row = await c.env.DB.prepare('SELECT * FROM company_settings WHERE id = 1').first()
    if (!row) return c.json(DEFAULT_COMPANY_SETTINGS)
    return c.json(parseCompanySettingsRow(row))
  } catch (error) {
    console.error('Get company settings error:', error)
    return c.json({ error: 'Failed to fetch company settings' }, 500)
  }
}

/** Admin — update company info (about / phone / email) */
export async function updateCompanySettings(c: Context<AppContext>) {
  try {
    const body = await c.req.json<UpdateCompanySettingsBody>()

    if (body.email !== undefined && body.email.trim() && !EMAIL_RE.test(body.email.trim())) {
      return c.json({ error: 'Enter a valid email address' }, 400)
    }

    const existing = await c.env.DB.prepare('SELECT * FROM company_settings WHERE id = 1')
      .first<Record<string, unknown>>()

    const about = body.about !== undefined ? body.about.trim() : ((existing?.about as string) ?? '')
    const phone = body.phone !== undefined ? body.phone.trim() : ((existing?.phone as string) ?? '')
    const email = body.email !== undefined ? body.email.trim() : ((existing?.email as string) ?? '')

    await c.env.DB.prepare(
      `INSERT INTO company_settings (id, about, phone, email, updated_at)
       VALUES (1, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(id) DO UPDATE SET
         about = excluded.about,
         phone = excluded.phone,
         email = excluded.email,
         updated_at = CURRENT_TIMESTAMP`
    )
      .bind(about, phone, email)
      .run()

    const row = await c.env.DB.prepare('SELECT * FROM company_settings WHERE id = 1').first()
    return c.json(parseCompanySettingsRow(row!))
  } catch (error) {
    console.error('Update company settings error:', error)
    return c.json({ error: 'Failed to update company settings' }, 500)
  }
}
