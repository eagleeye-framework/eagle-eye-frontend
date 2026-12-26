import { expect, test } from '@playwright/test'

// UI flows supply their own Gateway fixtures; the global initial request must not
// depend on a server at localhost:9080. Individual tests override this route.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/news/latest?*', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  )
})

test('globe to Porto, coverage, graph, anchored panning and reset', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Data source' })
    .selectOption('sample')
  await expect(
    page.getByRole('heading', { name: 'Global overview' }),
  ).toBeVisible()
  await expect(page.locator('.atlas-map')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 60_000 },
  )
  await expect(
    page.getByRole('button', { name: 'Pause globe rotation' }),
  ).toBeVisible()
  await page.screenshot({ path: 'test-results/global-desktop.png' })
  await page.getByRole('button', { name: 'Pause globe rotation' }).click()
  await expect(
    page.getByRole('button', { name: 'Resume globe rotation' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Resume globe rotation' }).click()

  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Portugal')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await page
    .getByRole('combobox', { name: 'Region', exact: true })
    .fill('Porto District')
  await page
    .getByRole('combobox', { name: 'Region', exact: true })
    .press('Enter')
  await page.getByRole('combobox', { name: 'City', exact: true }).fill('Porto')
  await page.getByRole('combobox', { name: 'City', exact: true }).press('Enter')
  await expect(page.locator('.atlas-map')).toHaveClass(/street-view/)
  await expect(page.locator('.epicenter')).toBeVisible()
  await expect(page.locator('.maplibregl-ctrl-attrib')).toContainText(
    'OpenStreetMap',
  )
  await page.waitForTimeout(3000)
  await page.screenshot({ path: 'test-results/porto-desktop.png' })

  const epicenter = page.locator('.epicenter')
  const before = await epicenter.boundingBox()
  const canvas = page.locator('.maplibregl-canvas')
  const bounds = await canvas.boundingBox()
  if (!bounds || !before) throw new Error('Map or epicenter is missing')
  await page.mouse.move(
    bounds.x + bounds.width * 0.6,
    bounds.y + bounds.height * 0.75,
  )
  await page.mouse.down()
  await page.mouse.move(
    bounds.x + bounds.width * 0.6 + 75,
    bounds.y + bounds.height * 0.75 + 35,
    { steps: 20 },
  )
  await page.mouse.up()
  await page.waitForTimeout(800)
  const after = await epicenter.boundingBox()
  expect(after).not.toBeNull()
  expect(Math.abs(after!.x - before.x)).toBeGreaterThan(35)
  await page.screenshot({ path: 'test-results/porto-panned.png' })

  await page
    .getByRole('button', {
      name: 'Read coverage: A waterfront made for the people who live here',
      exact: true,
    })
    .click()
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toContainText('Porto Dispatch')
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toContainText('Residents and local businesses')
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page.getByRole('tab', { name: 'Story graph' }).click()
  await expect(page.getByRole('region', { name: 'Story graph' })).toBeVisible()
  await page
    .getByRole('region', { name: 'Story graph' })
    .getByRole('button', { name: /Read coverage: What changes/ })
    .click()
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toContainText('City Wire')
  await page.screenshot({ path: 'test-results/story-graph.png' })
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page.getByRole('tab', { name: 'Map view' }).click()
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  await expect(page.locator('.feed-story.selected')).toContainText(
    'Porto opens a new chapter',
  )
  await page.getByRole('button', { name: 'Close latest news' }).click()
  await page.getByRole('button', { name: 'Global view', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Global overview' }),
  ).toBeVisible()
  await expect(
    page.getByRole('combobox', { name: 'City', exact: true }),
  ).toHaveValue('')
  expect(errors).toEqual([])
})

test('mobile layout, reduced motion and empty search', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Data source' })
    .selectOption('sample')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Portugal')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await page
    .getByRole('combobox', { name: 'Region', exact: true })
    .fill('Porto District')
  await page
    .getByRole('combobox', { name: 'Region', exact: true })
    .press('Enter')
  await page.getByRole('combobox', { name: 'City', exact: true }).fill('Porto')
  await page.getByRole('combobox', { name: 'City', exact: true }).press('Enter')
  await expect(page.locator('.atlas-map')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 60_000 },
  )
  await expect(page.locator('.epicenter')).toBeVisible()
  const stage = await page.locator('.atlas-panel').boundingBox()
  const feed = await page.locator('.location-context').boundingBox()
  expect(stage).not.toBeNull()
  expect(feed!.y).toBeGreaterThan(stage!.y + stage!.height - 1)
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  await page.screenshot({
    path: 'test-results/porto-mobile.png',
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  await page
    .getByRole('searchbox', { name: 'Search news' })
    .fill('no-such-sample-signal')
  await page.getByRole('button', { name: 'Submit search' }).click()
  await expect(
    page.getByRole('heading', { name: 'No matching news' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(page.locator('.feed-story')).toHaveCount(3)
  await page.getByRole('button', { name: 'Close latest news' }).click()
  await page.getByRole('button', { name: 'Global view', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Resume globe rotation' }),
  ).toBeDisabled()
})

test('Gateway cursor paging, article links and error recovery', async ({
  page,
}) => {
  const calls: string[] = []
  await page.route('**/api/news?*', async (route) => {
    const url = new URL(route.request().url())
    calls.push(url.search)
    const id = url.searchParams.has('cursor') ? 'report-2' : 'report-1'
    await route.fulfill({
      json: {
        items: [
          {
            nationId: 'pl',
            observation: {
              id,
              rssItem: {
                title: `Katowice report ${id}`,
                description: '<p>A live adapter fixture.</p>',
                link: 'https://example.org/report',
                pubDate: new Date(Date.now() - 60_000).toISOString(),
              },
            },
          },
        ],
        nextCursor: id === 'report-1' ? 'opaque-cursor' : null,
      },
    })
  })
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Data source' })
    .selectOption('gateway')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Poland')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  await expect(page.locator('.feed-story')).toHaveCount(1)
  await expect(page.locator('.story-marker')).toHaveCount(0)
  await page.locator('.feed-story').click()
  await expect(
    page.getByRole('link', { name: 'Read original article' }),
  ).toHaveAttribute('href', 'https://example.org/report')
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page.getByRole('button', { name: 'Load more news' }).click()
  await expect(page.locator('.feed-story')).toHaveCount(2)
  expect(calls.some((query) => query.includes('cursor=opaque-cursor'))).toBe(
    true,
  )
  await page.unroute('**/api/news?*')
  await page.route('**/api/news?*', (route) =>
    route.fulfill({ status: 503, json: { message: 'Country pl unavailable' } }),
  )
  await page.getByRole('button', { name: 'Refresh latest news' }).click()
  await expect(page.getByRole('alert')).toContainText('Country pl unavailable')
  await page.unroute('**/api/news?*')
  await page.route('**/api/news?*', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  )
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(
    page.getByRole('heading', { name: 'No matching news' }),
  ).toBeVisible()
})

test('Poland locality selections send the selected Polish names to Gateway', async ({
  page,
}) => {
  await page.route('**/api/places?*', (route) => {
    const url = new URL(route.request().url())
    const matches =
      url.searchParams.get('keyword') === 'Gdańsk'
        ? [
            {
              id: '3099434',
              name: 'Gdańsk',
              countryCode: 'pl',
              type: 'LOCALITY',
              latitude: 54.352,
              longitude: 18.646,
              context: ['Pomorskie'],
            },
          ]
        : []
    return route.fulfill({ json: { matches, hasMore: false } })
  })
  await page.route('**/api/news?*', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  )
  const expectPolishSearch = (keyword: string) =>
    page.waitForRequest((request) => {
      const url = new URL(request.url())
      return (
        url.pathname === '/api/news' &&
        url.searchParams.get('nationId') === 'pl' &&
        url.searchParams.get('keyword') === keyword
      )
    })
  await page.goto('/')
  const country = page.getByRole('combobox', { name: 'Country', exact: true })
  const region = page.getByRole('combobox', { name: 'Region', exact: true })
  const city = page.getByRole('combobox', { name: 'City', exact: true })
  await country.fill('Polska')
  await country.press('Enter')
  const zielonaRequest = expectPolishSearch('Zielona Góra')
  await city.fill('zielona gora')
  await city.press('Enter')
  await zielonaRequest
  await expect(city).toHaveValue('Zielona Góra')
  const customRequest = expectPolishSearch('Sulejówek')
  await city.fill('Sulejówek')
  await city.press('Enter')
  await customRequest
  await expect(city).toHaveValue('Sulejówek')
  const regionRequest = expectPolishSearch('Pomorskie')
  await region.fill('pomorskie')
  await region.press('Enter')
  await regionRequest
  const cityRequest = expectPolishSearch('Gdańsk')
  await city.fill('gdansk')
  await city.press('Enter')
  await cityRequest
  await expect(page.locator('.map-heading h2')).toBeVisible()
  await region.fill('malopolskie')
  await region.press('Enter')
  await expect(city).toHaveValue('')
  await city.fill('krak')
  await expect(
    page.getByRole('option', { name: 'Kraków', exact: true }),
  ).toBeVisible()
})

test('daily publications exclude recollected old news and expire after paging', async ({
  page,
}) => {
  // Publication timing is independent of map animation; avoid competing RAF work
  // while Playwright controls the page clock and checks modal actionability.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const now = new Date('2026-12-20T12:00:00Z')
  // Longer than this scenario's 90-second deadline, so normal CI interaction
  // time cannot expire the fixture before the explicit clock advance.
  const expiryMargin = 5 * 60_000
  const expiringPublication = new Date(
    now.getTime() - 24 * 60 * 60_000 + expiryMargin,
  ).toUTCString()
  await page.clock.install({ time: now })
  await page.route('**/api/news?*', (route) => {
    const continuation = new URL(route.request().url()).searchParams.has(
      'cursor',
    )
    const dates = continuation
      ? [['recent', '2026-12-20T11:00:00Z']]
      : [
          ['expiring', expiringPublication],
          ['recollected-old', 'Thu, 10 Dec 2026 08:10:00 +0100'],
          ['undated', undefined],
          ['invalid', 'bad date'],
          ['future', '2026-12-21T11:00:00Z'],
        ]
    return route.fulfill({
      json: {
        items: dates.map(([id, pubDate]) => ({
          nationId: 'pl',
          observation: {
            id,
            collectedAt: now.toISOString(),
            rssItem: { title: id, pubDate, link: 'https://example.org/news' },
          },
        })),
        nextCursor: continuation ? null : 'daily-next',
      },
    })
  })
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Poland')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  await expect(page.locator('.feed-story')).toHaveCount(1)
  await expect(page.locator('.feed-story')).toContainText('expiring')
  await page.locator('.feed-story').click()
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page.getByRole('button', { name: 'Load more news' }).click()
  await expect(page.locator('.feed-story')).toHaveCount(2)
  await expect(
    page.locator('.feed-story').filter({ hasText: 'expiring' }),
  ).toHaveCount(1)
  await expect(
    page.locator('.feed-story').filter({ hasText: 'recent' }),
  ).toHaveCount(1)
  await page.locator('.feed-story').filter({ hasText: 'expiring' }).click()
  await page.clock.fastForward(expiryMargin + 60_000)
  await expect(page.locator('.feed-story')).toHaveCount(1)
  await expect(page.locator('.feed-story')).toContainText('recent')
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toHaveCount(0)
})

test('live approximate city markers preserve selection, pan and reset', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/news?*', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            nationId: 'pl',
            observation: {
              id: 'bielsko-live',
              requestedArea: { scope: 'NATION', nationId: 'pl' },
              rssItem: {
                title: 'Szkolenie w Bielsku-Białej',
                description: 'W Bielsku-Białej odbyło się szkolenie.',
                pubDate: new Date(Date.now() - 60_000).toISOString(),
                link: 'https://example.org/bielsko',
              },
              eventLocation: {
                placeId: '3103402',
                name: 'Bielsko-Biała',
                countryCode: 'pl',
                latitude: 49.8224,
                longitude: 19.0469,
                precision: 'CITY_CENTER',
                evidence: {
                  field: 'DESCRIPTION',
                  ruleId: 'scheduled-event-before-place',
                  text: 'W Bielsku-Białej odbyło się szkolenie.',
                },
              },
            },
          },
          {
            nationId: 'pl',
            observation: {
              id: 'unresolved-live',
              requestedArea: {
                scope: 'CITY',
                nationId: 'pl',
                cityId: 'katowice',
              },
              rssItem: {
                title: 'Report without a supported event city',
                pubDate: new Date(Date.now() - 60_000).toISOString(),
              },
              eventLocation: null,
            },
          },
        ],
        nextCursor: null,
      },
    }),
  )
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Poland')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  const locatedCard = page
    .locator('.feed-story')
    .filter({ hasText: 'Szkolenie w Bielsku-Białej' })
  await expect(locatedCard.locator('.category-location')).toContainText(
    'Bielsko-Biała',
  )
  await expect(locatedCard).toContainText('Poland')
  await expect(
    page
      .locator('.feed-story')
      .filter({ hasText: 'Report without a supported event city' }),
  ).toContainText('Poland coverage')
  await expect(page.locator('.feed-list')).not.toContainText(
    'Location unresolved',
  )
  await expect(
    page.locator('.feed-list .category').filter({ hasText: /^World$/ }),
  ).toHaveCount(0)
  await expect(page.locator('.feed-story')).toHaveCount(2)
  await expect(page.locator('.atlas-map')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 60_000 },
  )
  await expect(page.locator('.story-marker')).toHaveCount(1)
  await page
    .locator('.feed-story')
    .filter({ hasText: 'Szkolenie w Bielsku-Białej' })
    .click()
  await expect(page.locator('.atlas-map')).toHaveClass(/street-view/)
  await expect(page.locator('.epicenter')).toHaveAttribute(
    'data-story-id',
    'bielsko-live',
  )
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toContainText('Approximate city location')
  await page.getByText('Why this location?', { exact: true }).click()
  await expect(page.locator('.location-note blockquote')).toContainText(
    'W Bielsku-Białej',
  )
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page.getByRole('button', { name: 'Close latest news' }).click()
  const marker = page.locator('.epicenter')
  const before = await marker.boundingBox()
  const bounds = await page.locator('.maplibregl-canvas').boundingBox()
  if (!before || !bounds) throw new Error('Expected live marker and map')
  await page.mouse.move(
    bounds.x + bounds.width * 0.6,
    bounds.y + bounds.height * 0.75,
  )
  await page.mouse.down()
  await page.mouse.move(
    bounds.x + bounds.width * 0.6 + 75,
    bounds.y + bounds.height * 0.75 + 35,
    { steps: 20 },
  )
  await page.mouse.up()
  // Capture the same non-null observation that passes the check. A second
  // boundingBox call can see a detached/recreated marker. Wait for pan inertia
  // to settle too, so subsequent camera movement is not mistaken for refresh.
  let panned = before
  let previousPan: typeof before | null = null
  await expect
    .poll(async () => {
      const box = await marker.boundingBox()
      if (!box) {
        previousPan = null
        return false
      }
      const moved = Math.abs(box.x - before.x) > 35
      const settled =
        previousPan !== null &&
        Math.abs(box.x - previousPan.x) < 1 &&
        Math.abs(box.y - previousPan.y) < 1
      previousPan = box
      if (moved && settled) panned = box
      return moved && settled
    })
    .toBe(true)
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  await page.getByRole('button', { name: 'Refresh latest news' }).click()
  await expect(page.locator('.feed-story')).toHaveCount(2)
  await page.getByRole('button', { name: 'Close latest news' }).click()
  await expect(page.locator('.epicenter')).toHaveCount(1)
  await expect
    .poll(async () => {
      const box = await marker.boundingBox()
      return box
        ? Math.hypot(box.x - panned.x, box.y - panned.y)
        : Number.POSITIVE_INFINITY
    })
    .toBeLessThan(5)
  await page.getByRole('tab', { name: 'Story graph' }).click()
  await expect(page.getByRole('region', { name: 'Story graph' })).toContainText(
    'Szkolenie w Bielsku-Białej',
  )
  await page.getByRole('tab', { name: 'Map view' }).click()
  await page.screenshot({ path: 'test-results/live-city-desktop.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  const atlas = await page.locator('.atlas-panel').boundingBox()
  const feed = await page.locator('.location-context').boundingBox()
  expect(feed!.y).toBeGreaterThan(atlas!.y + atlas!.height - 1)
  await page.screenshot({
    path: 'test-results/live-city-mobile.png',
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Global view', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Global overview' }),
  ).toBeVisible()
  await expect(page.locator('.epicenter')).toHaveCount(0)
})

