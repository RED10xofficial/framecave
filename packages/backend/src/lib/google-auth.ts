export interface GoogleTokenPayload {
  sub: string
  email: string
  email_verified: string | boolean
  name?: string
  picture?: string
  aud: string
}

const OAUTH_GOOGLE_PASSWORD = 'oauth:google'

/** Sentinel stored in password_hash for Google-only accounts (not a valid PBKDF2 hash). */
export function isGoogleOnlyAccount(passwordHash: string | null | undefined): boolean {
  return passwordHash === OAUTH_GOOGLE_PASSWORD
}

export function googlePhonePlaceholder(googleId: string): string {
  return `google:${googleId}`
}

export function isGooglePhonePlaceholder(phone: string | null | undefined): boolean {
  return !!phone && phone.startsWith('google:')
}

/** Verify a Google ID token and ensure it was issued for one of the configured client IDs. */
export async function verifyGoogleIdToken(
  idToken: string,
  allowedClientIds: string[]
): Promise<GoogleTokenPayload> {
  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  )

  if (!res.ok) {
    throw new Error('Invalid Google token')
  }

  const payload = (await res.json()) as GoogleTokenPayload & {
    error?: string
    error_description?: string
  }

  if (payload.error) {
    throw new Error(payload.error_description || 'Invalid Google token')
  }

  if (!allowedClientIds.includes(payload.aud)) {
    throw new Error('Google token audience mismatch')
  }

  const verified = payload.email_verified === true || payload.email_verified === 'true'
  if (!verified) {
    throw new Error('Google email is not verified')
  }

  if (!payload.email || !payload.sub) {
    throw new Error('Google token missing required fields')
  }

  return payload
}

export { OAUTH_GOOGLE_PASSWORD }
