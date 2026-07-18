import type { User, UserType } from './user'

export interface SignUpInput {
  fullname: string
  email: string
  phone: string
  password: string
  user_type?: UserType
}

export interface SignInInput {
  email: string
  password: string
}

export interface GoogleSignInInput {
  idToken: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface AuthResponse extends AuthTokens {
  user: User
}

export interface RefreshTokenInput {
  refreshToken: string
}

export interface MeResponse {
  user: User
  expiresIn: number
}

export const ACCESS_TOKEN_STORAGE_KEY = 'framecave_access_token'
export const REFRESH_TOKEN_STORAGE_KEY = 'framecave_refresh_token'
export const USER_STORAGE_KEY = 'framecave_user'

/** @deprecated Use ACCESS_TOKEN_STORAGE_KEY */
export const TOKEN_STORAGE_KEY = ACCESS_TOKEN_STORAGE_KEY

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}
