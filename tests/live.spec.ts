import { expect, test } from '@playwright/test'

test('real Gateway search, coverage and continuation cursor', async ({
  page,
}) => {
  test.skip(
    process.env.EAGLE_EYE_LIVE_GATEWAY !== '1',
    'Requires an accessible Eagle Eye Gateway',
  )
  await page.goto('/')
  await expect(page.getByRole('combobox', { name: 'Data source' })).toHaveValue(
    'gateway',
  )
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .fill('Poland')
  await page
    .getByRole('combobox', { name: 'Country', exact: true })
    .press('Enter')
  await page.getByRole('button', { name: 'Latest news', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Search news' }).fill('Katowice')
  const response = page.waitForResponse((response) => {
    const url = new URL(response.url())
    return (
      url.pathname === '/api/news' &&
      url.searchParams.get('keyword') === 'Katowice'
    )
  })
  await page.getByRole('button', { name: 'Submit search' }).click()
  expect((await response).status()).toBe(200)
  await expect(page.locator('.feed-story').first()).toBeVisible()
  await expect(page.locator('.story-marker')).toHaveCount(0)
  const count = await page.locator('.feed-story').count()
  await page.locator('.feed-story').first().click()
  await expect(
    page.getByRole('region', { name: 'Coverage details' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Read original article' }),
  ).toHaveAttribute('href', /^https?:\/\//)
  await page.screenshot({ path: 'test-results/gateway-live.png' })
  await page.getByRole('button', { name: 'Close coverage details' }).click()
  await page.getByRole('button', { name: 'Load more news' }).click()
  await expect
    .poll(() => page.locator('.feed-story').count())
    .toBeGreaterThan(count)
})
