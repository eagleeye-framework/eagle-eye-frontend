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
  it('accepts optional image fields and keeps older text-only responses valid', () => {
    const image = {
      url: 'https://example.org/place.jpg',
      fileName: 'Place.jpg',
      altText: 'A place',
      width: 960,
      height: 640,
      sourceUrl: 'https://example.org/file',
      artist: 'Example creator',
      credit: 'Example credit',
      attributionText: 'Example attribution',
      licenseName: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    }
    expect(
      readPlaceInformation({ ...overview, image }, '3177438', 'it').image,
    ).toEqual(image)
    expect(
      readPlaceInformation({ ...overview, image: null }, '3177438', 'it').image,
    ).toBeNull()
    expect(
      readPlaceInformation(overview, '3177438', 'it').image,
    ).toBeUndefined()
  })
  it('rejects malformed image shapes and dimensions', () => {
    for (const image of [
      [],
      { url: null },
      { url: ' ' },
      { url: 'https://example.org/place.jpg', width: -1 },
      { url: 'https://example.org/place.jpg', height: Infinity },
      { url: 'https://example.org/place.jpg', credit: {} },
    ]) {
      expect(() =>
        readPlaceInformation({ ...overview, image }, '3177438', 'it'),
      ).toThrow('Invalid place information response.')
    }
  })
})
