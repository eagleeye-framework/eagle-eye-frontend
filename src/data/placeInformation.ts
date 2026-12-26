export interface PlaceImage {
  url: string
  fileName?: string | null
  altText?: string | null
  width?: number | null
  height?: number | null
  sourceUrl?: string | null
  artist?: string | null
  credit?: string | null
  attributionText?: string | null
  licenseName?: string | null
  licenseUrl?: string | null
}

export interface PlaceInformation {
  placeId: string
  name: string
  countryCode: string
  language: string
  image?: PlaceImage | null
  sections: { type: string; title: string; text: string; sourceIds: string[] }[]
  sources: {
    id: string
    provider: string
    title: string
    url: string | null
    attributionText: string | null
    licenseName: string | null
    licenseUrl: string | null
  }[]
}

export function externalUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

export function readPlaceInformation(
  value: unknown,
  placeId: string,
  country: string,
): PlaceInformation {
  if (!value || typeof value !== 'object')
    throw new Error('Invalid place information response.')
  const data = value as PlaceInformation
  if (
    data.placeId !== placeId ||
    typeof data.countryCode !== 'string' ||
    data.countryCode.toLowerCase() !== country ||
    typeof data.name !== 'string' ||
    typeof data.language !== 'string' ||
    !validPlaceImage(data.image) ||
    !Array.isArray(data.sections) ||
    !Array.isArray(data.sources) ||
    !data.sources.every(
      (source) =>
        source &&
        typeof source.id === 'string' &&
        typeof source.provider === 'string' &&
        typeof source.title === 'string' &&
        [
          source.url,
          source.attributionText,
          source.licenseName,
          source.licenseUrl,
        ].every((field) => field == null || typeof field === 'string'),
    ) ||
    !data.sections.every(
      (section) =>
        section &&
        typeof section.type === 'string' &&
        typeof section.title === 'string' &&
        typeof section.text === 'string' &&
        Array.isArray(section.sourceIds) &&
        section.sourceIds.every(
          (id) =>
            typeof id === 'string' &&
            data.sources.some((source) => source.id === id),
        ),
    )
  ) {
    throw new Error('Invalid place information response.')
  }
  return data
}

function validPlaceImage(value: unknown): boolean {
  if (value == null) return true
  if (typeof value !== 'object' || Array.isArray(value)) return false
  const image = value as Record<string, unknown>
  return (
    typeof image.url === 'string' &&
    image.url.trim().length > 0 &&
    [
      'fileName',
      'altText',
      'sourceUrl',
      'artist',
      'credit',
      'attributionText',
      'licenseName',
      'licenseUrl',
    ].every((key) => image[key] == null || typeof image[key] === 'string') &&
    ['width', 'height'].every(
      (key) =>
        image[key] == null ||
        (typeof image[key] === 'number' &&
          Number.isSafeInteger(image[key]) &&
          image[key] > 0),
    )
  )
}

export async function fetchPlaceInformation(
  placeId: string,
  country: string,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ nationId: country })
  const base = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
  const response = await fetch(
    `${base}/api/places/${encodeURIComponent(placeId)}/about?${params}`,
    {
      signal: AbortSignal.any([signal, AbortSignal.timeout(65_000)]),
      headers: { Accept: 'application/json' },
    },
  )
  if (response.status === 404) return null
  if (!response.ok)
    throw new Error(
      'Place information is temporarily unavailable. Please try again.',
    )
  return readPlaceInformation(await response.json(), placeId, country)
}
