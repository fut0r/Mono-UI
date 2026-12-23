import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'

test('the icon browser loads one collection at a time, filters, paginates and copies real markup', async ({
  page,
}) => {
  const requests = []
  page.on('request', (req) => {
    if (req.url().includes('/icons/')) requests.push(req.url())
  })
  await page.goto('/icons/')
  const root = page.locator('#icon-browser')
  const tiles = root.locator('#ic-grid button')
  await expect(tiles.first()).toHaveText('search')
  await expect.poll(() => requests.some((url) => url.endsWith('/material/icons.woff2'))).toBe(true)
  expect(requests.join(' ')).not.toMatch(/blueprint|glyphicons|paths\.json/)
  await root.locator('#ic-next').click()
  await expect(tiles.first()).not.toHaveText('search')
  await root.locator('#ic-previous').click()
  await root.locator('#ic-category').selectOption('navigation')
  await expect(root.locator('#ic-grid .mono-material-menu')).toHaveCount(1)
  await root.locator('#ic-query').fill('not-an-icon-xyz')
  await expect(tiles).toHaveCount(0)
  await root.locator('#ic-reset').click()
  await root.locator('#ic-query').fill('arrow back')
  const icon = root.locator('#ic-grid .mono-material-arrow_back')
  await root.locator('#ic-size').press('End')
  await root.locator('#ic-color').fill('#3f51b5')
  await expect(icon).toHaveCSS('font-size', '64px')
  await expect(icon).toHaveCSS('color', 'rgb(63, 81, 181)')
  await icon.locator('..').press('Enter')
  await expect(root.locator('#ic-dialog')).toBeVisible()
  await expect(root.locator('#ic-html')).toContainText('mono-material-arrow_back')
  for (const button of ['#ic-copy-name', '#ic-copy-html']) {
    await root.locator(button).click()
    await expect(root.locator('#ic-status')).toContainText(/Copied|copy command/)
    if (await root.locator('#ic-status textarea').isVisible()) {
      await expect(root.locator('#ic-status textarea')).toHaveValue(/arrow_back/)
    }
  }
  await page.keyboard.press('Escape')
  await expect(icon.locator('..')).toBeFocused()
})

test('SVG exports contain geometry and credit, Halflings retains its Bootstrap font entry', async ({
  page,
}) => {
  await page.goto('/icons/')
  const root = page.locator('#icon-browser')
  for (const [slug, viewbox] of [
    ['material', 512],
    ['blueprint', 16],
    ['glyphicons', null],
  ]) {
    await root.locator(`input[value="${slug}"]`).check()
    const icon = root.locator(`#ic-grid .mono-${slug}-search`)
    await expect(icon).toHaveCount(1)
    expect(await icon.evaluate((el) => getComputedStyle(el, '::before').fontFamily)).toContain(
      'Mono Icons ' + slug,
    )
    await root.locator('#ic-grid button').first().click()
    await expect(root.locator('#ic-html')).toContainText(`icons/${slug}/index.css`)
    const download = root.locator('#ic-download')
    if (viewbox) {
      const [result] = await Promise.all([page.waitForEvent('download'), download.click()])
      expect(result.suggestedFilename()).toBe(slug + '-search.svg')
      const svg = await readFile(await result.path(), 'utf8')
      expect(svg).toContain(`viewBox="0 0 ${viewbox} ${viewbox}"`)
      expect(svg).toContain('Apache License')
      expect(svg).toContain('<path d=')
      expect(svg).not.toContain('<script')
    } else {
      await expect(download).toBeHidden()
      await expect(root.locator('#ic-format')).toContainText('font icons only')
      await expect(root.locator('#ic-license')).toHaveText('MIT')
    }
    await root.locator('#ic-close').click()
  }
  await root.locator('.ic-install summary').click()
  await expect(root.locator('#ic-import')).toContainText('@arabdev/mono-ui/icons/glyphicons')
})

test('Arabic search and compact dark mode work with an open icon inspector', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('/ar/icons/')
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'))
  const root = page.locator('#icon-browser')
  await root.locator('#ic-query').fill('بحث')
  await expect(root.locator('#ic-grid .mono-material-search')).toHaveCount(1)
  await expect(root).toHaveCSS('direction', 'rtl')
  await root.locator('#ic-size').press('End')
  expect(await root.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  await root.locator('#ic-grid button').first().click()
  const { violations } = await new AxeBuilder({ page }).include('#icon-browser').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
})
