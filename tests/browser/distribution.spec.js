import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { published, registryVersion } from '../../apps/docs/distribution.js'

const { version } = JSON.parse(readFileSync('packages/core/package.json'))
const dist = published(version)

for (const lang of ['', '/ar']) {
  test('distribution links, copy and search ' + (lang || '/en'), async ({ page }) => {
    const external = []
    page.on('request', (req) => {
      if (/^https?:/.test(req.url()) && new URL(req.url()).hostname !== '127.0.0.1')
        external.push(req.url())
    })
    await page.setViewportSize({ width: 320, height: 760 })
    await page.goto(lang + '/installation/')
    const main = page.locator('main')
    await expect(main.locator('#npm')).toBeVisible()
    await expect(main.locator('#local')).toBeVisible()
    const archive = 'arabdev-mono-ui-' + version + '.tgz'
    await expect(main.locator('a[href="/downloads/' + archive + '"][download]')).toBeVisible()
    await expect(main.locator('pre code').filter({ hasText: 'npm install ./' + archive })).toBeVisible()
    if (!dist) {
      expect(version).toContain('-')
      await expect(main.locator('#cdn')).toHaveCount(0)
      return
    }
    await expect(main.locator('a[href="' + dist.npm + '"]')).toBeVisible()
    const command = 'npm install @arabdev/mono-ui@' + registryVersion
    await expect(main.locator('pre code').first()).toHaveText(command)
    await expect(main.locator('pre').first()).toHaveCSS('direction', 'ltr')
    const copy = main.locator('[data-copy]').first()
    await expect(copy).toHaveAccessibleName(lang ? /نسخ/ : /Copy/)
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.copied = text
          },
        },
      })
    })
    await copy.click()
    expect(await page.evaluate(() => window.copied)).toBe(command)
    await expect(main.locator('#archive')).toBeVisible()
    if (registryVersion !== version) {
      const notice = main.locator('.mono-callout')
      await expect(notice).toContainText(version)
      await expect(notice).toContainText(registryVersion)
      await expect(notice.locator('a[href="#archive"]')).toBeVisible()
      await expect(main).not.toContainText('@arabdev/mono-ui@' + version)
      await expect(main.locator('#components + p a')).toHaveAttribute('href', '#archive')
    } else {
      await expect(main.locator('#components + p a')).toHaveAttribute('href', '#npm')
    }
    for (const d of await main.locator('.other-tools > summary').all()) await d.click()
    for (const root of Object.values(dist.cdn)) {
      expect(root).toContain('@arabdev/mono-ui@' + registryVersion + '/')
      const code = main.locator('pre code').filter({ hasText: root })
      await expect(code).toHaveCount(1)
      await expect(code).toBeVisible()
      await expect(code).toContainText(lang ? 'lang="ar" dir="rtl"' : 'lang="en" dir="ltr"')
      for (const file of [
        'css/mono.min.css',
        'js/mono.min.js',
        'fonts/roboto/index.css',
        'fonts/noto-sans-arabic/index.css',
      ]) {
        await expect(code).toContainText(root + file)
        await expect(main.locator('a[href="' + root + file + '"]')).toBeVisible()
      }
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1)
    for (const path of ['/', '/overview/', '/downloads/', '/releases/', '/usage/']) {
      await page.goto(lang + path)
      await expect(main.locator('a[href="' + lang + '/installation/#cdn"]').first()).toBeAttached()
      if (path !== '/') {
        await expect(main.locator('a[href="' + dist.npm + '"]').first()).toContainText(dist.spec)
        if (registryVersion !== version) {
          await expect(
            main.locator('a[href="' + lang + '/installation/#archive"]').first(),
          ).toContainText(version)
          await expect(main).not.toContainText('@arabdev/mono-ui@' + version)
        }
      }
    }
    await page.keyboard.press('/')
    await page.locator('#query').fill('jsDelivr')
    await page.locator('#results a').first().click()
    await expect(page).toHaveURL(new RegExp(lang + '/installation/#cdn$'))
    await expect(page.locator('#cdn')).toBeInViewport()
    expect(external).toEqual([])
  })
}
