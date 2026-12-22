import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function download(page, selector, name) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()])
  expect(file.suggestedFilename()).toBe(name)
  return readFile(await file.path(), 'utf8')
}

test('Studio uses the selected family, supported weights and scoped live overrides', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 })
  await page.goto('/studio/?font=lato')
  const studio = page.locator('#studio')
  const title = studio.getByRole('textbox', { name: 'English heading' })
  const body = studio.getByRole('textbox', { name: 'English body' })
  const arabic = studio.getByRole('textbox', { name: 'النص العربي' })
  const weights = studio.getByRole('combobox', { name: 'Body weight' })
  await expect(body).toHaveCSS('font-family', /^"?Lato/)
  await expect(weights.locator('option')).toHaveText(['100', '300', '400', '700', '900'])
  await expect(arabic).toHaveCSS('direction', 'rtl')
  await expect(arabic).toHaveCSS('font-family', /Noto Sans Arabic/)
  await weights.selectOption('700')
  await studio.getByRole('combobox', { name: 'Headings' }).selectOption('roboto-slab')
  await body.fill('Read this line at different sizes.')
  await studio.getByRole('slider', { name: 'Body size' }).press('ArrowRight')
  await studio.getByRole('slider', { name: 'Line height' }).press('ArrowRight')
  await studio.getByRole('slider', { name: 'Letter spacing' }).press('ArrowRight')
  await expect(body).toHaveText('Read this line at different sizes.')
  await expect(body).toHaveCSS('font-size', '17px')
  await expect(body).toHaveCSS('font-weight', '700')
  expect(await body.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight))).toBeCloseTo(26.35, 2)
  await expect(arabic).toHaveCSS('letter-spacing', 'normal')
  await expect(title).toHaveCSS('font-family', /Roboto Slab/)
  await studio.getByRole('slider', { name: 'Display 1 size' }).press('ArrowRight')
  expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(33.24, 1)
  await studio.getByRole('checkbox').uncheck()
  await expect(title).toHaveCSS('font-size', '35px')
  await expect(page.locator('h1').first()).toHaveCSS('font-family', /Roboto/)
  await page.locator('#studio-copy').click()
  await expect(page.locator('#studio-status')).toHaveText(/CSS (copied|selected)/)

  const css = await download(page, '#studio-download', 'mono.theme.css')
  expect(css).toContain('--mono-letter-spacing: 0.005em')
  expect(css).not.toContain('special-elite')
  // Serve only the downloaded file and minimal markup. All @imports and
  // WOFF2 requests must resolve against the real distribution.
  await page.route('**/mono.theme.css', (route) =>
    route.fulfill({ contentType: 'text/css', body: css }),
  )
  await page.route('**/studio-specimen.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><link rel="stylesheet" href="mono.theme.css"><h1 class="mono-display-1">Cairo</h1><p class="mono-body">At dawn</p>',
    }),
  )
  await page.goto('/studio-specimen.html')
  await expect(page.locator('h1')).toHaveCSS('font-family', /Roboto Slab/)
  await expect(page.locator('h1')).toHaveCSS('font-size', '35px')
  await expect(page.locator('p')).toHaveCSS('font-size', '17px')
  await expect(page.locator('p')).toHaveCSS('font-weight', '700')
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts]
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family)
      .join()
  })
  expect(loaded).toContain('Lato')
  expect(loaded).toContain('Roboto Slab')
})

