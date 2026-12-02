const MARKDOWN_V2_SPECIAL = /[_*[\]()~`>#+\-=|{}.!\\]/g

/**
 * Escapes user-provided text before it is embedded into a Telegram
 * `parse_mode: 'MarkdownV2'` message. Message templates may still add their own
 * formatting characters around the escaped values.
 */
export function escapeMarkdownV2(value: unknown): string {
  return String(value ?? '').replace(MARKDOWN_V2_SPECIAL, '\\$&')
}
