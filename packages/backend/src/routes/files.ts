import { Context } from 'hono'
import { getFromR2 } from '../r2/storage'
import type { AppContext } from '../types/env'

/** Serve uploaded files from R2 */
export async function serveFile(c: Context<AppContext>) {
  try {
    if (!c.env.R2) {
      return c.json({ error: 'R2 storage not configured' }, 503)
    }

    const key = c.req.path.replace(/^\//, '')
    if (!key.startsWith('files/')) {
      return c.json({ error: 'Not found' }, 404)
    }

    const objectKey = key.slice('files/'.length)
    if (!objectKey) {
      return c.json({ error: 'Not found' }, 404)
    }

    const object = await getFromR2(c.env.R2, objectKey)
    if (!object) {
      return c.json({ error: 'Not found' }, 404)
    }

    const headers = new Headers()
    const contentType = object.httpMetadata?.contentType || 'application/octet-stream'
    headers.set('Content-Type', contentType)
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    headers.set('Access-Control-Allow-Origin', '*')

    return new Response(object.body, { headers })
  } catch (error) {
    console.error('Serve file error:', error)
    return c.json({ error: 'Failed to serve file' }, 500)
  }
}
