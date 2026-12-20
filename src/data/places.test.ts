import { describe, expect, it } from 'vitest'
import { readPlaceMatches } from './places'
import { selectedArea } from './areas'

const place = {
  id: '3101950',
  name: 'Bytom',
  countryCode: 'pl',
  type: 'LOCALITY',
  latitude: 50.34802,
  longitude: 18.93282,
  context: ['Śląskie'],
}

describe('registry navigation contract', () => {
  it('uses longitude-latitude order and retains ambiguity and missing coordinates', () => {
    const result = readPlaceMatches(
      {
        matches: [
          { ...place, id: 'missing', latitude: null, longitude: null },
          place,
        ],
        hasMore: true,
      },
      'pl',
      'LOCALITY',
    )
    expect(result.matches).toHaveLength(2)
    expect(result.matches[0].coordinates).toBeUndefined()
    expect(result.matches[1].coordinates).toEqual([18.93282, 50.34802])
    expect(result.hasMore).toBe(true)
  })
  it('rejects cross-country, type-mismatched, duplicate and unbounded results', () => {
    for (const matches of [
      [{ ...place, countryCode: 'it' }],
      [{ ...place, type: 'REGION' }],
      [place, place],
      Array.from({ length: 21 }, (_, index) => ({
        ...place,
        id: String(index),
      })),
    ]) {
      expect(() =>
        readPlaceMatches({ matches, hasMore: false }, 'pl', 'LOCALITY'),
      ).toThrow()
    }
  })
  it('does not navigate to a curated city or region belonging to another country', () => {
    expect(
      selectedArea({ country: 'it', region: 'slaskie', city: 'katowice' }).id,
    ).toBe('it')
    expect(
      selectedArea({ country: 'pl', region: 'pomorskie', city: 'katowice' }).id,
    ).toBe('pomorskie')
  })
})
