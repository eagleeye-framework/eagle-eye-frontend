import { describe, expect, it } from 'vitest'
import { isPublicationInView, isRecentPublication } from './recency'

const now = Date.parse('2026-12-20T12:00:00Z')

describe('24-hour publication window', () => {
  it('accepts ISO and RSS dates with explicit timezone offsets', () => {
    expect(isRecentPublication('2026-12-20T11:00:00Z', now)).toBe(true)
    expect(isRecentPublication('2026-12-20T11:00:00Z', now)).toBe(true)
    expect(isRecentPublication('2026-12-20 12:00:00+01:00', now)).toBe(true)
    expect(isRecentPublication('Sun, 20 Dec 2026 12:00:00 +0100', now)).toBe(
      true,
    )
    expect(isRecentPublication('Sun, 20 Dec 2026 11:00:00 GMT', now)).toBe(true)
  })

  it('includes the 24-hour boundary and expires an article past it', () => {
    const publication = '2026-12-19T12:00:00Z'
    expect(isRecentPublication(publication, now)).toBe(true)
    expect(isRecentPublication(publication, now + 1)).toBe(false)
  })

  it('excludes old publications even if they could have been collected today', () => {
    expect(isRecentPublication('Thu, 10 Dec 2026 08:10:00 +0100', now)).toBe(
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
      expect(isRecentPublication(date, now)).toBe(false)
    }
  })
  it('uses the complementary archive boundary and keeps articles older than 30 days', () => {
    expect(isPublicationInView('2026-12-19T12:00:00Z', 'history', now)).toBe(
      false,
    )
    expect(isPublicationInView('2026-12-19T11:59:59Z', 'history', now)).toBe(
      true,
    )
    expect(isPublicationInView('2026-09-01T12:00:00Z', 'history', now)).toBe(
      true,
    )
    expect(isPublicationInView('2026-12-20T11:00:00Z', 'history', now)).toBe(
      false,
    )
    for (const date of [
      undefined,
      'bad',
      '2026-12-20T11:00:00',
      '2026-12-21T11:00:00Z',
    ])
      expect(isPublicationInView(date, 'history', now)).toBe(false)
  })
})
