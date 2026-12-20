import { describe, expect, it } from 'vitest'
import { isDailyPublication } from './recency'

const now = Date.parse('2026-12-20T12:00:00Z')

describe('daily publication window', () => {
  it('accepts ISO and RSS dates with explicit timezone offsets', () => {
    expect(isDailyPublication('2026-12-20T11:00:00Z', now)).toBe(true)
    expect(isDailyPublication('Sun, 20 Dec 2026 12:00:00 +0100', now)).toBe(
      true,
    )
    expect(isDailyPublication('Sun, 20 Dec 2026 11:00:00 GMT', now)).toBe(true)
  })

  it('includes the 24-hour boundary and expires an article past it', () => {
    const publication = '2026-12-19T12:00:00Z'
    expect(isDailyPublication(publication, now)).toBe(true)
    expect(isDailyPublication(publication, now + 1)).toBe(false)
  })

  it('excludes old publications even if they could have been collected today', () => {
    expect(isDailyPublication('Thu, 10 Dec 2026 08:10:00 +0100', now)).toBe(
      false,
    )
  })

  it('excludes missing, invalid, ambiguous and future dates', () => {
    for (const date of [
      undefined,
      '',
      'not a date',
      '2026-12-20',
      '2026-12-20T11:00:00',
      '2026-12-20T12:00:01Z',
    ]) {
      expect(isDailyPublication(date, now)).toBe(false)
    }
  })
})
