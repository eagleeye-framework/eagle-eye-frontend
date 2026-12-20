const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** Current signals use publication time, never a repeated collection timestamp. */
export function isRecentPublication(publishedAt?: string, now = Date.now()) {
  // Avoid interpreting an upstream date without an offset in the browser's timezone.
  if (!publishedAt || !/(?:Z|[+-]\d{2}:?\d{2}|GMT|UTC)\s*$/i.test(publishedAt))
    return false
  // The provider supplies a space separator; normalize syntax, preserving its offset.
  const timestamp = publishedAt.trim().replace(/^(\d{4}-\d{2}-\d{2}) /, '$1T')
  const published = Date.parse(timestamp)
  return (
    Number.isFinite(published) && published >= now - WEEK_MS && published <= now
  )
}
