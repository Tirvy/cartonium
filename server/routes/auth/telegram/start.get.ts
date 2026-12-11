import crypto from 'node:crypto'
import { z } from 'zod'
import { env } from '~~/server/utils/env'
import {
  safeNextPath,
  telegramCallbackUri,
  telegramLoginCookieOptions,
} from '~~/server/utils/telegram-login-flow'
import { getQueryAs } from '~~/server/utils/validation'

/**
 * Starts the Telegram OIDC authorization-code flow with PKCE.
 * The verifier, state and post-login path are kept in short-lived HttpOnly
 * cookies and checked in `/auth/telegram/callback`.
 */
export default defineEventHandler((event) => {
  const clientId = env.NUXT_PUBLIC_BOT_CLIENT_ID
  if (!clientId || !env.NUXT_BOT_CLIENT_SECRET) {
    throw createError({ statusCode: 500, statusMessage: 'Telegram login is not configured' })
  }

  const query = getQueryAs(event, z.object({ next: z.string().optional() }))

  const state = crypto.randomBytes(24).toString('base64url')
  const verifier = crypto.randomBytes(32).toString('base64url')
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url')
  const options = telegramLoginCookieOptions()
  const redirectUri = telegramCallbackUri(event)

  if (import.meta.dev) {
    console.info(`[telegram-login] redirect_uri=${redirectUri}`)
  }

  setCookie(event, 'tg_login_state', state, options)
  setCookie(event, 'tg_login_verifier', verifier, options)
  setCookie(event, 'tg_login_next', safeNextPath(query.next), options)

  const authUrl = new URL('https://oauth.telegram.org/auth')
  authUrl.searchParams.set('client_id', clientId)
  authUrl.searchParams.set('redirect_uri', redirectUri)
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('scope', 'openid profile telegram:bot_access')
  authUrl.searchParams.set('state', state)
  authUrl.searchParams.set('code_challenge', challenge)
  authUrl.searchParams.set('code_challenge_method', 'S256')

  return sendRedirect(event, authUrl.href)
})