test('Studio round-trips JSON and rejects invalid imports without changing the preview', async ({
  page,
}) => {
  await page.goto('/studio/?font=special-elite')
  const heading = page.locator('#studio-sample [lang="en"] .mono-display-1')
  const body = page.locator('#studio-sample [lang="en"] .mono-body')
  await expect(heading).toHaveCSS('font-family', /Special Elite/)
  await expect(body).toHaveCSS('font-family', /^"?Roboto/)
  await page.locator('#studio [name="body"]').selectOption('lato')
  await page.locator('#studio [name="code"]').selectOption('system')
  await page.locator('#studio [name="arabic"]').selectOption('system')
  await body.fill('A private sample')
  const exported = await download(page, '#studio-export', 'mono.config.json')
  expect(exported).not.toContain('private sample')
  const config = JSON.parse(exported)
  await page.locator('#studio-reset').click()
  await expect(heading).toHaveCSS('font-family', /^"?Roboto/)
  await expect(body).not.toHaveText('A private sample')
  const upload = (data) =>
    page.locator('#studio-file').setInputFiles({
      name: 'mono.config.json',
      mimeType: 'application/json',
      buffer: Buffer.from(data),
    })
  await upload(exported)
  await expect(heading).toHaveCSS('font-family', /Special Elite/)
  await expect(body).toHaveCSS('font-family', /^"?Lato/)
  await expect(page.locator('#studio-sample .mono-code')).toHaveCSS('font-family', 'monospace')
  await expect(page.locator('#studio-sample [lang="ar"] .mono-body')).toHaveCSS(
    'font-family',
    'sans-serif',
  )
  const status = page.locator('#studio-status')
  await upload('{')
  await expect(status).toContainText('invalid JSON')
  for (const [key, value] of Object.entries({
    body: 'url(bad)',
    size: 100,
    weight: 200,
    leading: 1.521,
    responsive: 'true',
  })) {
    await upload(JSON.stringify({ ...config, [key]: value }))
    await expect(status).toContainText(`Invalid ${key}`)
    await expect(body).toHaveCSS('font-family', /^"?Lato/)
  }
})

test('Studio reflows on small screens with long samples and expanded CSS', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/studio/')
  await page.locator('#studio-result summary').click()
  await page.locator('#studio-size').press('End')
  await page.locator('#studio-sample [lang="ar"] .mono-body').fill('المكتبة'.repeat(24))
  const studio = page.locator('#studio')
  expect(await studio.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  const { violations } = await new AxeBuilder({ page }).include('#studio').analyze()
  expect(violations).toEqual([])
})

test('Studio configures bilingual families and exports one import for both scripts', async ({
  page,
}) => {
  const studio = page.locator('#studio')
  const weights = studio.locator('[name="weight"]')
  for (const name of ['Alexandria', 'Tajawal']) {
    const slug = name.toLowerCase()
    await page.goto('/studio/?font=' + slug)
    await expect(studio.locator('[name="body"]')).toHaveValue(slug)
    await expect(studio.locator('[name="arabic"]')).toHaveValue(slug)
    await studio.locator('[name="heading"]').selectOption(slug)
    await weights.selectOption('700')
    for (const lang of ['en', 'ar']) {
      const specimen = studio.locator('[lang="' + lang + '"]')
      await expect(specimen.locator('.mono-display-1')).toHaveCSS(
        'font-family',
        new RegExp('^"?' + name),
      )
      await expect(specimen.locator('.mono-body')).toHaveCSS('font-family', new RegExp('^"?' + name))
      await expect(specimen.locator('.mono-body')).toHaveCSS('font-weight', '700')
    }
    await expect
      .poll(() =>
        page.evaluate(
          (name) =>
            [...document.fonts].filter(
              (face) =>
                face.family.includes(name) &&
                face.status === 'loaded' &&
                (name !== 'Tajawal' || face.weight === '700'),
            ).length,
          name,
        ),
      )
      .toBeGreaterThanOrEqual(2)
    const css = await download(page, '#studio-download', 'mono.theme.css')
    expect(css.split('fonts/' + slug + '/index.css')).toHaveLength(2)
    expect(css).toContain('--mono-font-arabic: "' + name + '"')
    expect(css).toContain('--mono-font-family: "' + name + '"')
    expect(css).not.toContain('fonts/noto-sans-arabic/')
  }
  const tajawal = ['200', '300', '400', '500', '700', '800', '900']
  await expect(weights.locator('option')).toHaveText(tajawal)
  await studio.locator('[name="body"]').selectOption('alexandria')
  await expect(weights.locator('option')).toHaveText(tajawal)
  await studio.locator('[name="arabic"]').selectOption('alexandria')
  await weights.selectOption('600')
  await studio.locator('[name="arabic"]').selectOption('tajawal')
  await expect(weights).toHaveValue('400')
  await expect(weights.locator('option')).toHaveText(tajawal)
  const config = JSON.parse(await download(page, '#studio-export', 'mono.config.json'))
  const file = { ...config, weight: 600 }
  await page.locator('#studio-file').setInputFiles({
    name: 'mono.config.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(file)),
  })
  await expect(page.locator('#studio-status')).toContainText('Invalid weight')
})