test('global overview shows ten latest stories across countries and restores them on reset', async ({
  page,
}) => {
  const latestCalls: URL[] = []
  await page.route('**/api/news/latest?*', (route) => {
    latestCalls.push(new URL(route.request().url()))
    return route.fulfill({
      json: {
        items: Array.from({ length: 10 }, (_, index) => ({
          nationId: index % 2 ? 'pl' : 'it',
          observation: {
            id: `latest-${index}`,
            rssItem: {
              title: `Latest country story ${index + 1}`,
              pubDate: new Date(Date.now() - index * 60_000).toISOString(),
            },
          },
        })),
        nextCursor: 'another-page',
      },
    })
  })
  await page.route('**/api/news?*', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            nationId: 'pl',
            observation: {
              id: 'local-report',
              rssItem: {
                title: 'Country news',
                pubDate: new Date().toISOString(),
              },
            },
          },
        ],
        nextCursor: null,
      },
    }),
  )
  await page.goto('/')
  const overview = page.getByRole('complementary', {
    name: 'Top news',
    exact: true,
  })
  await expect(overview.locator('.feed-story')).toHaveCount(10)
  await expect(overview).toContainText('Newest first')
  await expect(overview).not.toContainText('In development')
  await expect(
    overview.getByRole('button', { name: 'Load more news' }),
  ).toHaveCount(0)
  expect(latestCalls[0].searchParams.get('size')).toBe('10')
  expect(latestCalls[0].searchParams.has('nationId')).toBe(false)
  await overview.locator('.feed-story').first().click()
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toContainText('Latest country story 1')
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await expect(page.locator('.atlas-stage .coverage-content')).toHaveCount(0)
  await expect(page.locator('.selected-story')).toHaveCount(0)
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Poland')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  await expect(
    page.getByRole('complementary', { name: 'Latest news', exact: true }),
  ).toBeVisible()
  await expect(page.locator('.feed-story')).toHaveCount(1)
  await page.getByRole('button', { name: 'Close latest news' }).click()
  await page.getByRole('button', { name: 'Global view', exact: true }).click()
  await expect(overview.locator('.feed-story')).toHaveCount(10)
  expect(latestCalls.length).toBeGreaterThanOrEqual(2)
})

