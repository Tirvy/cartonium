import { z } from 'zod'
import telegramBots from '~~/server/utils/telegram-bots'
import { env } from '~~/server/utils/env'
import { saveSession, upsertTelegramUser } from '~~/server/utils/auth'
import { verifyTelegramIdToken } from '~~/server/utils/telegram-login'
import type { TelegramUserData } from '~~/server/utils/telegram-login'
import { checkRateLimit, clientKey } from '~~/server/utils/rate-limit'
import { readBodyAs } from '~~/server/utils/validation'

const bodySchema = z.object({
  id_token: z.string().min(1).max(8192),
})

function notifyTechChat(text: string) {
  const chatId = Number(env.NUXT_TELEGRAM_TECH_CHAT_ID)
  if (!Number.isFinite(chatId) || !telegramBots.botLogger) {
    return
  }
  telegramBots.botLogger
    .sendMessage({ chat_id: chatId, text })
    .catch((error: unknown) => console.error('[telegram-login] tech chat notify failed', error))
}

/**
 * Exchanges the `id_token` produced by the Telegram Login popup for a sealed
 * session. The token is verified cryptographically against Telegram's JWKS;
 * the client-supplied user object is never trusted.
 */
export default defineEventHandler(async (event) => {
  const body = await readBodyAs(event, bodySchema)

  const limit = checkRateLimit(`telegram-login:${clientKey(event)}`, 20, 60_000)
  if (!limit.ok) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many login attempts. Try again later.',
      data: { retryAfter: limit.retryAfterSeconds },
    })
  }

  let tgData: TelegramUserData | null = null
  try {
    tgData = await verifyTelegramIdToken(body.id_token)
  } catch (error) {
    console.error('[telegram-login] id_token verification failed', error)
  }

  if (!tgData) {
    notifyTechChat('telegram login rejected (invalid id_token)')
    throw createError({
      statusCode: 401,
      statusMessage: 'Not authed',
    })
  }

  const user = await upsertTelegramUser(tgData)
  await saveSession(event, user)

  notifyTechChat(
    `telegram login ok for ${tgData.id}${tgData.username ? ` (@${tgData.username})` : ''}`,
  )

  return { ok: true }
})
