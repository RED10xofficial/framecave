import { createMiddleware } from 'hono/factory'
import type { AppContext } from '../types/env'
import { extractBearerToken, verifyAuthToken } from '../routes/auth'

/** Require a valid JWT access token */
export const authMiddleware = createMiddleware<AppContext>(async (c, next) => {
  const token = extractBearerToken(c.req.header('Authorization'))

  if (!token) {
    return c.json({ error: 'Authentication required' }, 401)
  }

  const auth = await verifyAuthToken(c, token)
  if (!auth) {
    return c.json({ error: 'Invalid or expired access token' }, 401)
  }

  c.set('userId', auth.userId)
  c.set('userType', auth.userType)
  await next()
})

/** Require admin user type */
export const requireAdmin = createMiddleware<AppContext>(async (c, next) => {
  if (c.get('userType') !== 'admin') {
    return c.json({ error: 'Admin access required' }, 403)
  }
  await next()
})

/** Require user owns the resource or is admin */
export function requireSelfOrAdmin(paramKey = 'id') {
  return createMiddleware<AppContext>(async (c, next) => {
    const resourceUserId = c.req.param(paramKey)
    const userId = c.get('userId')
    const userType = c.get('userType')

    if (userType !== 'admin' && userId !== resourceUserId) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    await next()
  })
}
