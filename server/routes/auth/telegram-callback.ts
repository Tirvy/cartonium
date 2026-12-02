import telegramBots from '#server/utils/telegram-bots'
import { env } from '#server/utils/env'
import { saveSession, upsertTelegramUser } from '#server/utils/auth'

function safeNext(next: unknown): string {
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

function notifyTechChat(text: string) {
  const chatId = Number(env.NUXT_TELEGRAM_TECH_CHAT_ID)
  if (!Number.isFinite(chatId) || !telegramBots.botLogger) {
    return
  }
  telegramBots.botLogger
    .sendMessage({ chat_id: chatId, text })
    .catch((error: unknown) => console.error('[telegram-callback] tech chat notify failed', error))
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const tgData = query as unknown as TelegramLoginPayload
  const authed = checkTelegramAuth(tgData)

  if (!authed) {
    notifyTechChat(`telegram login rejected${tgData?.id ? ` for id ${String(tgData.id)}` : ''}`)
    throw createError({
      statusCode: 400,
      statusMessage: 'Not authed',
    })
  }

  const user = await upsertTelegramUser(tgData)
  await saveSession(event, user)

  notifyTechChat(
    `telegram login ok for ${tgData.id}${tgData.username ? ` (@${tgData.username})` : ''}`,
  )

  await sendRedirect(event, safeNext(query.next))
})
