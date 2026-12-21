import { describe, expect, it } from 'vitest'
import { fetchFeed, observationToStory, safeArticleUrl } from './adapter'

describe('feed adapter', () => {
  it('filters sample stories through the country, region and city hierarchy', async () => {
    const page = await fetchFeed(
      'sample',
      { country: 'pt', region: 'porto-district', city: 'porto', keyword: '' },
      null,
      new AbortController().signal,
    )
    expect(page.stories).toHaveLength(3)
    expect(
      page.stories.every((story) => story.sample && story.city === 'porto'),
    ).toBe(true)
    expect(page.nextCursor).toBeNull()
  })

  it('keeps sample data separate from unsupported live country requests', async () => {
    await expect(
      fetchFeed(
        'gateway',
        { country: 'pt', region: '', city: '', keyword: '' },
        null,
        new AbortController().signal,
      ),
    ).rejects.toThrow('currently serves Poland and Italy')
  })

  it('allows article web links and rejects executable URLs', () => {
    expect(safeArticleUrl('https://example.org/news')).toBe(
      'https://example.org/news',
    )
    expect(safeArticleUrl('javascript:alert(1)')).toBeUndefined()
    expect(safeArticleUrl('data:text/html,test')).toBeUndefined()
    expect(safeArticleUrl('invalid')).toBeUndefined()
  })
  it('uses the supplied event city and does not invent a World topic', () => {
    const story = observationToStory({
      nationId: 'pl',
      observation: {
        id: 'located',
        eventLocation: {
          placeId: '3103402',
          name: 'Bielsko-Biała',
          countryCode: 'pl',
          latitude: 49.8224,
          longitude: 19.0469,
          precision: 'CITY_CENTER',
          evidence: {
            field: 'DESCRIPTION',
            ruleId: 'event-rule',
            text: 'W Bielsku-Białej odbyło się szkolenie.',
          },
        },
      },
    })
    expect(story.eventLocation?.name).toBe('Bielsko-Biała')
    expect(story.coordinates).toEqual([19.0469, 49.8224])
    expect(story.category).toBeUndefined()
  })

  it('keeps country coverage without inventing city coordinates from collection context', () => {
    const story = observationToStory({
      nationId: 'pl',
      observation: {
        id: 'unlocated',
        requestedArea: { scope: 'CITY', nationId: 'pl', cityId: 'katowice' },
        eventLocation: null,
      },
    })
    expect(story.country).toBe('pl')
    expect(story.eventLocation).toBeUndefined()
    expect(story.coordinates).toBeUndefined()
    expect(story.category).toBeUndefined()
  })
  it('uses the supplied provider image and rejects executable image URLs', () => {
    const story = (image: string) =>
      observationToStory({
        nationId: 'pl',
        observation: {
          id: 'preview',
          article: { image },
        },
      })
    expect(story('https://images.example.org/photo.jpg').imageUrl).toBe(
      'https://images.example.org/photo.jpg',
    )
    expect(story('javascript:alert(1)').imageUrl).toBeUndefined()
    expect(story('data:image/svg+xml,test').imageUrl).toBeUndefined()
  })

  it('resolves source image paths against the original article URL', () => {
    expect(
      safeArticleUrl('/images/photo.jpg', 'https://example.org/news/article'),
    ).toBe('https://example.org/images/photo.jpg')
  })
  it('does not turn a missing image source into an article-page request', () => {
    expect(safeArticleUrl('', 'https://example.org/article')).toBeUndefined()
    expect(safeArticleUrl('  ', 'https://example.org/article')).toBeUndefined()
  })
})
