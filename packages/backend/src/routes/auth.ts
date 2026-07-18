import { Context } from 'hono'
import type { UserType } from 'shared'
import type { AppContext } from '../types/env'
import {
  hashPassword,
  validateEmail,
  validatePassword,
  validatePhone,
  verifyPassword,
} from '../lib/password'
import {
  createRefreshTokenValue,
  deleteRefreshToken,
  getUserTokenVersion,
  incrementUserTokenVersion,
  storeRefreshToken,
  validateRefreshToken,
} from '../lib/refresh-token'
import {
  extractBearerToken,
  getAccessTokenTtl,
  signAccessToken,
  verifyAccessToken,
} from '../lib/jwt'
import { parseUserRow, sanitizeUser } from '../lib/users'
import {
  googlePhonePlaceholder,
  isGoogleOnlyAccount,
  OAUTH_GOOGLE_PASSWORD,
  verifyGoogleIdToken,
} from '../lib/google-auth'

interface SignUpBody {
  fullname: string
  email: string
  phone: string
  password: string
  user_type?: UserType
}

interface SignInBody {
  email: string
  password: string
}

interface RefreshBody {
  refreshToken: string
}

interface SignOutBody {
  refreshToken?: string
}

interface GoogleSignInBody {
  idToken: string
}

function getJwtSecret(c: Context<AppContext>): string {
  return c.env.JWT_SECRET || 'framecave-dev-jwt-secret-change-in-production'
}

function getGoogleClientIds(c: Context<AppContext>): string[] {
  return [c.env.GOOGLE_CLIENT_ID, c.env.GOOGLE_IOS_CLIENT_ID, c.env.GOOGLE_ANDROID_CLIENT_ID].filter(
    (id): id is string => !!id?.trim()
  )
}

async function issueAuthTokens(c: Context<AppContext>, userId: string, userType: UserType) {
  const userRow = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first()

  if (!userRow) {
    return c.json({ error: 'User not found' }, 404)
  }

  const secret = getJwtSecret(c)
  const tokenVersion = await getUserTokenVersion(c.env.KV, userId)
  const accessToken = await signAccessToken(userId, userType, secret)
  const refreshToken = createRefreshTokenValue()

  await storeRefreshToken(c.env.KV, refreshToken, {
    userId,
    userType,
    tokenVersion,
    createdAt: new Date().toISOString(),
  })

  const user = sanitizeUser(parseUserRow(userRow as Record<string, unknown>))

  return c.json({
    user,
    accessToken,
    refreshToken,
    expiresIn: getAccessTokenTtl(),
  })
}

