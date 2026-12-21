import { useEffect, useMemo, useState } from 'react'
import { cities, regions, selectedArea, gatewayCountryIds } from '../data/areas'
import { fetchPlaces } from '../data/places'
import type { PlaceMatches, RegistryPlace } from '../data/places'
import type { Area, DataMode, Selection } from '../data/types'

interface Lookup extends PlaceMatches {
  key: string
  status: 'loading' | 'ready' | 'error'
  error?: string
  chosenId?: string
}

/** Resolve navigation from the registry, never from article mentions or collection areas. */
export function usePlaceArea(mode: DataMode, selection: Selection) {
  const [lookup, setLookup] = useState<Lookup>()
  const [revision, setRevision] = useState(0)
  const query = useMemo(() => {
    if (mode !== 'gateway' || !gatewayCountryIds.includes(selection.country))
      return undefined
    const regionIds = new Set(
      regions
        .filter((item) => item.parent === selection.country)
        .map((item) => item.id),
    )
    const city = cities.find(
      (item) => item.id === selection.city && regionIds.has(item.parent ?? ''),
    )
    const region =
      regions.find(
        (item) =>
          item.id === selection.region && item.parent === selection.country,
      )?.name ?? selection.region
    if (selection.city)
      return {
        country: selection.country,
        keyword: city?.name ?? selection.city,
        type: 'LOCALITY' as const,
        region: region || undefined,
      }
    if (region)
      return {
        country: selection.country,
        keyword: region,
        type: 'REGION' as const,
        region: undefined,
      }
    return undefined
  }, [mode, selection.country, selection.region, selection.city])
  const key = query ? JSON.stringify(query) : ''
  useEffect(() => {
    if (!query) return
    const controller = new AbortController()
    setLookup({ key, status: 'loading', matches: [], hasMore: false })
    void fetchPlaces(
      query.country,
      query.keyword,
      query.type,
      query.region,
      controller.signal,
    )
      .then((result) => {
        if (!controller.signal.aborted)
          setLookup({ ...result, key, status: 'ready' })
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setLookup({
            key,
            status: 'error',
            matches: [],
            hasMore: false,
            error:
              failure instanceof Error
                ? failure.message
                : 'Location lookup is unavailable. News search still works.',
          })
      })
    return () => controller.abort()
  }, [key, query, revision])

  const current = lookup?.key === key ? lookup : undefined
  const chosen =
    current?.matches.find((place) => place.id === current.chosenId) ??
    (current?.matches.length === 1 && !current.hasMore
      ? current.matches[0]
      : undefined)
  const fallback = selectedArea(
    query
      ? {
          ...selection,
          city: '',
          region: query.type === 'REGION' ? '' : selection.region,
        }
      : selection,
  )
  const area = useMemo<Area>(
    () =>
      chosen?.coordinates
        ? {
            id: `registry:${chosen.countryCode}:${chosen.id}`,
            name: chosen.name,
            center: chosen.coordinates,
            zoom: chosen.type === 'LOCALITY' ? 12.7 : 7.6,
          }
        : fallback,
    [chosen, fallback],
  )

  const choose = (place: RegistryPlace) => {
    if (!place.coordinates) return
    setLookup((value) =>
      value?.key === key ? { ...value, chosenId: place.id } : value,
    )
  }
  return {
    area,
    status: !query
      ? ('idle' as const)
      : (current?.status ?? ('loading' as const)),
    matches: current?.matches ?? [],
    hasMore: current?.hasMore ?? false,
    chosen,
    error: current?.error,
    name: query?.keyword,
    choose,
    retry: () => setRevision((value) => value + 1),
  }
}
