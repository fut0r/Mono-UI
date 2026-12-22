import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
const fonts = JSON.parse(readFileSync('packages/fonts/catalog.json'))

test('previews are editable, lazy, weight-aware and resettable', async ({ page }) => {
  const requests = []
  page.on('request', (req) => {
    if (req.resourceType() === 'font') requests.push(new URL(req.url()).pathname)
  })
  await page.setViewportSize({ width: 1440, height: 700 })
  await page.goto('/typography/')
  await expect(page.locator('.font-card')).toHaveCount(12)
  await expect.poll(() => requests).toContain('/fonts/roboto/latin.woff2')
  expect(requests.join(' ')).not.toMatch(/special-elite|alexandria|tajawal/)
  const field = page.getByRole('textbox', { name: 'Preview text' })
  await field.fill('السلام عليكم / Hello <b>123</b>')
  await expect(page.locator('.specimen').first()).toHaveText('السلام عليكم / Hello <b>123</b>')
  await expect(page.locator('.specimen').first()).toHaveCSS('direction', 'rtl')
  await expect(page.locator('.specimen b')).toHaveCount(0)
  await page.locator('#weight').selectOption('600')
  await expect(page.locator('[data-font="roboto"] .specimen')).toHaveCSS('font-weight', '600')
  await expect(page.locator('[data-font="tajawal"] .specimen')).toHaveCSS('font-weight', '500')
  await expect(page.locator('[data-font="special-elite"] .specimen')).toHaveCSS('font-weight', '400')
  await page.locator('#size').press('End')
  await expect(page.locator('.specimen').first()).toHaveCSS('font-size', '72px')
  await page.locator('#order').selectOption('name')
  await expect(page.locator('.font-card h2').first()).toHaveText('Alexandria')
  await page.locator('#list').click()
  await expect(page.locator('.collection')).toHaveClass(/list/)
  await page.locator('#script').selectOption('arabic')
  await expect(page.locator('.font-card:visible')).toHaveCount(3)
  await expect(page.locator('#family-count')).toHaveText('3 families')
  await page.locator('#reset').click()
  await expect(page.locator('.font-card:visible')).toHaveCount(12)
  await expect(page.locator('.specimen').first()).toHaveText(/quick brown fox/)
  await expect(page.locator('.specimen').first()).toHaveCSS('font-size', '30px')
  await expect(page.locator('#grid')).toHaveAttribute('aria-pressed', 'true')
  await expect(field).toHaveValue('')
})

test('all families have matching metadata, weights, real download paths and live fonts', async ({
  page,
}) => {
  await page.goto('/typography/')
  for (const { slug, name, weights, license, licenseFile, subsets } of fonts) {
    const launch = page.locator('[data-open="' + slug + '"]')
    await launch.focus()
    await launch.press('Enter')
    const dialog = page.getByRole('dialog', { name, exact: true })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('.weight-list>div')).toHaveCount(weights.length)
    await expect(dialog.getByText(license, { exact: true })).toHaveAttribute(
      'href',
      `/fonts/${slug}/${licenseFile}`,
    )
    await expect(dialog.locator('[download]')).toHaveAttribute('href', `/downloads/${slug}.zip`)
    await expect(dialog.getByText('Open in Studio')).toHaveAttribute('href', `/studio/?font=${slug}`)
    await expect(dialog.locator('.weight-list>div').first().locator('div')).toHaveCSS(
      'font-family',
      new RegExp(name),
    )
    await expect
      .poll(() =>
        page.evaluate(
          async ({ name, subsets }) => {
            await document.fonts.ready
            return (
              await document.fonts.load(
                '400 20px "' + name + '"',
                subsets.includes('arabic') ? 'الخط' : 'Hello',
              )
            ).length
          },
          { name, subsets },
        ),
      )
      .toBeGreaterThan(0)
    await page.keyboard.press('Escape')
    await expect(launch).toBeFocused()
  }
})

