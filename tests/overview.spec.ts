import { test, expect } from '@playwright/test'
import { estimatedHoursSaved, estimatedMinutesSaved } from '../lib/reporting/overview'
import { diagramsMetrics } from '../lib/data'

const number = new Intl.NumberFormat('en-SG')

test('Adoption headline, collapsed history and dedicated changelog remain usable on desktop and mobile', async ({ page }) => {
  await page.goto('/')
  const adoption = page.getByRole('article', { name: 'Educators applying String products or concepts in teaching' })
  const value = adoption.getByText('1,800+', { exact: true })
  await expect(value).toBeVisible()
  await expect(adoption.getByText('North Star · Teaching & learning')).toHaveCount(0)
  const amountBounds = (await value.boundingBox())!
  const headingBounds = (await adoption.getByRole('heading').boundingBox())!
  expect(headingBounds.y).toBeGreaterThan(amountBounds.y + amountBounds.height)
  await expect(page.locator('.credit')).toHaveText(['By Jiaen','Inspired by Sengkwang','By Tiannuo, Evan and Matthew'])
  await expect(page.getByText('String impact', { exact: true })).toHaveCount(0)
  await expect(page.locator('.legacy-products')).not.toHaveAttribute('open', '')
  await page.locator('.legacy-products > summary').click()
  await expect(page.locator('.legacy-products')).toContainText('Remarks Co-Pilot')
  await expect(page.locator('.legacy-products')).toContainText('1,000+')
  await page.locator('.legacy-products > summary').press('Enter')
  await expect(page.locator('.legacy-products')).not.toHaveAttribute('open', '')
  await expect(page.locator('footer')).toHaveCount(1)
  await expect(page.locator('footer').getByRole('link', { name:'Sign up' })).toHaveAttribute('href','https://id.string.sg/')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('link', { name:'Changelog', exact:true }).click()
  await expect(page).toHaveURL(/\/changelog$/)
  await expect(page.locator('.change-entry')).toHaveCount(13)
  await expect(page.locator('.change-entry').last()).toContainText('remain pending')
  await expect(page.locator('footer')).toHaveCount(1)
  await page.getByRole('link', { name:'← Back to reports', exact:true }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('headline sizes match and the measurement dialog works with keyboard and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const headlines = page.locator('.headline-value')
  await expect(headlines).toHaveText(['1,800+', number.format(estimatedHoursSaved), '3,863+'])
  const sizes = await headlines.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).fontSize))
  expect(new Set(sizes).size).toBe(1)

  const trigger = page.getByRole('button', { name: 'How we measure this' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'How we measure this' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('with and without a String tool')
  await expect(dialog).toContainText('61,252 remarks generated × 2 minutes')
  await expect(dialog).toContainText(`${number.format(diagramsMetrics.pngExports!)} PNG exports × 4 minutes`)
  await expect(dialog).toContainText(`${number.format(estimatedHoursSaved)} educator hours from ${number.format(estimatedMinutesSaved)} minutes`)
  await expect(dialog).toContainText('with surveys as a proxy where telemetry is unavailable')
  const close = dialog.getByRole('button', { name: 'Close' })
  await expect(close).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('year-in-review layout and Medium links follow the metrics on desktop and mobile', async ({ page }) => {
  await page.goto('/')
  const panel = page.getByRole('region', { name: 'Year in review', exact: true })
  const latest = panel.getByRole('link', { name: 'Read the 2025 year in review' })
  const previous = panel.getByRole('link', { name: 'Read the 2024 year in review' })

  await expect(page.getByText('All time', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Jump to year in review' })).toHaveCount(0)
  const partnerships = (await page.getByRole('region', { name: 'Partnerships', exact: true }).boundingBox())!
  const reach = (await page.getByRole('complementary', { name: 'Cumulative reach' }).boundingBox())!
  const review = (await panel.boundingBox())!
  if (page.viewportSize()!.width > 800) {
    const savings = (await page.getByRole('article', { name: 'Estimated educator hours saved across products' }).boundingBox())!
    expect(review.y).toBe(partnerships.y)
    expect(review.x).toBe(savings.x)
    expect(review.width).toBe(savings.width)
  } else {
    expect(review.y).toBeGreaterThan(reach.y + reach.height)
    expect(reach.y).toBeGreaterThan(partnerships.y + partnerships.height)
  }

  await page.getByRole('complementary', { name: 'Cumulative reach' }).locator('summary').filter({ hasText: 'Partnerships' }).focus()
  await page.keyboard.press('Tab')
  await expect(latest).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(previous).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(latest).toBeFocused()

  await expect(latest).toHaveAttribute('href', 'https://medium.com/string/it-happened-on-string-2025-09836fdef4b3')
  await expect(previous).toHaveAttribute('href', 'https://medium.com/string/it-happened-on-string-e7f0a5df81f3')
  for (const link of [latest, previous]) {
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAccessibleDescription('Both articles open on Medium in a new tab.')
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44)
  }
})
