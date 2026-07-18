import type { User, UserType } from 'shared'
import { isGooglePhonePlaceholder } from './google-auth'

export function parseUserRow(row: Record<string, unknown>): User {
  const rawPhone = row.phone as string
  return {
    id: row.id as string,
    fullname: row.fullname as string,
    email: row.email as string,
    phone: isGooglePhonePlaceholder(rawPhone) ? '' : rawPhone,
    user_type: row.user_type as UserType,
    created_at: row.created_at as string,
  }
}

export function sanitizeUser(user: User): User {
  return { ...user }
}