test('registry lookup positions local and unlisted names without inventing event markers', async ({
  page,
}) => {
  await page.route('**/api/news?*', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  )
  await page.route('**/api/places?*', (route) => {
    const url = new URL(route.request().url())
    const name = url.searchParams.get('keyword')
    const rome = {
      id: '3169070',
      name: 'Rome',
      countryCode: 'it',
      type: 'LOCALITY',
      latitude: 41.89193,
      longitude: 12.51133,
      context: ['Lazio'],
    }
    const bytom = {
      id: '3101950',
      name: 'Bytom',
      countryCode: 'pl',
      type: 'LOCALITY',
      latitude: 50.34802,
      longitude: 18.93282,
      context: ['Śląskie'],
    }
    const matches =
      name === 'Roma' || name === 'Rome'
        ? [rome]
        : name === 'Bytom' || name === 'Bytomiu'
          ? [bytom]
          : []
    return route.fulfill({ json: { matches, hasMore: false } })
  })
  await page.goto('/')
  for (const [country, city, canonical] of [
    ['Italy', 'Roma', 'Rome'],
    ['Italy', 'Rome', 'Rome'],
    ['Poland', 'Bytom', 'Bytom'],
    ['Poland', 'Bytomiu', 'Bytom'],
  ]) {
    await page
      .getByRole('combobox', { name: 'Country', exact: true })
      .fill(country)
    await page
      .getByRole('combobox', { name: 'Country', exact: true })
      .press('Enter')
    await page.getByRole('combobox', { name: 'City', exact: true }).fill(city)
    await page
      .getByRole('combobox', { name: 'City', exact: true })
      .press('Enter')
    await expect(page.locator('.map-heading h2')).toHaveText(canonical)
    await expect(page.locator('.atlas-map')).toHaveClass(/street-view/)
    await expect(page.locator('.story-marker')).toHaveCount(0)
  }
})

