import { describe, expect, it } from 'vitest'
import { checkRateLimit } from '../server/utils/rate-limit'

describe('checkRateLimit', () => {
  it('allows requests up to the limit, then rejects', () => {
    const key = `test:${Math.random()}`
    expect(checkRateLimit(key, 2, 60_000).ok).toBe(true)
    expect(checkRateLimit(key, 2, 60_000).ok).toBe(true)

    const blocked = checkRateLimit(key, 2, 60_000)
    expect(blocked.ok).toBe(false)
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
  })
})
