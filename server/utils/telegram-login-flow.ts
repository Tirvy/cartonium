export const telegramCallbackPath = '/auth/telegram/callback'
export const telegramLoginCookiePath = '/auth/telegram'

const stateMaxAgeSeconds = 10 * 60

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
