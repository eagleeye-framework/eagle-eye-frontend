import type { FeedView } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

/** Use publication time with an explicit timezone; collection time never determines age. */
export function isPublicationInView(
  publishedAt: string | undefined,
  view: FeedView,
  now = Date.now(),
) {
  if (!publishedAt || !/(?:Z|[+-]\d{2}:?\d{2}|GMT|UTC)\s*$/i.test(publishedAt))
    return false
  const timestamp = publishedAt.trim().replace(/^(\d{4}-\d{2}-\d{2}) /, '$1T')
  const published = Date.parse(timestamp)
  if (!Number.isFinite(published) || published > now) return false
  return view === 'history'
    ? published < now - DAY_MS
    : published >= now - DAY_MS
}

export function isRecentPublication(publishedAt?: string, now = Date.now()) {
  return isPublicationInView(publishedAt, 'current', now)
}
