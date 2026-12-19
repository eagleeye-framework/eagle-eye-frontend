import { describe, expect, it } from 'vitest'
import { fetchFeed, safeArticleUrl } from './adapter'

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
})