test('History opens an archive window with paging, filters, coverage and focus return', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const now = new Date('2026-12-20T12:00:00Z')
  // Freeze publication dates without replacing timers or animation frames used
  // by native dialogs and Playwright's click-stability checks.
  await page.clock.setFixedTime(now)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const calls: URL[] = []
  const item = (id: string, publishedAt: string) => ({
    nationId: 'pl',
    publishedAt,
    observation: {
      id,
      rssItem: {
        title: id,
        description: 'Archived report',
        pubDate: 'nonstandard upstream date',
      },
    },
  })
  await page.route('**/api/news/latest?*', (route) =>
    route.fulfill({
      json: {
        items: [item('Current headline', '2026-12-20T11:00:00Z')],
        nextCursor: null,
      },
    }),
  )
  await page.route('**/api/news?*', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  )
  await page.route('**/api/news/history?*', (route) => {
    const url = new URL(route.request().url())
    calls.push(url)
    const continuation = url.searchParams.has('cursor')
    return route.fulfill({
      json: {
        items: [
          item(
            continuation ? 'Older archive headline' : 'Archive headline',
            continuation ? '2026-10-01T10:00:00Z' : '2026-12-18T10:00:00Z',
          ),
        ],
        nextCursor: continuation ? null : 'history-next',
      },
    })
  })
  await page.goto('/')
  await expect(page.locator('.feed-story')).toContainText('Current headline')
  expect(calls).toHaveLength(0)
  await expect(
    page.getByRole('button', { name: 'History', exact: true }),
  ).toHaveCount(0)
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Poland')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  const trigger = page.getByRole('button', { name: 'History', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'History', exact: true })
  const history = dialog.getByRole('complementary', {
    name: 'History',
    exact: true,
  })
  await expect(history.locator('.feed-story')).toContainText('Archive headline')
  await expect(dialog).toContainText('Reports published more than 24 hours ago')
  expect(calls[0].searchParams.get('size')).toBe('20')
  expect(calls[0].searchParams.get('nationId')).toBe('pl')
  await history.locator('.feed-story').click()
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toContainText('Archive headline')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await expect(history.locator('.feed-story')).toBeFocused()
  await history.getByRole('button', { name: 'Load more news' }).click()
  await expect(history.locator('.feed-story')).toHaveCount(2)
  expect(calls.at(-1)?.searchParams.get('cursor')).toBe('history-next')
  await history.getByRole('searchbox', { name: 'Search news' }).fill('Archive')
  await history.getByRole('button', { name: 'Submit search' }).click()
  await expect(history.locator('.feed-story')).toHaveCount(1)
  expect(calls.at(-1)?.searchParams.get('keyword')).toBe('Archive')
  expect(calls.at(-1)?.searchParams.has('cursor')).toBe(false)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(
    page.getByRole('button', { name: 'Latest news', exact: true }),
  ).toBeVisible()
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Poland')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await trigger.click()
  await expect.poll(() => calls.at(-1)?.searchParams.get('nationId')).toBe('pl')
  // A recorded request is not yet a rendered response. Wait until the reopened
  // window has finished switching from the loading state to archive content.
  await expect(history.locator('.feed-story')).toHaveCount(1)
  await expect(history.locator('.feed-story')).toContainText('Archive headline')
  await expect(history.locator('.feed-list')).toHaveAttribute(
    'aria-busy',
    'false',
  )
  await dialog.getByRole('button', { name: 'Close history' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await page
    .getByRole('button', { name: 'Ongoing events', exact: true })
    .click()
  const ongoing = page.getByRole('dialog', {
    name: 'Ongoing events',
    exact: true,
  })
  await expect(ongoing).toContainText('In development')
  await ongoing.getByRole('button', { name: 'Close ongoing events' }).click()
})

test('global latest news renders a geographic card and a selectable city marker', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/news/latest?*', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            nationId: 'pl',
            publishedAt: new Date(Date.now() - 60000).toISOString(),
            observation: {
              id: 'global-located',
              rssItem: {
                title: 'Training in Bielsko-Biała',
                description: 'Local training coverage.',
                link: 'https://example.org/training',
              },
              eventLocation: {
                placeId: '3103402',
                name: 'Bielsko-Biała',
                countryCode: 'pl',
                latitude: 49.8224,
                longitude: 19.0469,
                precision: 'CITY_CENTER',
                evidence: {
                  field: 'DESCRIPTION',
                  ruleId: 'scheduled-event-before-place',
                  text: 'W Bielsku-Białej odbyło się szkolenie.',
                },
              },
            },
          },
        ],
        nextCursor: null,
      },
    }),
  )
  await page.goto('/')
  const overview = page.getByRole('complementary', {
    name: 'Top news',
    exact: true,
  })
  await expect(overview.locator('.category-location')).toContainText(
    'Bielsko-Biała',
  )
  await expect(overview.locator('.category')).not.toHaveText('World')
  await expect(page.locator('.atlas-map')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 60000 },
  )
  const marker = page.locator('.story-marker[data-story-id="global-located"]')
  await expect(marker).toBeVisible()
  await marker.click()
  await expect(page.locator('.epicenter')).toHaveAttribute(
    'data-story-id',
    'global-located',
  )
  await expect(page.locator('.atlas-map')).toHaveClass(/street-view/)
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toContainText('Approximate city location')
  const article = page.getByRole('dialog', {
    name: 'Training in Bielsko-Biała',
    exact: true,
  })
  await expect(article).toBeVisible()
  await expect(page.locator('.atlas-stage .coverage-content')).toHaveCount(0)
  const viewport = page.viewportSize()!
  const position = await article.boundingBox()
  expect(position).not.toBeNull()
  expect(
    Math.abs(position!.x + position!.width / 2 - viewport.width / 2),
  ).toBeLessThan(3)
  expect(
    Math.abs(position!.y + position!.height / 2 - viewport.height / 2),
  ).toBeLessThan(3)
  await page.screenshot({ path: 'test-results/article-window-desktop.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(article).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  await page.screenshot({ path: 'test-results/article-window-mobile.png' })
  await page.setViewportSize(viewport)
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page.getByRole('tab', { name: 'Story graph' }).click()
  await expect(page.getByRole('region', { name: 'Story graph' })).toContainText(
    'Training in Bielsko-Biała',
  )
})

