import { describe, expect, it } from 'vitest'
import { readEventLocation } from './eventLocation'

const location = {
  placeId: '3103402',
  name: 'Bielsko-Biała',
  countryCode: 'pl',
  latitude: 49.8224,
  longitude: 19.0469,
  precision: 'CITY_CENTER',
  evidence: {
    field: 'DESCRIPTION',
    ruleId: 'incident-happened-in-place',
    text: 'W Bielsku-Białej doszło do wypadku.',
  },
}

describe('live event location contract', () => {
  it('uses longitude, latitude order and retains the evidence', () => {
    const result = readEventLocation(location)
    expect(result?.coordinates).toEqual([19.0469, 49.8224])
    expect(result?.evidence).toEqual(location.evidence)
  })

  it('keeps missing and unsupported locations unresolved', () => {
    for (const value of [
      null,
      undefined,
      {},
      { ...location, precision: 'EXACT' },
      { ...location, evidence: undefined },
      { ...location, evidence: { field: 'PUBLISHER' } },
      { ...location, evidence: { field: { toString: 'DESCRIPTION' } } },
      { ...location, placeId: '' },
    ])
      expect(readEventLocation(value)).toBeUndefined()
  })

  it('rejects invalid coordinates instead of substituting an area center', () => {
    for (const value of [
      { ...location, latitude: 91 },
      { ...location, longitude: 181 },
      { ...location, latitude: NaN },
      { ...location, longitude: Infinity },
      { ...location, latitude: '49.8224' },
    ])
      expect(readEventLocation(value)).toBeUndefined()
  })
})
