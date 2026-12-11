import { z } from 'zod'
import telegramBots from '~~/server/utils/telegram-bots'
import { env } from '~~/server/utils/env'
import { saveSession, upsertTelegramUser } from '~~/server/utils/auth'
import { verifyTelegramIdToken } from '~~/server/utils/telegram-login'
import {
  safeNextPath,
  telegramCallbackPath,
  telegramLoginCookiePath,
} from '~~/server/utils/telegram-login-flow'
import { getQueryAs } from '~~/server/utils/validation'

interface TelegramTokenResponse {
  id_token?: string
  error?: string
  error_description?: string
}

const querySchema = z.object({
  code: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
})

const cookieNames = ['tg_login_state', 'tg_login_verifier', 'tg_login_next'] as const

function notifyTechChat(text: string) {
  const chatId = Number(env.NUXT_TELEGRAM_TECH_CHAT_ID)
  if (!Number.isFinite(chatId) || !telegramBots.botLogger) {
    return
  }
  telegramBots.botLogger
    .sendMessage({ chat_id: chatId, text })
    .catch((error: unknown) => console.error('[telegram-login] tech chat notify failed', error))
}

function clearFlowCookies(event: Parameters<typeof deleteCookie>[0]) {
  for (const name of cookieNames) {
    deleteCookie(event, name, { path: telegramLoginCookiePath })
  }
}

/**
 * Telegram OIDC callback: validates state + PKCE, exchanges the code for an
 * id_token, verifies the token against Telegram's JWKS and opens a session.
 */
export default defineEventHandler(async (event) => {
  const query = getQueryAs(event, querySchema)
  const state = getCookie(event, 'tg_login_state')
  const verifier = getCookie(event, 'tg_login_verifier')
  const next = safeNextPath(getCookie(event, 'tg_login_next'))

  clearFlowCookies(event)

  if (query.error) {
    notifyTechChat(`telegram login rejected: ${query.error}`)
    throw createError({
      statusCode: 401,
      statusMessage: query.error_description || 'Telegram login was cancelled',
    })
  }

  if (!query.code || !query.state || !state || query.state !== state || !verifier) {
    notifyTechChat('telegram login rejected: invalid state or code')
    throw createError({ statusCode: 400, statusMessage: 'Invalid Telegram login state' })
  }

  const clientId = env.NUXT_PUBLIC_BOT_CLIENT_ID
  const clientSecret = env.NUXT_BOT_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    throw createError({ statusCode: 500, statusMessage: 'Telegram login is not configured' })
  }

  const redirectUri = new URL(telegramCallbackPath, getRequestURL(event).origin).href
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')

  let token: TelegramTokenResponse
  try {
    token = await $fetch<TelegramTokenResponse>('https://oauth.telegram.org/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: query.code,
        redirect_uri: redirectUri,
        client_id: clientId,
        code_verifier: verifier,
      }).toString(),
    })
  } catch (error) {
    console.error('[telegram-login] token exchange failed', error)
    notifyTechChat('telegram login rejected: token exchange failed')
    throw createError({ statusCode: 401, statusMessage: 'Telegram login failed' })
  }

  if (token.error || !token.id_token) {
    notifyTechChat(`telegram login rejected: ${token.error || 'missing id_token'}`)
    throw createError({
      statusCode: 401,
      statusMessage: token.error_description || 'Telegram login failed',
    })
  }

  let tgData = null
  try {
    tgData = await verifyTelegramIdToken(token.id_token)
  } catch (error) {
    console.error('[telegram-login] id_token verification failed', error)
  }

  if (!tgData) {
    notifyTechChat('telegram login rejected (invalid id_token)')
    throw createError({ statusCode: 401, statusMessage: 'Not authed' })
  }

  const user = await upsertTelegramUser(tgData)
  await saveSession(event, user)

  notifyTechChat(
    `telegram login ok for ${tgData.id}${tgData.username ? ` (@${tgData.username})` : ''}`,
  )

  return sendRedirect(event, next)
})
