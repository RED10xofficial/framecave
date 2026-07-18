export type UserType = 'customer' | 'admin'

export interface User {
  id: string
  fullname: string
  email: string
  phone: string
  user_type: UserType
  created_at: Date | string
}

/** User record as stored in the database (includes password hash) */
export interface UserRecord extends User {
  password_hash: string
}

export interface CreateUserInput {
  fullname: string
  email: string
  phone: string
  password: string
  user_type?: UserType
}

export const USER_TYPES: UserType[] = ['customer', 'admin']
