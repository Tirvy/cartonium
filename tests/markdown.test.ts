import { describe, expect, it } from 'vitest'
import { escapeMarkdownV2 } from '../server/utils/markdown'

describe('escapeMarkdownV2', () => {
  it('escapes Telegram MarkdownV2 special characters', () => {
    expect(escapeMarkdownV2('a_b*c[d]')).toBe('a\\_b\\*c\\[d\\]')
    expect(escapeMarkdownV2('Catan (2024)!')).toBe('Catan \\(2024\\)\\!')
  })

  it('handles nullish values', () => {
    expect(escapeMarkdownV2(null)).toBe('')
    expect(escapeMarkdownV2(undefined)).toBe('')
  })
})
