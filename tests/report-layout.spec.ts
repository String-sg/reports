import { expect, test, type Page } from '@playwright/test'

function contentEdges(page: Page, selector: string) {
  return page.locator(selector).evaluate(element => {
    const bounds = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return [
      bounds.left + parseFloat(style.paddingLeft),
      bounds.right - parseFloat(style.paddingRight),
    ]
  })
}

test('detail reports and changelog align with the overview', async ({ page }) => {
  await page.goto('/')
  const overviewEdges = await contentEdges(page, 'main')
  const overviewBackground = await page.locator('main').evaluate(element => getComputedStyle(element.parentElement!).backgroundColor)

  for (const path of ['/events', '/diagrams', '/changelog']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await contentEdges(page, 'main'), path).toEqual(overviewEdges)
    expect(await contentEdges(page, '.sui-header-inner'), path).toEqual(overviewEdges)
    await expect(page.locator('main').locator('..')).toHaveCSS('background-color', overviewBackground)
    await expect(page.locator('footer')).toHaveCount(1)
  }
})

test('Reports navigation is a keyboard-operable disclosure on mobile', async ({ page }) => {
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  if (page.viewportSize()!.width > 560) {
    await expect(menu).toBeHidden()
    await expect(nav.getByRole('link', { name: 'Community' })).toBeVisible()
    return
  }

  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(nav).toBeHidden()
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await expect(nav.getByRole('link')).toHaveText(['Community', 'Skills', 'Join String'])
  await page.keyboard.press('Tab')
  await expect(nav.getByRole('link', { name: 'Community' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(nav).toBeHidden()

  await page.goto('/diagrams')
  await expect(nav).toBeHidden()
  await menu.tap()
  await expect(nav.getByRole('link', { name: 'Join String' })).toBeVisible()
})
