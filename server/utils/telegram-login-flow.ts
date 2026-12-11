import { getRequestURL, type H3Event } from 'h3'
import { env } from './env'

export const telegramCallbackPath = '/auth/telegram/callback'
export const telegramLoginCookiePath = '/auth/telegram'

const stateMaxAgeSeconds = 10 * 60

/**
 * The redirect URI Telegram sends the user back to. Defaults to the request
 * origin; set `NUXT_TELEGRAM_REDIRECT_URI` when a proxy/tunnel makes the
 * derived origin differ from the URL registered in BotFather.
 */
export function telegramCallbackUri(event: H3Event): string {
  if (env.NUXT_TELEGRAM_REDIRECT_URI) {
    return env.NUXT_TELEGRAM_REDIRECT_URI
  }
  return new URL(telegramCallbackPath, getRequestURL(event).origin).href
}

/** Short-lived HttpOnly cookies that carry OIDC state between start and callback. */
export function telegramLoginCookieOptions() {
  const secure =
    process.env.NUXT_SESSION_COOKIE_SECURE === 'false' ? false : !import.meta.dev

  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    path: telegramLoginCookiePath,
    maxAge: stateMaxAgeSeconds,
  }
}

/** Only allow same-site relative redirects after login (no open redirect). */
export function safeNextPath(next: unknown): string {
  const value = typeof next === 'string' && next ? next : '/'
  try {
    const url = new URL(value, 'http://cartonium.local')
    if (url.origin !== 'http://cartonium.local') {
      return '/'
    }
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}
