const PBKDF2_ITERATIONS = 100_000
const SALT_LENGTH = 16

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
}

function fromBase64(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0))
}

async function deriveKey(password: string, salt: Uint8Array): Promise<ArrayBuffer> {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )

  return crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  )
}

/** Hash a password for storage (salt:hash base64) */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH))
  const derived = new Uint8Array(await deriveKey(password, salt))
  return `${toBase64(salt)}:${toBase64(derived)}`
}

/** Verify a password against a stored hash */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [saltB64, hashB64] = stored.split(':')
  if (!saltB64 || !hashB64) return false

  const salt = fromBase64(saltB64)
  const expected = fromBase64(hashB64)
  const derived = new Uint8Array(await deriveKey(password, salt))

  if (derived.length !== expected.length) return false

  let mismatch = 0
  for (let i = 0; i < derived.length; i++) {
    mismatch |= derived[i] ^ expected[i]
  }
  return mismatch === 0
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters'
  return null
}

export function validateEmail(email: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email address'
  return null
}

export function validatePhone(phone: string): string | null {
  if (!/^[+]?[\d\s-]{10,15}$/.test(phone.trim())) return 'Invalid phone number'
  return null
}
