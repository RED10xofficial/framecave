import { Context } from 'hono'
import { uploadToR2, getPublicUrl } from '../r2/storage'

export interface Env {
  R2: R2Bucket
  DB: D1Database
  API_URL: string
  RAZORPAY_KEY: string
  RAZORPAY_SECRET: string
}

/** Handle photo upload to R2 storage */
export async function uploadPhoto(c: Context<{ Bindings: Env }>) {
  try {
    const contentType = c.req.header('content-type') || 'application/octet-stream'
    const body = await c.req.arrayBuffer()

    if (!body || body.byteLength === 0) {
      return c.json({ error: 'No file provided' }, 400)
    }

    const key = `uploads/${crypto.randomUUID()}`
    await uploadToR2(c.env.R2, key, body, contentType)

    const url = getPublicUrl(c.env.API_URL, key)

    return c.json({ url, key }, 201)
  } catch (error) {
    console.error('Upload error:', error)
    return c.json({ error: 'Failed to upload photo' }, 500)
  }
}
