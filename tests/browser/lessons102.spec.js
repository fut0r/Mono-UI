import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'
import { course } from '../../apps/docs/lessons.js'

const { version } = JSON.parse(readFileSync('packages/core/package.json'))
const archive = `mono-ui-${version}-lessons`
const download = `a[href="/downloads/${archive}.zip"][download]`
const tarball = `arabdev-mono-ui-${version}.tgz`

for (const locale of ['en', 'ar']) {
  const ar = locale === 'ar'
  const prefix = ar ? '/ar' : ''
  test(`${locale} lifecycle lab and production guide match the downloaded projects`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 720 })
    await page.goto(prefix + '/api/')
    await page.locator(`main a[href="${prefix}/learn/16/#frameworks"]`).click()
    await expect(page.locator('#frameworks')).toBeVisible()
    const frame = page.frameLocator('#result')
    const mount = frame.locator('#mount')
    const button = frame.locator('[data-mono-press]')
    await mount.click()
    await expect(button).toHaveAttribute('aria-pressed', 'false')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await mount.click()
    await expect(button).toHaveCount(0)
    await mount.click()
    await expect(button).toHaveAttribute('aria-pressed', 'false')
    await button.press('Space')
    await expect(button).toHaveAttribute('aria-pressed', 'true')

    const promise = page.waitForEvent('download')
    await page.locator(download).click()
    const files = unzipSync(readFileSync(await (await promise).path()))
    const text = (path) => strFromU8(files[`${archive}/${locale}/${path}`])
    const vendored = Buffer.from(files[`${archive}/vendor/${tarball}`])
    expect(vendored.equals(readFileSync('release/' + tarball))).toBe(true)
    for (const [project, ext] of Object.entries({
      react: 'jsx',
      vue: 'vue',
      svelte: 'svelte',
      deploy: '',
    })) {
      const manifest = JSON.parse(text(project + '/package.json'))
      expect(manifest.dependencies['@arabdev/mono-ui']).toBe('file:../../vendor/' + tarball)
      expect(manifest.scripts.build).toBe('vite build')
      expect(text(project + '/LICENSE')).toEqual(readFileSync('LICENSE', 'utf8'))
      expect(text(project + '/public/licenses/THIRD_PARTY_NOTICES.md')).toBeTruthy()
      expect(text(project + '/index.html')).toContain(ar ? 'dir="rtl"' : 'dir="ltr"')
      if (ar) expect(text(project + '/public/licenses/Noto-Sans-Arabic-OFL.txt')).toBeTruthy()
      if (!ext) continue
      const panel = page.locator(`details#${project}`)
      await panel.locator('summary').click()
      const code = panel.locator('pre code')
      await expect(code.first()).toContainText('cd ' + locale + '/' + project)
      expect(await code.last().textContent()).toBe(text(`${project}/src/Pin.${ext}`).trimEnd())
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }

    await page.goto(prefix + '/learn/18/')
    await expect(page.locator(download)).toBeVisible()
    await expect(page.locator('main a[href="https://app.netlify.com/drop"]')).toBeVisible()
    await expect(page.locator('main')).toContainText('npm run preview')
    const item = course(ar)[17]
    expect(text('deploy/index.html')).toContain(item.html)
    expect(text('deploy/src/main.js')).toContain(item.js)
    await button.click()
    await expect(frame.locator('output')).toHaveText(ar ? 'تم وضع الإشارة' : 'Marked')
    await button.press('Space')
    await expect(frame.locator('output')).toHaveText(ar ? 'بلا إشارة' : 'Unmarked')
  })
}
