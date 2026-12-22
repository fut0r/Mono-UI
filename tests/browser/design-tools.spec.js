import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { unzipSync, strFromU8 } from 'fflate'
import AxeBuilder from '@axe-core/playwright'

async function download(page, selector) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click(selector)])
  return readFile(await file.path())
}

test('script examples follow coverage and the pairing snippet preserves literal input', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/ar/typography/')
  for (const [value, language, slug] of [
    ['hebrew', 'he', 'open-sans'],
    ['devanagari', 'hi', 'noto-sans'],
    ['greek', 'el', 'roboto'],
    ['arabic', 'ar', 'alexandria'],
  ]) {
    await page.selectOption('#script', value)
    const sample = page.locator('[data-font="' + slug + '"] .specimen')
    await expect(sample).toBeVisible()
    await expect(sample).toHaveAttribute('lang', language)
    await expect(sample).toHaveCSS('direction', ['ar', 'he'].includes(language) ? 'rtl' : 'ltr')
  }
  await page.fill('#preview', 'اختبار')
  await page.selectOption('#script', 'latin')
  await expect(page.locator('[data-font="lato"] .sample-fallback')).toBeVisible()
  await page.click('#pair-editor summary')
  await expect(page.locator('#pair-title')).toHaveCSS('font-family', /^"?Alexandria/)
  await expect(page.locator('#pair-copy')).toHaveCSS('font-family', /^"?Tajawal/)
  await page.selectOption('#pair-heading', 'tajawal')
  await page.locator('#pair-title').fill('الرحلة <b>العربية</b>')
  const code = page.locator('#pair-editor pre code')
  await expect(code).toContainText('&lt;b&gt;العربية&lt;/b&gt;')
  expect((await code.textContent()).split('fonts/tajawal/index.css')).toHaveLength(2)
  await expect(page.locator('#pair-title b')).toHaveCount(0)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1)
  const result = await new AxeBuilder({ page }).include('#pair-editor').analyze()
  expect(result.violations.map((v) => v.id)).toEqual([])
})

test('theme export retains component overrides and migrates the earlier Studio settings', async ({
  page,
}) => {
  await page.goto('/studio/theme/')
  await page.selectOption('#theme-form [name=density]', 'compact')
  await page.locator('#theme-form summary').filter({ hasText: 'Component styles' }).click()
  await page.locator('#theme-form [name=buttonRadius]').press('End')
  await expect(page.locator('#theme-sample [data-save]')).toHaveCSS('border-radius', '16px')
  const css = (await download(page, '#theme-css')).toString()
  expect(css).toContain('--mono-btn-radius: 16px')
  expect(css).toContain('--mono-control-height: 30px')
  const settings = JSON.parse(await download(page, '#theme-export'))
  settings.version = 1
  settings.colors.text = settings.colors.surface
  delete settings.height
  delete settings.buttonRadius
  await page.locator('#theme-file').setInputFiles({
    name: 'legacy.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(settings)),
  })
  await expect(page.locator('#theme-status')).toHaveText('Theme imported.')
  await expect(page.locator('#theme-form [name=height]')).toHaveValue('30')
  await expect(page.locator('#theme-form [name=buttonRadius]')).toHaveValue(String(settings.radius))
  await expect(page.locator('#theme-contrast .low-contrast').first()).toContainText('Low')
})

test('typography ZIP contains the selected local fonts and no edited text', async ({ page }) => {
  await page.goto('/studio/?font=tajawal')
  await page.locator('#studio [name=heading]').selectOption('alexandria')
  await page.locator('#studio [name=code]').selectOption('system')
  await page.locator('#studio-sample [lang="ar"] .mono-body').fill('عينة خاصة')
  const zip = unzipSync(await download(page, '#studio-bundle'))
  for (const path of [
    'index.html',
    'mono.config.json',
    'mono.tokens.json',
    'mono.theme.css',
    'css/mono.css',
    'fonts/tajawal/OFL.txt',
    'fonts/alexandria/OFL.txt',
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
  ]) {
    expect(zip[path]?.length, path).toBeGreaterThan(0)
    expect(strFromU8(zip[path])).not.toContain('عينة خاصة')
  }
  const fonts = new Set(
    Object.keys(zip)
      .filter((path) => path.startsWith('fonts/'))
      .map((path) => path.split('/')[1]),
  )
  expect(fonts).toEqual(new Set(['alexandria', 'tajawal']))
  for (const [, path] of strFromU8(zip['mono.theme.css']).matchAll(/@import "\.\/([^"]+)";/g)) {
    expect(zip[path]?.length, path).toBeGreaterThan(0)
  }
})

test('icon results handle keyboard movement, exact classes and modular ZIP downloads', async ({
  page,
}) => {
  await page.goto('/ar/icons/')
  await expect(page.locator('#ic-grid button').first()).toHaveText('search')
  await page.locator('#ic-query').press('ArrowDown')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#ic-grid button').nth(1)).toBeFocused()
  await page.keyboard.press('Home')
  await expect(page.locator('#ic-grid button').first()).toBeFocused()
  await page.fill('#ic-query', '.mono-material-arrow_back')
  await expect(page.locator('#ic-grid button').first()).toHaveText('arrow_back')
  await page.locator('#ic-grid button').first().click()
  const code = await page.locator('#ic-codepoint').textContent()
  await page.keyboard.press('Escape')
  await page.fill('#ic-query', code)
  await expect(page.locator('#ic-grid .mono-material-arrow_back')).toHaveCount(1)
  await page.locator('input[value=glyphicons]').check()
  await page.click('.ic-install summary')
  const zip = unzipSync(await download(page, '#ic-pack'))
  expect(zip['icons/glyphicons/icons.woff2']).toBeTruthy()
  expect(zip['icons/glyphicons/LICENSE.txt']).toBeTruthy()
  expect(zip['icons/material/icons.woff2']).toBeUndefined()
  expect(strFromU8(zip['index.html'])).toContain('mono-glyphicons-search')
})