/** Register a new user */
export async function signUp(c: Context<AppContext>) {
  try {
    const body = await c.req.json<SignUpBody>()

    if (!body.fullname?.trim() || !body.email || !body.phone || !body.password) {
      return c.json({ error: 'All fields are required' }, 400)
    }

    const emailError = validateEmail(body.email)
    if (emailError) return c.json({ error: emailError }, 400)

    const phoneError = validatePhone(body.phone)
    if (phoneError) return c.json({ error: phoneError }, 400)

    const passwordError = validatePassword(body.password)
    if (passwordError) return c.json({ error: passwordError }, 400)

    const userType: UserType = body.user_type === 'admin' ? 'admin' : 'customer'
    const userId = crypto.randomUUID()
    const passwordHash = await hashPassword(body.password)
    const email = body.email.trim().toLowerCase()
    const phone = body.phone.trim()

    await c.env.DB.prepare(
      `INSERT INTO users (id, fullname, email, phone, password_hash, user_type)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(userId, body.fullname.trim(), email, phone, passwordHash, userType)
      .run()

    return issueAuthTokens(c, userId, userType)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Sign up failed'
    if (message.includes('UNIQUE constraint failed')) {
      return c.json({ error: 'Email or phone already registered' }, 409)
    }
    console.error('Sign up error:', error)
    return c.json({ error: 'Sign up failed' }, 500)
  }
}

/** Sign in with email and password */
export async function signIn(c: Context<AppContext>) {
  try {
    const body = await c.req.json<SignInBody>()

    if (!body.email || !body.password) {
      return c.json({ error: 'Email and password are required' }, 400)
    }

    const email = body.email.trim().toLowerCase()
    const userRow = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?')
      .bind(email)
      .first()

    if (!userRow) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    if (isGoogleOnlyAccount(userRow.password_hash as string)) {
      return c.json({ error: 'This account uses Google sign-in. Please continue with Google.' }, 401)
    }

    const valid = await verifyPassword(body.password, userRow.password_hash as string)
    if (!valid) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    return issueAuthTokens(c, userRow.id as string, userRow.user_type as UserType)
  } catch (error) {
    console.error('Sign in error:', error)
    return c.json({ error: 'Sign in failed' }, 500)
  }
}

/** Refresh access token using refresh token (rotation) */
export async function refreshTokens(c: Context<AppContext>) {
  try {
    const body = await c.req.json<RefreshBody>()

    if (!body.refreshToken) {
      return c.json({ error: 'Refresh token is required' }, 400)
    }

    const data = await validateRefreshToken(c.env.KV, body.refreshToken)
    if (!data) {
      return c.json({ error: 'Invalid or expired refresh token' }, 401)
    }

    // Rotate refresh token
    await deleteRefreshToken(c.env.KV, body.refreshToken)

    return issueAuthTokens(c, data.userId, data.userType)
  } catch (error) {
    console.error('Refresh token error:', error)
    return c.json({ error: 'Failed to refresh token' }, 500)
  }
}

/** Sign out — invalidate refresh token */
export async function signOut(c: Context<AppContext>) {
  try {
    const body = await c.req.json<SignOutBody>().catch(() => ({}) as SignOutBody)

    if (body.refreshToken) {
      await deleteRefreshToken(c.env.KV, body.refreshToken)
    }

    return c.json({ message: 'Signed out' })
  } catch (error) {
    console.error('Sign out error:', error)
    return c.json({ error: 'Sign out failed' }, 500)
  }
}

/** Get current authenticated user */
export async function getMe(c: Context<AppContext>) {
  try {
    const userId = c.get('userId')

    const userRow = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?')
      .bind(userId)
      .first()

    if (!userRow) {
      return c.json({ error: 'User not found' }, 404)
    }

    const user = sanitizeUser(parseUserRow(userRow as Record<string, unknown>))
    return c.json({ user, expiresIn: getAccessTokenTtl() })
  } catch (error) {
    console.error('Get me error:', error)
    return c.json({ error: 'Failed to fetch user' }, 500)
  }
}

/** Change password for authenticated user */
export async function changePassword(c: Context<AppContext>) {
  try {
    const userId = c.get('userId')
    const body = await c.req.json<{ currentPassword: string; newPassword: string; refreshToken?: string }>()

    if (!body.currentPassword || !body.newPassword) {
      return c.json({ error: 'Current and new password are required' }, 400)
    }

    const passwordError = validatePassword(body.newPassword)
    if (passwordError) return c.json({ error: passwordError }, 400)

    const userRow = await c.env.DB.prepare('SELECT password_hash FROM users WHERE id = ?')
      .bind(userId)
      .first()

    if (!userRow) {
      return c.json({ error: 'User not found' }, 404)
    }

    if (isGoogleOnlyAccount(userRow.password_hash as string)) {
      return c.json({ error: 'Google accounts cannot change password here. Use Google sign-in.' }, 400)
    }

    const valid = await verifyPassword(body.currentPassword, userRow.password_hash as string)
    if (!valid) {
      return c.json({ error: 'Current password is incorrect' }, 401)
    }

    const passwordHash = await hashPassword(body.newPassword)
    await c.env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
      .bind(passwordHash, userId)
      .run()

    // Invalidate all existing refresh tokens for this user
    await incrementUserTokenVersion(c.env.KV, userId)

    if (body.refreshToken) {
      await deleteRefreshToken(c.env.KV, body.refreshToken)
    }

    return c.json({ message: 'Password updated successfully' })
  } catch (error) {
    console.error('Change password error:', error)
    return c.json({ error: 'Failed to change password' }, 500)
  }
}

/** Sign in or register with a Google ID token */
export async function googleSignIn(c: Context<AppContext>) {
  try {
    const body = await c.req.json<GoogleSignInBody>()

    if (!body.idToken?.trim()) {
      return c.json({ error: 'Google ID token is required' }, 400)
    }

    const clientIds = getGoogleClientIds(c)
    if (clientIds.length === 0) {
      return c.json({ error: 'Google sign-in is not configured' }, 503)
    }

    const payload = await verifyGoogleIdToken(body.idToken.trim(), clientIds)
    const email = payload.email.trim().toLowerCase()
    const googleId = payload.sub
    const fullname = payload.name?.trim() || email.split('@')[0]

    let userRow = await c.env.DB.prepare('SELECT * FROM users WHERE google_id = ?')
      .bind(googleId)
      .first<Record<string, unknown>>()

    if (!userRow) {
      userRow = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?')
        .bind(email)
        .first<Record<string, unknown>>()

      if (userRow) {
        if ((userRow.user_type as UserType) === 'admin') {
          return c.json({ error: 'Admin accounts must use the admin portal.' }, 403)
        }

        await c.env.DB.prepare('UPDATE users SET google_id = ? WHERE id = ?')
          .bind(googleId, userRow.id as string)
          .run()
      } else {
        const userId = crypto.randomUUID()

        await c.env.DB.prepare(
          `INSERT INTO users (id, fullname, email, phone, password_hash, user_type, google_id)
           VALUES (?, ?, ?, ?, ?, 'customer', ?)`
        )
          .bind(
            userId,
            fullname,
            email,
            googlePhonePlaceholder(googleId),
            OAUTH_GOOGLE_PASSWORD,
            googleId
          )
          .run()

        userRow = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?')
          .bind(userId)
          .first<Record<string, unknown>>()
      }
    }

    if (!userRow) {
      return c.json({ error: 'Failed to create Google account' }, 500)
    }

    if ((userRow.user_type as UserType) === 'admin') {
      return c.json({ error: 'Admin accounts must use the admin portal.' }, 403)
    }

    return issueAuthTokens(c, userRow.id as string, userRow.user_type as UserType)
  } catch (error) {
    console.error('Google sign in error:', error)
    const message = error instanceof Error ? error.message : 'Google sign-in failed'
    return c.json({ error: message }, 401)
  }
}

/** Verify JWT from Authorization header — used by middleware */
export async function verifyAuthToken(
  c: Context<AppContext>,
  token: string
): Promise<{ userId: string; userType: UserType } | null> {
  const payload = await verifyAccessToken(token, getJwtSecret(c))
  if (!payload) return null
  return { userId: payload.sub, userType: payload.type }
}

export { extractBearerToken }