test('search, theme persistence, mobile drawer and keyboard controls', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/typography/')
  await page.locator('#menu').click()
  await expect(page.getByRole('navigation', { name: 'Documentation' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#menu')).toBeFocused()
  await page.locator('#theme').click()
  await page.locator('#preview').press('/')
  await expect(page.locator('#search-dialog')).not.toBeVisible()
  await page.locator('#preview').blur()
  await page.keyboard.press('/')
  await page.locator('#query').fill('tajawal')
  await expect(page.locator('#results a')).toHaveCount(1)
  await page.keyboard.press('Enter')
  await expect(page.locator('#font-tajawal')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.locator('#font-tajawal a[href*="studio"]').click()
  await expect(page.locator('#studio-sample [lang=ar] .mono-body')).toHaveCSS('font-family', /Tajawal/)
  await page.locator('#studio-sample [lang=en] .mono-body').press('/')
  await expect(page.locator('#search-dialog')).not.toBeVisible()
})

test('printer’s trail loads on demand, closes and never changes UI typography', async ({ page }) => {
  const requests = []
  page.on('request', (req) => requests.push(req.url()))
  await page.goto('/usage/')
  expect(requests.join(' ')).not.toMatch(/special-elite|proof\.js/)
  await page.locator('[data-proof=type]').click()
  await expect(page.locator('.proof-dialog')).toHaveCSS('font-family', /Special Elite/)
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-proof=type]')).toBeFocused()
  await page.locator('[data-proof=type]').click()
  await page.locator('.proof-dialog a').click()
  await page.locator('[data-proof=press]').click()
  const input = page.locator('.proof-dialog input')
  await input.fill('abc')
  await input.press('Enter')
  await expect(page.locator('.proof-dialog [role=status]')).toContainText('Still stuck')
  await input.fill('mon')
  await input.press('Enter')
  await expect(page.locator('.proof-dialog [download]')).toBeVisible()
  await expect(page.locator('body')).toHaveCSS('font-family', /^"?Roboto/)
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-proof=press]')).toBeFocused()
})

test('rendered guides use the distributed roles and scoped examples', async ({ page }) => {
  await page.goto('/usage/')
  await expect(page.locator('.article .mono-title')).toHaveCSS('font-weight', '600')
  await expect(page.locator('.article .mono-title')).toHaveCSS('font-family', /^"?Roboto Slab/)
  await expect(page.locator('.article .mono-body')).toHaveCSS('font-size', '18px')
  await expect(page.locator('.article .mono-body')).toHaveCSS('line-height', '30.6px')
  await expect(page.locator('.guide-ar')).toHaveCSS('font-family', /^"?Tajawal/)
  await expect(page.locator('.poster')).toHaveCSS('font-weight', '300')
  await page.goto('/pairings/')
  await expect(page.locator('.mono-font-alexandria')).toHaveCSS('direction', 'rtl')
  await expect(page.locator('.mono-font-alexandria')).toHaveCSS('font-family', /^"?Alexandria/)
  await expect(page.locator('.mono-font-tajawal')).toHaveCSS('font-family', /^"?Tajawal/)
  await page.goto('/scale/')
  await expect(page.locator('[data-scale]')).toHaveCount(12)
  await expect(page.locator('.metrics').first()).toHaveText(/112px/)
  await page.setViewportSize({ width: 375, height: 720 })
  await expect(page.locator('.metrics').first()).toHaveText(/59.4px/)
  await page.goto('/tokens/')
  await page.locator('#filter').fill('display-1-')
  await expect(page.locator('.tokens>div:visible')).toHaveCount(5)
})

test('no horizontal page overflow at target viewport widths', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  for (const path of [
    '/',
    '/typography/',
    '/scale/',
    '/usage/',
    '/pairings/',
    '/studio/',
    '/tokens/',
    '/licenses/',
    '/installation/',
    '/ar/installation/',
    '/downloads/',
    '/utilities/',
    '/examples/',
  ]) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 810 })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect.soft(overflow, path + ' at ' + width).toBeLessThanOrEqual(1)
    }
  }
  expect(errors).toEqual([])
})

test('documentation accessibility in light and dark themes', async ({ page }) => {
  test.setTimeout(210000)
  for (const path of [
    '/',
    '/typography/',
    '/scale/',
    '/usage/',
    '/pairings/',
    '/studio/',
    '/tokens/',
    '/licenses/',
    '/installation/',
    '/downloads/',
    '/utilities/',
    '/examples/',
    '/overview/',
    '/releases/',
    '/typography/?family=alexandria',
  ]) {
    await page.goto(path)
    for (const style of ['light', 'dark']) {
      await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), style)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect
        .soft(
          violations.map((v) => [v.id, v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary])]),
          path + ' ' + style,
        )
        .toEqual([])
    }
  }
})
