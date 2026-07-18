const DEFAULT_API_BASE = 'https://framecave-api.amdofficialmailbox.workers.dev'

let configuredApiBase: string | null = null

export function setApiBase(url: string): void {
  configuredApiBase = url.replace(/\/$/, '')
}

export function getApiBase(): string {
  if (configuredApiBase) return configuredApiBase

  if (typeof process !== 'undefined') {
    const env = process.env as Record<string, string | undefined>
    if (env.NEXT_PUBLIC_API_URL) return env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
    if (env.VITE_API_URL) return env.VITE_API_URL.replace(/\/$/, '')
    if (env.EXPO_PUBLIC_API_URL) return env.EXPO_PUBLIC_API_URL.replace(/\/$/, '')
    if (env.API_URL) return env.API_URL.replace(/\/$/, '')
  }

  return DEFAULT_API_BASE
}
