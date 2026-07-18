import { BUILDER_COPY } from './builderCopy'

export const NEXT_STEP_LOADER_MS = 3000

export const LOADER_ACTIONS = {
  auth: 'auth',
  photo: 'photo',
  next: 'next',
  submit: 'submit',
  orders: 'orders',
  ordersMore: 'ordersMore',
  login: 'login',
  signup: 'signup',
} as const

export type LoaderAction = keyof typeof LOADER_ACTIONS

export const LOADER_MESSAGES: Record<LoaderAction, string> = {
  auth: 'Opening your gift cave…',
  photo: BUILDER_COPY.upload.loading,
  next: 'Getting your gift ready…',
  submit: BUILDER_COPY.buttons.submitting,
  orders: 'Gathering your happiness gifts…',
  ordersMore: 'Finding more gifts…',
  login: 'Signing you in…',
  signup: 'Creating your account…',
}

export function loaderMessage(action: LoaderAction): string {
  return LOADER_MESSAGES[action]
}