test('feed previews use supplied images and remove broken images without crawling articles', async ({
  page,
}) => {
  const publishedAt = new Date(Date.now() - 60000).toISOString()
  let articleRequests = 0
  await page.route('https://news.example.test/posts/story', (route) => {
    articleRequests++
    return route.fulfill({ body: 'Article page should not be fetched' })
  })
  await page.route('**/photo.svg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"><rect width="100" height="80" fill="#365eca"/></svg>',
    }),
  )
  await page.route('https://images.example.test/broken.jpg', (route) =>
    route.fulfill({ status: 404, body: '' }),
  )
  await page.route('**/api/news/latest?*', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            nationId: 'it',
            publishedAt,
            observation: {
              id: 'provider-photo',
              article: {
                title: 'Provider image',
                url: 'https://news.example.test/posts/story',
                image: 'https://images.example.test/photo.svg',
              },
            },
          },
          {
            nationId: 'pl',
            publishedAt,
            observation: {
              id: 'rss-photo',
              rssItem: {
                title: 'RSS image',
                link: 'https://news.example.test/posts/story',
                description:
                  '<p>Story summary.</p><img src="/pixel.gif" width="1" height="1"><img src="/photo.svg">',
              },
            },
          },
          {
            nationId: 'pl',
            publishedAt,
            observation: {
              id: 'broken-photo',
              article: {
                title: 'Unavailable image',
                image: 'https://images.example.test/broken.jpg',
              },
            },
          },
          {
            nationId: 'it',
            publishedAt,
            observation: { id: 'no-photo', rssItem: { title: 'Text only' } },
          },
        ],
        nextCursor: null,
      },
    }),
  )
  await page.goto('/')
  await expect(page.locator('.feed-story')).toHaveCount(4)
  const provider = page
    .locator('.feed-story')
    .filter({ hasText: 'Provider image' })
  await expect(provider.locator('img')).toHaveAttribute(
    'src',
    'https://images.example.test/photo.svg',
  )
  await expect(provider.locator('img')).toHaveAttribute('loading', 'lazy')
  await expect(provider.locator('img')).toHaveAttribute(
    'referrerpolicy',
    'no-referrer',
  )
  const rss = page.locator('.feed-story').filter({ hasText: 'RSS image' })
  await rss.scrollIntoViewIfNeeded()
  await expect(rss.locator('img')).toHaveAttribute(
    'src',
    'https://news.example.test/photo.svg',
  )
  const broken = page
    .locator('.feed-story')
    .filter({ hasText: 'Unavailable image' })
  await broken.scrollIntoViewIfNeeded()
  await expect(broken.locator('img')).toHaveCount(0)
  await expect(
    page.locator('.feed-story').filter({ hasText: 'Text only' }).locator('img'),
  ).toHaveCount(0)
  expect(articleRequests).toBe(0)
})

