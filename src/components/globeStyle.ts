import type { StyleSpecification } from 'maplibre-gl'

// Keep the globe available while the street style loads, even offline.
export function globeStyle(streets?: StyleSpecification): StyleSpecification {
  const cutoff = streets ? 3.2 : 24
  const lines: number[][][] = []
  for (let lng = -180; lng < 180; lng += 15)
    lines.push([
      [lng, -85],
      [lng, 85],
    ])
  for (let lat = -75; lat <= 75; lat += 15)
    lines.push(Array.from({ length: 121 }, (_, i) => [i * 3 - 180, lat]))

  return {
    ...streets,
    version: 8,
    projection: { type: 'globe' },
    sources: {
      ...streets?.sources,
      world: {
        type: 'geojson',
        data: '/world.geojson',
        maxzoom: 4,
        attribution: 'Natural Earth',
      },
      grid: {
        type: 'geojson',
        data: { type: 'MultiLineString', coordinates: lines },
      },
      'coverage-links': {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      },
    },
    layers: [
      {
        id: 'ocean',
        type: 'background',
        maxzoom: cutoff,
        paint: { 'background-color': '#3868d9' },
      },
      {
        id: 'meridians',
        type: 'line',
        source: 'grid',
        maxzoom: cutoff,
        paint: {
          'line-color': '#badfff',
          'line-opacity': 0.34,
          'line-width': 0.7,
        },
      },
      {
        id: 'continents',
        type: 'fill',
        source: 'world',
        maxzoom: cutoff,
        paint: { 'fill-color': '#e5f1ff', 'fill-outline-color': '#94afd9' },
      },
      ...(streets?.layers ?? [])
        .map((layer) => ({
          ...layer,
          minzoom: Math.max(cutoff, layer.minzoom ?? 0),
        }))
        .filter((layer) => layer.minzoom < (layer.maxzoom ?? 25)),
      {
        id: 'coverage-links',
        type: 'line',
        source: 'coverage-links',
        paint: {
          'line-color': '#365eca',
          'line-width': 2,
          'line-opacity': 0.85,
          'line-dasharray': [2, 2],
        },
      },
    ],
  }
}
