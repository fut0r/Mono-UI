import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'

// The mark is smaller than the whole-page screenshot's pixel tolerance.
const githubPath = readFileSync('apps/docs/icons/github.svg', 'utf8').match(/<path d="([^"]+)"/)[1]

for (const locale of ['', '/ar']) {
  test(
    'intro controls change the mark and title and reset together ' + (locale || '/en'),
    async ({ page }) => {
      await page.goto(locale + '/')
      const intro = page.locator('#intro')
      const title = intro.locator('h1')
      const mark = intro.locator('.folded-mark')
      const color = () =>
        intro.evaluate((el) => getComputedStyle(el).getPropertyValue('--mark-ink').trim())
      await expect(intro).toHaveCSS('background-color', 'rgb(255, 255, 255)')
      await expect(intro).toHaveCSS('background-image', 'none')
      const github = intro.getByRole('link', { name: 'GitHub', exact: true })
      await expect(github).toHaveAttribute('href', 'https://github.com/fut0r/Mono-UI')
      await expect(github.locator('svg path')).toHaveAttribute('d', githubPath)
      await page.setViewportSize({ width: 390, height: 844 })
      await intro.locator('[data-ink="#009688"]').click()
      expect(await color()).toBe('#009688')
      await expect(intro.locator('#custom-ink')).toHaveValue('#009688')
      await intro.locator('#custom-ink').fill('#9d1590')
      expect(await color()).toBe('#9d1590')
      await expect(intro.locator('[data-ink][aria-pressed=true]')).toHaveCount(0)
      await intro.locator('#shrink').click()
      await expect(mark).toHaveCSS('scale', '0.95')
      await intro.locator('#enlarge').click()
      await intro.locator('#mark-size').press('End')
      await expect(mark).toHaveCSS('scale', '1.2')
      await intro.locator('#mark-shadow').uncheck()
      await expect(mark.locator('svg')).toHaveCSS('filter', 'none')
      for (const button of await intro.locator('[data-title-style]').all()) {
        await button.press('Space')
        await expect(button).toHaveAttribute('aria-pressed', 'true')
      }
      await expect(title).toHaveCSS('font-weight', '700')
      await expect(title).toHaveCSS('font-style', 'italic')
      await expect(title).toHaveCSS('text-decoration-line', 'underline')
      for (const width of [320, 390, 511, 820, 861, 1024, 1081, 1366]) {
        await page.setViewportSize({ width, height: 760 })
        await expect(github.locator('svg')).toBeInViewport({ ratio: 1 })
        const overlaps = await intro.evaluate((el) => {
          const nodes = [...el.querySelectorAll('.mark-tools > *, .identity > *')]
          return nodes.flatMap((a, i) => {
            const rect = a.getBoundingClientRect()
            return nodes
              .slice(i + 1)
              .filter((other) => {
                const b = other.getBoundingClientRect()
                return (
                  rect.left < b.right &&
                  rect.right > b.left &&
                  rect.top < b.bottom &&
                  rect.bottom > b.top
                )
              })
              .map((other) => [a.className, other.className])
          })
        })
        expect(overlaps, 'control overlap at ' + width).toEqual([])
      }
      await intro.locator('#mark-reset').click()
      await expect(intro.locator('[data-title-style][aria-pressed=true]')).toHaveCount(0)
      await expect(intro.locator('#mark-shadow')).toBeChecked()
      await expect(mark).toHaveCSS('scale', '1')
      await expect(title).toHaveCSS('font-style', 'normal')
      expect(await color()).toBe('#4255cb')
      await expect(intro.locator('[data-ink][aria-pressed=true]')).toHaveCount(1)
    },
  )
}

test('missing routes show a standalone 404, an archive clue and a working return link', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const response = await page.goto('/missing/mono/guide/')
  expect(response.status()).toBe(404)
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)')
  await expect(page.locator('header,footer,aside,nav')).toHaveCount(0)
  await expect(page.getByText('You messed up.')).toHaveCSS('font-family', /Special Elite/)
  await expect(page.getByRole('link', { name: 'Return home' })).toHaveCSS(
    'font-family',
    /Special Elite/,
  )
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.fonts.check('20px "Special Elite"'))).toBe(true)
  await expect(page.locator('h1 img')).toHaveJSProperty('naturalWidth', 480)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  const clue = page.locator('[data-proof="folio"]')
  await clue.press('Enter')
  const note = page.getByRole('dialog')
  await expect(note).toContainText('Errata / 404')
  await note.getByRole('button', { name: 'Close note' }).click()
  await expect(clue).toBeFocused()
  await page.getByRole('link', { name: 'Return home' }).click()
  await expect(page.locator('#turn-mark')).toBeVisible()
  expect(new URL(page.url()).pathname).toBe('/')
})
