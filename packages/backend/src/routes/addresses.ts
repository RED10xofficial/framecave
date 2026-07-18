import { Context } from 'hono'
import type { AppContext } from '../types/env'

interface CreateAddressBody {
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

interface UpdateAddressBody {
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

function parseAddressRow(row: Record<string, unknown>) {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    label: row.label as string | undefined,
    recipient_name: row.recipient_name as string,
    phone: row.phone as string,
    address_line1: row.address_line1 as string,
    address_line2: row.address_line2 as string | undefined,
    city: row.city as string,
    state: row.state as string,
    pincode: row.pincode as string,
    country: row.country as string,
    is_default: Boolean(row.is_default),
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  }
}

/** List delivery addresses for a user */
export async function getUserAddresses(c: Context<AppContext>) {
  try {
    const userId = c.req.param('id')

    const result = await c.env.DB.prepare(
      'SELECT * FROM delivery_addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC'
    )
      .bind(userId)
      .all()

    const addresses = (result.results || []).map(parseAddressRow)
    return c.json(addresses)
  } catch (error) {
    console.error('Get addresses error:', error)
    return c.json({ error: 'Failed to fetch delivery addresses' }, 500)
  }
}

/** Create a delivery address for a user */
export async function createUserAddress(c: Context<AppContext>) {
  try {
    const userId = c.req.param('id')
    const body = await c.req.json<CreateAddressBody>()

    if (!body.recipient_name || !body.phone || !body.address_line1 || !body.city || !body.state || !body.pincode) {
      return c.json({ error: 'Missing required address fields' }, 400)
    }

    const addressId = crypto.randomUUID()
    const isDefault = body.is_default ? 1 : 0

    if (isDefault) {
      await c.env.DB.prepare(
        'UPDATE delivery_addresses SET is_default = 0, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?'
      )
        .bind(userId)
        .run()
    }

    await c.env.DB.prepare(
      `INSERT INTO delivery_addresses
       (id, user_id, label, recipient_name, phone, address_line1, address_line2, city, state, pincode, country, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        addressId,
        userId,
        body.label ?? null,
        body.recipient_name,
        body.phone,
        body.address_line1,
        body.address_line2 ?? null,
        body.city,
        body.state,
        body.pincode,
        body.country ?? 'India',
        isDefault
      )
      .run()

    const address = await c.env.DB.prepare('SELECT * FROM delivery_addresses WHERE id = ?')
      .bind(addressId)
      .first()

    return c.json(parseAddressRow(address as Record<string, unknown>), 201)
  } catch (error) {
    console.error('Create address error:', error)
    return c.json({ error: 'Failed to create delivery address' }, 500)
  }
}

/** Update a delivery address */
export async function updateUserAddress(c: Context<AppContext>) {
  try {
    const userId = c.req.param('id')
    const addressId = c.req.param('addressId')
    const body = await c.req.json<UpdateAddressBody>()

    const existing = await c.env.DB.prepare(
      'SELECT * FROM delivery_addresses WHERE id = ? AND user_id = ?'
    )
      .bind(addressId, userId)
      .first()

    if (!existing) {
      return c.json({ error: 'Address not found' }, 404)
    }

    if (body.is_default) {
      await c.env.DB.prepare(
        'UPDATE delivery_addresses SET is_default = 0, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?'
      )
        .bind(userId)
        .run()
    }

    await c.env.DB.prepare(
      `UPDATE delivery_addresses SET
         label = COALESCE(?, label),
         recipient_name = COALESCE(?, recipient_name),
         phone = COALESCE(?, phone),
         address_line1 = COALESCE(?, address_line1),
         address_line2 = COALESCE(?, address_line2),
         city = COALESCE(?, city),
         state = COALESCE(?, state),
         pincode = COALESCE(?, pincode),
         country = COALESCE(?, country),
         is_default = COALESCE(?, is_default),
         updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`
    )
      .bind(
        body.label ?? null,
        body.recipient_name ?? null,
        body.phone ?? null,
        body.address_line1 ?? null,
        body.address_line2 ?? null,
        body.city ?? null,
        body.state ?? null,
        body.pincode ?? null,
        body.country ?? null,
        body.is_default !== undefined ? (body.is_default ? 1 : 0) : null,
        addressId,
        userId
      )
      .run()

    const address = await c.env.DB.prepare('SELECT * FROM delivery_addresses WHERE id = ?')
      .bind(addressId)
      .first()

    return c.json(parseAddressRow(address as Record<string, unknown>))
  } catch (error) {
    console.error('Update address error:', error)
    return c.json({ error: 'Failed to update delivery address' }, 500)
  }
}

/** Delete a delivery address */
export async function deleteUserAddress(c: Context<AppContext>) {
  try {
    const userId = c.req.param('id')
    const addressId = c.req.param('addressId')

    const result = await c.env.DB.prepare(
      'DELETE FROM delivery_addresses WHERE id = ? AND user_id = ?'
    )
      .bind(addressId, userId)
      .run()

    if (result.meta.changes === 0) {
      return c.json({ error: 'Address not found' }, 404)
    }

    return c.json({ message: 'Address deleted' })
  } catch (error) {
    console.error('Delete address error:', error)
    return c.json({ error: 'Failed to delete delivery address' }, 500)
  }
}
