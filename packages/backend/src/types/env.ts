export interface Env {
  R2?: R2Bucket
  DB: D1Database
  KV: KVNamespace
  API_URL: string
  JWT_SECRET: string
  RAZORPAY_KEY?: string
  RAZORPAY_SECRET?: string
  /** Web OAuth client ID — used to verify Google ID tokens from the customer portal */
  GOOGLE_CLIENT_ID?: string
  /** iOS OAuth client ID (optional, for mobile app tokens) */
  GOOGLE_IOS_CLIENT_ID?: string
  /** Android OAuth client ID (optional, for mobile app tokens) */
  GOOGLE_ANDROID_CLIENT_ID?: string
}

export type UserType = 'customer' | 'admin'

export interface AuthVariables {
  userId: string
  userType: UserType
}

export type AppContext = {
  Bindings: Env
  Variables: AuthVariables
}
