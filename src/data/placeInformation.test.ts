import { describe, expect, it } from 'vitest'
import { externalUrl, readPlaceInformation } from './placeInformation'

const overview = {
  placeId: '3177438',
  name: 'Eboli',
  countryCode: 'it',
  language: 'it',
  sections: [
    {
      type: 'INTRODUCTION',
      title: 'Overview',
      text: 'An overview.',
      sourceIds: ['wiki:12'],
    },
  ],
  sources: [
    {
      id: 'wiki:12',
      title: 'Eboli',
      provider: 'Wikipedia',
      url: 'https://it.wikipedia.org/wiki/Eboli',
      attributionText: 'Wikipedia contributors',
      licenseName: 'CC BY-SA',
      licenseUrl: 'https://example.org/license',
    },
  ],
}

describe('place information', () => {
  it('accepts a source-attributed overview for the selected place only', () => {
    expect(readPlaceInformation(overview, '3177438', 'it')).toEqual(overview)
    expect(() => readPlaceInformation(overview, '999', 'it')).toThrow()
    expect(() => readPlaceInformation(overview, '3177438', 'pl')).toThrow()
    expect(() =>
      readPlaceInformation({ ...overview, sources: [] }, '3177438', 'it'),
    ).toThrow()
    expect(() =>
      readPlaceInformation({ ...overview, sections: [null] }, '3177438', 'it'),
    ).toThrow()
  })
  it('links only to absolute HTTP and HTTPS sources', () => {
    expect(externalUrl(overview.sources[0].url)).toBe(overview.sources[0].url)
    for (const value of [
      'javascript:alert(1)',
      'data:text/html,test',
      '/relative',
      null,
    ])
      expect(externalUrl(value)).toBeUndefined()
  })
})
