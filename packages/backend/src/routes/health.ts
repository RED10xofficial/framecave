import { Context } from 'hono'
import type { AppContext } from '../types/env'

/** Health check — verifies Worker, D1, and KV bindings */
export async function healthCheck(c: Context<AppContext>) {
  try {
    const dbResult = await c.env.DB.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='users'"
    ).first()

    await c.env.KV.put('health:ping', Date.now().toString(), { expirationTtl: 60 })
    const kvPing = await c.env.KV.get('health:ping')

    return c.json({
      status: 'ok',
      services: {
        d1: dbResult ? 'connected' : 'missing_schema',
        kv: kvPing ? 'connected' : 'error',
        r2: c.env.R2 ? 'bound' : 'not_configured',
      },
    })
  } catch (error) {
    console.error('Health check error:', error)
    return c.json({ status: 'error', message: 'Service check failed' }, 500)
  }
}
