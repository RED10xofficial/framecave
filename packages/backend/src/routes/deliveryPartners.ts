import { Context } from 'hono'
import type { AppContext } from '../types/env'

function normalizeTrackingUrl(value: string | null | undefined): string | null {
  if (value === undefined || value === null) return null
  const trimmed = value.trim()
  return trimmed || null
}

function mapPartnerRow(row: Record<string, unknown>) {
  return {
    id: row.id as string,
    name: row.name as string,
    tracking_url: (row.tracking_url as string | null) ?? null,
    created_at: row.created_at as string,
  }
}

/** List all delivery partners */
export async function getDeliveryPartners(c: Context<AppContext>) {
  try {
    const result = await c.env.DB.prepare(
      'SELECT * FROM delivery_partners ORDER BY name ASC'
    ).all()

    const data = (result.results || []).map((row) =>
      mapPartnerRow(row as Record<string, unknown>)
    )
    return c.json(data)
  } catch (error) {
    console.error('Get delivery partners error:', error)
    return c.json({ error: 'Failed to fetch delivery partners' }, 500)
  }
}

/** Create a delivery partner */
export async function createDeliveryPartner(c: Context<AppContext>) {
  try {
    const body = await c.req.json<{ name?: string; tracking_url?: string | null }>()
    const name = body.name?.trim()

    if (!name) {
      return c.json({ error: 'Name is required' }, 400)
    }

    const trackingUrl = normalizeTrackingUrl(body.tracking_url)

    const id = crypto.randomUUID()
    await c.env.DB.prepare(
      'INSERT INTO delivery_partners (id, name, tracking_url) VALUES (?, ?, ?)'
    )
      .bind(id, name, trackingUrl)
      .run()

    const row = await c.env.DB.prepare('SELECT * FROM delivery_partners WHERE id = ?')
      .bind(id)
      .first()

    return c.json(mapPartnerRow(row as Record<string, unknown>), 201)
  } catch (error) {
    console.error('Create delivery partner error:', error)
    const message = String(error)
    if (message.includes('UNIQUE')) {
      return c.json({ error: 'A delivery partner with this name already exists' }, 409)
    }
    return c.json({ error: 'Failed to create delivery partner' }, 500)
  }
}

/** Update a delivery partner */
export async function updateDeliveryPartner(c: Context<AppContext>) {
  try {
    const id = c.req.param('id')
    const body = await c.req.json<{ name?: string; tracking_url?: string | null }>()
    const name = body.name?.trim()

    if (!name) {
      return c.json({ error: 'Name is required' }, 400)
    }

    const existing = await c.env.DB.prepare('SELECT * FROM delivery_partners WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>()

    if (!existing) {
      return c.json({ error: 'Delivery partner not found' }, 404)
    }

    const trackingUrl =
      body.tracking_url !== undefined
        ? normalizeTrackingUrl(body.tracking_url)
        : ((existing.tracking_url as string | null) ?? null)

    await c.env.DB.prepare(
      'UPDATE delivery_partners SET name = ?, tracking_url = ? WHERE id = ?'
    )
      .bind(name, trackingUrl, id)
      .run()

    const row = await c.env.DB.prepare('SELECT * FROM delivery_partners WHERE id = ?')
      .bind(id)
      .first()

    return c.json(mapPartnerRow(row as Record<string, unknown>))
  } catch (error) {
    console.error('Update delivery partner error:', error)
    const message = String(error)
    if (message.includes('UNIQUE')) {
      return c.json({ error: 'A delivery partner with this name already exists' }, 409)
    }
    return c.json({ error: 'Failed to update delivery partner' }, 500)
  }
}

/** Delete a delivery partner */
export async function deleteDeliveryPartner(c: Context<AppContext>) {
  try {
    const id = c.req.param('id')

    const inUse = await c.env.DB.prepare(
      'SELECT id FROM orders WHERE delivery_partner_id = ? LIMIT 1'
    )
      .bind(id)
      .first()

    if (inUse) {
      return c.json(
        { error: 'Cannot delete — this partner is assigned to one or more orders' },
        409
      )
    }

    const result = await c.env.DB.prepare('DELETE FROM delivery_partners WHERE id = ?')
      .bind(id)
      .run()

    if (result.meta.changes === 0) {
      return c.json({ error: 'Delivery partner not found' }, 404)
    }

    return c.json({ message: 'Delivery partner deleted' })
  } catch (error) {
    console.error('Delete delivery partner error:', error)
    return c.json({ error: 'Failed to delete delivery partner' }, 500)
  }
}
