import { cities, regions, gatewayCountryIds } from './areas'
import { readEventLocation } from './eventLocation'
import { sampleStories } from './sample'
import { isPublicationInView } from './recency'
import type {
  Coverage,
  DataMode,
  FeedPage,
  FeedQuery,
  FeedView,
  Story,
} from './types'

type JsonRecord = Record<string, unknown>

function record(value: unknown): JsonRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonRecord)
    : {}
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

export function safeArticleUrl(
  value: unknown,
  base?: string,
): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined
  try {
    const url = new URL(value, base)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

function html(value: unknown): Document | undefined {
  const content = text(value)
  return content
    ? new DOMParser().parseFromString(content, 'text/html')
    : undefined
}

function documentText(document?: Document): string | undefined {
  return document?.body.textContent?.trim() || undefined
}

function previewImage(
  document: Document | undefined,
  articleUrl?: string,
): string | undefined {
  for (const image of document?.querySelectorAll('img') ?? []) {
    const width = image.getAttribute('width')
    const height = image.getAttribute('height')
    if (width && height && Number(width) <= 1 && Number(height) <= 1) continue
    const url =
      safeArticleUrl(image.getAttribute('src'), articleUrl) ??
      safeArticleUrl(image.getAttribute('data-src'), articleUrl)
    if (url) return url
  }
  return undefined
}

export function observationToStory(value: unknown): Story {
  const item = record(value)
  const observation = record(item.observation)
  const nationId = text(item.nationId)
  const id = text(observation.id)
  if (!nationId || !id)
    throw new Error('The Gateway returned an invalid observation.')
  const article = record(observation.article)
  const rss = record(observation.rssItem)
  const content = observation.article ? article : rss
  const headline = documentText(html(content.title)) ?? 'Untitled report'
  const description = html(content.description)
  const body = html(content.content)
  const summary = documentText(description) ?? documentText(body)
  const url = safeArticleUrl(content.link ?? content.url)
  const imageUrl =
    safeArticleUrl(content.image, url) ??
    previewImage(description, url) ??
    previewImage(body, url)
  const publishedAt =
    text(item.publishedAt) ??
    text(content.pubDate) ??
    text(content.published_at) ??
    text(content.publishedAt)
  const publisher = record(article.source)
  const source =
    text(publisher.name) ??
    (url ? new URL(url).hostname.replace(/^www\./, '') : 'Source not provided')
  const eventLocation = readEventLocation(observation.eventLocation)
  const coverage: Coverage = {
    id,
    headline,
    source,
    summary,
    url,
    publishedAt,
    eventLocation,
  }
  // requestedArea and publisher locations are provenance, not event coordinates.
  return {
    id,
    headline,
    coordinates: eventLocation?.coordinates,
    eventLocation,
    country: nationId,
    imageUrl,
    summary,
    publishedAt,
    coverage: [coverage],
    sample: false,
  }
}

export async function fetchFeed(
  mode: DataMode,
  query: FeedQuery,
  cursor: string | null,
  signal: AbortSignal,
  view: FeedView = 'current',
): Promise<FeedPage> {
  const overview =
    view === 'current' &&
    !query.country &&
    !query.region &&
    !query.city &&
    !query.keyword.trim()
  if (mode === 'sample') {
    signal.throwIfAborted()
    if (view === 'history') return { stories: [], nextCursor: null }
    const keyword = query.keyword.toLocaleLowerCase()
    return {
      stories: sampleStories
        .filter(
          (story) =>
            (!query.country || story.country === query.country) &&
            (!query.region || story.region === query.region) &&
            (!query.city || story.city === query.city) &&
            (!keyword ||
              `${story.headline} ${story.summary ?? ''}`
                .toLocaleLowerCase()
                .includes(keyword)),
        )
        .slice(0, overview ? 10 : undefined),
      nextCursor: null,
    }
  }
  if (query.country && !gatewayCountryIds.includes(query.country)) {
    throw new Error(
      'The Gateway currently serves Poland and Italy. Explore Portugal in the sample atlas.',
    )
  }
  const endpoint = `${(import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')}/api/news${view === 'history' ? '/history' : overview ? '/latest' : ''}`
  const params = new URLSearchParams({ size: overview ? '10' : '20' })
  if (query.country) params.set('nationId', query.country)
  const areaKeyword =
    cities.find((area) => area.id === query.city)?.name ??
    (query.city ||
      regions.find((area) => area.id === query.region)?.name ||
      query.region)
  const keyword = areaKeyword || query.keyword.trim()
  if (keyword) params.set('keyword', keyword)
  if (cursor) params.set('cursor', cursor)
  const response = await fetch(`${endpoint}?${params}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    const body = record(await response.json().catch(() => null))
    throw new Error(
      text(body.message) ?? `Gateway request failed (${response.status}).`,
    )
  }
  const body = record(await response.json())
  if (
    !Array.isArray(body.items) ||
    (body.nextCursor != null && typeof body.nextCursor !== 'string')
  ) {
    throw new Error('The Gateway returned an unexpected feed response.')
  }
  const now = Date.now()
  const stories = body.items
    .map(observationToStory)
    .filter((story) => isPublicationInView(story.publishedAt, view, now))
  const search = query.keyword.trim().toLocaleLowerCase()
  return {
    stories:
      areaKeyword && search
        ? stories.filter((story) =>
            `${story.headline} ${story.summary ?? ''}`
              .toLocaleLowerCase()
              .includes(search),
          )
        : stories,
    nextCursor: overview ? null : (text(body.nextCursor) ?? null),
  }
}
