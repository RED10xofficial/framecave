import type { UserType } from '../types/env'

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60 // 15 minutes

export interface AccessTokenPayload {
  sub: string
  type: UserType
  iat: number
  exp: number
}

function base64UrlEncode(data: ArrayBuffer | string): string {
  const str =
    typeof data === 'string'
      ? data
      : String.fromCharCode(...new Uint8Array(data))
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlDecode(input: string): string {
  const padded = input + '='.repeat((4 - (input.length % 4)) % 4)
  const base64 = padded.replace(/-/g, '+').replace(/_/g, '/')
  return atob(base64)
}

async function getSigningKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

export function getAccessTokenTtl(): number {
  return ACCESS_TOKEN_TTL_SECONDS
}

export async function signAccessToken(
  userId: string,
  userType: UserType,
  secret: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const payload: AccessTokenPayload = {
    sub: userId,
    type: userType,
    iat: now,
    exp: now + ACCESS_TOKEN_TTL_SECONDS,
  }

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = base64UrlEncode(JSON.stringify(payload))
  const unsigned = `${header}.${body}`

  const key = await getSigningKey(secret)
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(unsigned))

  return `${unsigned}.${base64UrlEncode(signature)}`
}

export async function verifyAccessToken(
  token: string,
  secret: string
): Promise<AccessTokenPayload | null> {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [headerB64, payloadB64, signatureB64] = parts
    const unsigned = `${headerB64}.${payloadB64}`

    const key = await getSigningKey(secret)
    const signatureBytes = Uint8Array.from(base64UrlDecode(signatureB64), (c) => c.charCodeAt(0))
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBytes,
      new TextEncoder().encode(unsigned)
    )

    if (!valid) return null

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as AccessTokenPayload
    const now = Math.floor(Date.now() / 1000)

    if (!payload.sub || !payload.type || !payload.exp || payload.exp < now) {
      return null
    }

    return payload
  } catch {
    return null
  }
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader?.startsWith('Bearer ')) return null
  const token = authHeader.slice(7).trim()
  return token || null
}
