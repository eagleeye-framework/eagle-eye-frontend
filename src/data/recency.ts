const DAY_MS = 24 * 60 * 60 * 1000

/** Daily signals use publication time, never a repeated collection timestamp. */
export function isDailyPublication(publishedAt?: string, now = Date.now()) {
  // Avoid interpreting an upstream date without an offset in the browser's timezone.
  if (!publishedAt || !/(?:Z|[+-]\d{2}:?\d{2}|GMT|UTC)\s*$/i.test(publishedAt))
    return false
  const published = Date.parse(publishedAt)
  return (
    Number.isFinite(published) && published >= now - DAY_MS && published <= now
  )
}
