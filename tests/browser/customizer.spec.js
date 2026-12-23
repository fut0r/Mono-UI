import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { unzipSync, strFromU8 } from 'fflate'
import { createTheme } from '../../packages/core/src/index.js'
import AxeBuilder from '@axe-core/playwright'

async function download(page, name, file) {
  const [artifact] = await Promise.all([page.waitForEvent('download'), page.click('#theme-' + name)])
  expect(artifact.suggestedFilename()).toEqual(file)
  return readFile(await artifact.path())
}

test('theme presets, custom values and validated settings round trips', async ({ page }) => {
  await page.goto('/studio/theme/')
  const field = (key) => page.locator('#theme-form [name="' + key + '"]')
  const preview = page.locator('#theme-sample .theme-example')
  await field('theme').selectOption('minimal')
  await expect(preview).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await field('theme').selectOption('dark')
  await expect(preview).toHaveCSS('background-color', 'rgb(25, 29, 36)')
  await field('density').selectOption('compact')
  await expect(field('spacing')).toHaveValue('6')
  await page.getByText('Spacing, borders and motion', { exact: true }).click()
  await field('radius').press('End')
  await field('ripple').uncheck()
  await page.locator('#theme-form summary').filter({ hasText: 'Typography' }).click()
  await field('font').selectOption('lato')
  await field('size').press('ArrowRight')
  await page.getByText('Component styles', { exact: true }).click()
  await field('button').selectOption('outlined')
  await field('field').selectOption('underlined')
  await expect(preview.locator('.mono-card')).toHaveCSS('border-radius', '16px')
  await expect(preview.locator('.mono-body')).toHaveCSS('font-family', /^"?Lato/)
  await expect(preview.locator('.mono-body')).toHaveCSS('font-size', '17px')
  await expect(preview.locator('.mono-field')).toHaveClass(/mono-underlined/)
  await expect(preview.locator('[data-save]')).toHaveClass(/mono-outlined/)
  await expect(preview).toHaveAttribute('data-mono-ripple', 'off')
  await preview.locator('input').fill('Edited locally')
  await preview.locator('[data-save]').click()
  await expect(preview.locator('[data-title]')).toHaveText('Edited locally')
  const css = (await download(page, 'css', 'mono.theme.css')).toString()
  expect(css).toContain('--mono-radius: 16px')
  expect(css).toContain('@import "./fonts/lato/index.css"')
  expect(css).toContain('--mono-ripple-opacity: 0')
  const config = await download(page, 'export', 'mono.config.json')
  expect(config.toString()).not.toContain('Edited locally')
  const upload = (buffer) =>
    page
      .locator('#theme-file')
      .setInputFiles({ name: 'theme.json', mimeType: 'application/json', buffer })
  await page.click('#theme-reset')
  await expect(field('font')).toHaveValue('roboto')
  await upload(config)
  await expect(page.locator('#theme-status')).toHaveText('Theme imported.')
  await expect(field('font')).toHaveValue('lato')
  const values = JSON.parse(config)
  for (const data of [
    null,
    { ...values, groups: ['../'] },
    { ...values, icons: ['material', 'material'] },
    { ...values, colors: { ...values.colors, primary: 'url(invalid)' } },
    { ...values, width: 0 },
    { ...values, font: 'special-elite' },
  ]) {
    await upload(Buffer.from(JSON.stringify(data)))
    await expect(page.locator('#theme-status')).toContainText('Invalid theme')
    await expect(field('font')).toHaveValue('lato')
  }
})

test('custom build emits selected CSS, icons, fonts and a running example', async ({ page }) => {
  await page.goto('/studio/theme/')
  await page.getByText('CSS and icon collections', { exact: true }).click()
  await page.locator('input[name="groups"][value="data"]').uncheck()
  await page.locator('input[name="icons"][value="blueprint"]').check()
  await page.locator('#theme-direction').click()
  await expect(page.locator('#theme-sample [data-title]')).toHaveText('جولة في القاهرة')
  const zip = unzipSync(await download(page, 'bundle', 'mono-custom.zip'))
  for (const file of [
    'mono.config.json',
    'mono.tokens.json',
    'mono.theme.css',
    'mono.min.css',
    'js/mono.min.js',
    'js/mono.min.js.map',
    'icons/blueprint/icons.woff2',
    'icons/blueprint/LICENSE.txt',
    'icons/NOTICE.md',
    'fonts/roboto/index.css',
    'fonts/noto-sans-arabic/OFL.txt',
    'THIRD_PARTY_NOTICES.md',
    'LICENSE',
    'index.html',
    'example.js',
  ]) {
    expect(zip[file]?.length, file).toBeGreaterThan(0)
  }
  expect(createTheme(JSON.parse(strFromU8(zip['mono.tokens.json'])))).toContain('--mono-card-shadow:')
  const css = strFromU8(zip['mono.min.css'])
  expect(css).toContain('.mono-btn')
  expect(css).not.toContain('.mono-table')
  expect(zip['icons/material/icons.woff2']).toBeUndefined()
  expect(zip['fonts/lato/index.css']).toBeUndefined()
  const missing = []
  await page.route('**/exported/**', (route) => {
    const file = new URL(route.request().url()).pathname.slice('/exported/'.length)
    const contentType = {
      css: 'text/css',
      html: 'text/html;charset=UTF-8',
      js: 'text/javascript',
      woff2: 'font/woff2',
    }[file.split('.').at(-1)]
    if (!zip[file]) missing.push(file)
    return route.fulfill({
      status: zip[file] ? 200 : 404,
      contentType,
      body: Buffer.from(zip[file] || []),
    })
  })
  await page.goto('/exported/index.html')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('[data-title]')).toHaveCSS('font-family', /^"?Noto Sans Arabic/)
  await page.fill('input', 'أمسية في القاهرة')
  await page.click('[data-save]')
  await expect(page.locator('[data-title]')).toHaveText('أمسية في القاهرة')
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family)
      .join()
  })
  expect(loaded).toContain('Mono Icons blueprint')
  expect(loaded).toContain('Noto Sans Arabic')
  expect(missing).toEqual([])
})

test('Arabic theme editor supports narrow layouts, Arabic fonts and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('/ar/studio/theme/')
  await expect(page.locator('#theme-sample .theme-example')).toHaveCSS('direction', 'rtl')
  const closed = page.locator('#theme-form details:not([open]) summary')
  while (await closed.count()) await closed.first().click()
  await page.locator('#theme-form [name="arabic"]').selectOption({ label: 'Alexandria' })
  await expect(page.locator('#theme-sample [data-title]')).toHaveCSS('font-family', /^"?Alexandria/)
  await expect(page.locator('#theme-sample [data-save]')).toHaveCSS('transition-duration', /^0s/)
  await page.locator('#customizer .theme-output summary').click()
  expect(
    await page.locator('#customizer').evaluate((node) => node.scrollWidth - node.clientWidth),
  ).toBeLessThanOrEqual(1)
  const { violations } = await new AxeBuilder({ page }).include('#customizer').analyze()
  expect(violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
})