test('About resolves the selected country and displays the verified overview with attribution', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let imageUrl = 'https://place-images.example.test/place.svg'
  await page.route(imageUrl, (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"><rect width="960" height="540" fill="#dbe8f2"/><path d="M0 400L250 180L500 400L720 240L960 400V540H0Z" fill="#a6c2b5"/></svg>',
    }),
  )
  await page.route('**/api/news**', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  )
  await page.route('**/api/places?*', (route) =>
    route.fulfill({
      json: {
        matches: [
          {
            id: '3175395',
            name: 'Italy',
            countryCode: 'it',
            type: 'COUNTRY',
            context: [],
          },
        ],
        hasMore: false,
      },
    }),
  )
  await page.route('**/api/places/3175395/about?*', (route) =>
    route.fulfill({
      json: {
        placeId: '3175395',
        name: 'Italy',
        countryCode: 'it',
        language: 'it',
        image: {
          url: imageUrl,
          fileName: 'Example.svg',
          altText: 'Illustrative place image',
          width: 960,
          height: 540,
          sourceUrl: 'https://example.org/file',
          artist: 'Example creator',
          credit: 'Interface preview fixture',
          attributionText: null,
          licenseName: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
        },
        sections: [
          {
            type: 'INTRODUCTION',
            title: 'Overview',
            text: 'Verified introductory text.',
            sourceIds: ['wiki:1'],
          },
        ],
        sources: [
          {
            id: 'wiki:1',
            title: 'Italia',
            provider: 'Wikipedia',
            url: 'https://it.wikipedia.org/wiki/Italia',
            attributionText: 'Wikipedia contributors',
            licenseName: 'CC BY-SA',
            licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
          },
        ],
      },
    }),
  )
  await page.goto('/')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Italy')
  await page.getByRole('option', { name: 'Italy', exact: true }).click()
  const trigger = page.getByRole('button', {
    name: 'About this place',
    exact: true,
  })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Italy', exact: true })
  await expect(dialog).toContainText('Verified introductory text.')
  await expect(
    dialog.getByRole('link', { name: 'Italia · Wikipedia' }),
  ).toHaveAttribute('href', 'https://it.wikipedia.org/wiki/Italia')
  await expect(dialog).toContainText('Wikipedia contributors')
  const image = dialog.getByRole('img', { name: 'Illustrative place image' })
  await expect(image).toBeVisible()
  await expect
    .poll(() =>
      image.evaluate((node) => (node as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0)
  await expect(
    dialog.getByRole('link', { name: 'Image source', exact: true }),
  ).toHaveAttribute('href', 'https://example.org/file')
  await expect(
    dialog.getByRole('link', { name: 'CC BY 4.0', exact: true }),
  ).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/')
  await page.screenshot({ path: 'test-results/place-image-desktop.png' })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(image).toBeVisible()
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  await page.screenshot({ path: 'test-results/place-image-mobile.png' })
  await dialog.getByRole('button', { name: 'Close place information' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await page.unroute(imageUrl)
  imageUrl = 'https://place-images.example.test/missing.svg'
  await page.route(imageUrl, (route) =>
    route.fulfill({ status: 404, body: '' }),
  )
  await trigger.click()
  await expect(dialog).toContainText('Verified introductory text.')
  await expect(dialog.locator('.place-image')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})
