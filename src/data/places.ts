import type { Coordinates } from './types'

export interface RegistryPlace {
  id: string
  name: string
  countryCode: string
  type: 'LOCALITY' | 'REGION' | 'COUNTRY'
  coordinates?: Coordinates
  context: string[]
}
export interface PlaceMatches {
  matches: RegistryPlace[]
  hasMore: boolean
}

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

export function readPlaceMatches(
  value: unknown,
  country: string,
  type: RegistryPlace['type'],
): PlaceMatches {
  const body = object(value)
  if (
    !Array.isArray(body.matches) ||
    body.matches.length > 20 ||
    typeof body.hasMore !== 'boolean'
  )
    throw new Error('The location service returned an invalid response.')
  const seen = new Set<string>()
  const matches = body.matches.map((entry): RegistryPlace => {
    const place = object(entry)
    if (
      typeof place.id !== 'string' ||
      !place.id.trim() ||
      seen.has(place.id) ||
      typeof place.name !== 'string' ||
      !place.name.trim() ||
      typeof place.countryCode !== 'string' ||
      place.countryCode.toLowerCase() !== country ||
      place.type !== type ||
      !Array.isArray(place.context) ||
      !place.context.every((name) => typeof name === 'string')
    )
      throw new Error('The location service returned an invalid place.')
    seen.add(place.id)
    const valid =
      typeof place.longitude === 'number' &&
      Number.isFinite(place.longitude) &&
      Math.abs(place.longitude) <= 180 &&
      typeof place.latitude === 'number' &&
      Number.isFinite(place.latitude) &&
      Math.abs(place.latitude) <= 90
    return {
      id: place.id,
      name: place.name,
      countryCode: country,
      type,
      coordinates: valid
        ? [place.longitude as number, place.latitude as number]
        : undefined,
      context: place.context as string[],
    }
  })
  return { matches, hasMore: body.hasMore }
}

export async function fetchPlaces(
  country: string,
  keyword: string,
  type: RegistryPlace['type'],
  region: string | undefined,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ nationId: country, keyword, type })
  if (region) params.set('region', region)
  const base = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
  const response = await fetch(`${base}/api/places?${params}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    if (response.status === 400)
      throw new Error('Check the place and region names, then try again.')
    throw new Error('Location lookup is unavailable. News search still works.')
  }
  return readPlaceMatches(await response.json(), country, type)
}
