import { Context } from 'hono'
import { uploadToR2, getPublicUrl } from '../r2/storage'
import type { AppContext } from '../types/env'

/** Handle photo upload to R2 storage */
export async function uploadPhoto(c: Context<AppContext>) {
  try {
    const contentType = c.req.header('content-type') || 'application/octet-stream'
    const body = await c.req.arrayBuffer()

    if (!body || body.byteLength === 0) {
      return c.json({ error: 'No file provided' }, 400)
    }

    if (!c.env.R2) {
      return c.json({ error: 'R2 storage not configured. Enable R2 in Cloudflare Dashboard.' }, 503)
    }

    const folder = c.req.query('folder') === 'frames' ? 'frames' : 'uploads'
    const ext = contentType.includes('png')
      ? 'png'
      : contentType.includes('webp')
        ? 'webp'
        : contentType.includes('gif')
          ? 'gif'
          : 'jpg'
    const key = `${folder}/${crypto.randomUUID()}.${ext}`
    await uploadToR2(c.env.R2, key, body, contentType)

    const url = getPublicUrl(c.env.API_URL, key)

    return c.json({ url, key }, 201)
  } catch (error) {
    console.error('Upload error:', error)
    return c.json({ error: 'Failed to upload photo' }, 500)
  }
}
