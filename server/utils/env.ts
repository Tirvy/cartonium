import { z } from 'zod'

const optionalString = z.string().optional().default('')

/**
 * Centralised, validated access to server environment variables. Reading
 * `process.env` directly scattered across modules makes typos hard to spot;
 * add new keys here instead.
 */
const envSchema = z.object({
  NUXT_BOT_TOKEN: optionalString,
  NUXT_BOT_CLIENT_SECRET: optionalString,
  NUXT_TELEGRAM_REDIRECT_URI: optionalString,
  NUXT_PUBLIC_BOT_LOGIN: optionalString,
  NUXT_PUBLIC_BOT_CLIENT_ID: optionalString,
  NUXT_BOT_LOGER_TOKEN: optionalString,
  NUXT_TELEGRAM_TECH_CHAT_ID: optionalString,
  NUXT_BOT_SCHEDULE_TOKEN: optionalString,
  NUXT_BOT_BLOODBOWL_TOKEN: optionalString,
  NUXT_BOT_BLOODBOWL_SPREADSHEET: optionalString,
  NUXT_BOT_BLOODBOWL_LEAGUE: optionalString,
  NUXT_BOT_BLOODBOWL_SUPPORT_ID: optionalString,
  NUXT_BOT_LUBA_TOKEN: optionalString,
  NUXT_BOT_LUBA_SPREADSHEET: optionalString,
  NUXT_BOT_FLOODREADER_TOKEN: optionalString,
})

export const env = envSchema.parse(process.env)
