import type { UserType } from '../types/env'

const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days

export interface RefreshTokenData {
  userId: string
  userType: UserType
  tokenVersion: number
  createdAt: string
}

function refreshKey(token: string): string {
  return `refresh:${token}`
}

function userVersionKey(userId: string): string {
  return `user:${userId}:token_version`
}

export function createRefreshTokenValue(): string {
  return crypto.randomUUID() + crypto.randomUUID().replace(/-/g, '')
}

export async function getUserTokenVersion(kv: KVNamespace, userId: string): Promise<number> {
  const raw = await kv.get(userVersionKey(userId))
  return raw ? parseInt(raw, 10) : 0
}

export async function incrementUserTokenVersion(kv: KVNamespace, userId: string): Promise<number> {
  const current = await getUserTokenVersion(kv, userId)
  const next = current + 1
  await kv.put(userVersionKey(userId), String(next))
  return next
}

export async function storeRefreshToken(
  kv: KVNamespace,
  token: string,
  data: RefreshTokenData
): Promise<void> {
  await kv.put(refreshKey(token), JSON.stringify(data), {
    expirationTtl: REFRESH_TOKEN_TTL_SECONDS,
  })
}

export async function getRefreshToken(
  kv: KVNamespace,
  token: string
): Promise<RefreshTokenData | null> {
  const raw = await kv.get(refreshKey(token))
  if (!raw) return null
  return JSON.parse(raw) as RefreshTokenData
}

export async function deleteRefreshToken(kv: KVNamespace, token: string): Promise<void> {
  await kv.delete(refreshKey(token))
}

export async function validateRefreshToken(
  kv: KVNamespace,
  token: string
): Promise<RefreshTokenData | null> {
  const data = await getRefreshToken(kv, token)
  if (!data) return null

  const currentVersion = await getUserTokenVersion(kv, data.userId)
  if (data.tokenVersion !== currentVersion) {
    await deleteRefreshToken(kv, token)
    return null
  }

  return data
}

export function getRefreshTokenTtl(): number {
  return REFRESH_TOKEN_TTL_SECONDS
}
