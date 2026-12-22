import { test, expect } from '@playwright/test'

// Keep the real origin and asset paths, but isolate the toolkit from the
// example's styles and markup. Link utilities first to exercise layer order.
async function specimen(page, html, fonts = []) {
  await page.goto('/examples/')
  await page.evaluate(() => document.fonts.ready)
  await page.setContent(`<!doctype html><html lang="en">
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="stylesheet" href="/css/utilities.css">
    <link rel="stylesheet" href="/css/mono.min.css">
    ${fonts.map((slug) => `<link rel="stylesheet" href="/fonts/${slug}/index.css">`).join('')}
    <body class="mono-type">${html}</body></html>`)
}

test('core and utilities request no fonts until a matching face and weight are used', async ({
  page,
}) => {
  await specimen(page, '<p class="mono-body">Morning light</p>')
  const text = page.locator('p')
  await expect(text).toHaveCSS('font-family', /^"?Roboto/)
  expect(await page.evaluate(() => document.fonts.size)).toBe(0)

  // These families weren't used by the initial document. Registering their
  // stylesheets alone must not fetch every subset or static weight.
  const requests = []
  page.on('request', (request) => {
    if (request.resourceType() === 'font') requests.push(new URL(request.url()).pathname)
  })
  for (const slug of ['special-elite', 'open-sans', 'lato']) {
    await page.addStyleTag({ url: `/fonts/${slug}/index.css` })
  }
  await page.evaluate(() => document.fonts.ready)
  expect(requests).toEqual([])

  await text.evaluate((el) => el.classList.add('mono-font-lato'))
  await expect(text).toHaveCSS('font-family', /^"?Lato/)
  await page.evaluate(() => document.fonts.ready)
  expect(requests).toEqual(['/fonts/lato/latin-400.woff2'])
  await text.evaluate((el) => el.classList.add('mono-weight-700'))
  await expect(text).toHaveCSS('font-weight', '700')
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.weight)
  })
  expect(loaded.sort()).toEqual(['400', '700'])
  expect(requests).toEqual(['/fonts/lato/latin-400.woff2', '/fonts/lato/latin-700.woff2'])
})

test('scoped theme overrides preserve inherited aliases, fluid headings and text zoom', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await specimen(
    page,
    `
    <h1 class="mono-type mono-display-4">City guide</h1>
    <article class="story">
      <h2 class="mono-title">At dawn</h2>
      <p class="mono-body">Take the early train.</p>
      <aside class="mono-title mono-font-roboto-slab mono-weight-700">Cairo</aside>
    </article>
    <footer class="mono-body">Published today</footer>`,
    ['roboto', 'lato', 'roboto-slab'],
  )
  const css = await page.evaluate(async () => {
    const { createTheme, families, tokens } = await import('/js/mono.esm.js')
    return (
      createTheme(tokens) +
      createTheme(
        {
          '--mono-font-family': families.lato,
          '--mono-font-size': '1.125rem',
          '--mono-title-weight': 600,
          '--mono-letter-spacing': '0.02em',
        },
        '.story',
      )
    )
  })
  await page.addStyleTag({ content: css })
  await expect(page.locator('h2')).toHaveCSS('font-family', /^"?Lato/)
  await expect(page.locator('h2')).toHaveCSS('font-weight', '600')
  await expect(page.locator('p')).toHaveCSS('font-size', '18px')
  await expect(page.locator('p')).toHaveCSS('letter-spacing', '0.36px')
  await expect(page.locator('aside')).toHaveCSS('font-family', /Roboto Slab/)
  await expect(page.locator('aside')).toHaveCSS('font-weight', '700')
  await expect(page.locator('footer')).toHaveCSS('font-size', '16px')
  await expect(page.locator('footer')).toHaveCSS('font-family', /^"?Roboto/)
  await expect(page.locator('h1')).toHaveCSS('font-size', '112px')
  await page.setViewportSize({ width: 320, height: 680 })
  await expect(page.locator('h1')).toHaveCSS('font-size', '56px')
  await page.addStyleTag({ content: ':root { font-size: 200%; }' })
  await expect(page.locator('h1')).toHaveCSS('font-size', '112px')
  await expect(page.locator('p')).toHaveCSS('font-size', '36px')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('Arabic language boundaries select a taller line box and reset tracking', async ({ page }) => {
  await specimen(
    page,
    `
    <section lang="ar-EG" dir="rtl">
      <p class="mono-body">القاهرة مع أول ضوء <bdi lang="en">Cairo</bdi></p>
      <code class="mono-code" dir="ltr">const city = "Cairo";</code>
    </section>`,
    ['roboto', 'noto-sans-arabic', 'roboto-mono'],
  )
  await page.addStyleTag({ content: 'section { --mono-letter-spacing: .03em; }' })
  const text = page.locator('p')
  await expect(text).toHaveCSS('direction', 'rtl')
  await expect(text).toHaveCSS('font-family', /^"?Noto Sans Arabic/)
  await expect(text).toHaveCSS('letter-spacing', 'normal')
  await expect(page.locator('bdi')).toHaveCSS('font-family', /^"?Roboto/)
  await expect(page.locator('code')).toHaveCSS('font-family', /^"?Roboto Mono/)
  const leading = () => text.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight))
  expect(await leading()).toBeCloseTo(26.4, 2)
  await page.addStyleTag({ content: 'section { --mono-line-height: 1.8; }' })
  expect(await leading()).toBeCloseTo(28.8, 2)
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family)
      .join()
  })
  expect(loaded).toContain('Noto Sans Arabic')
  expect(loaded).toContain('Roboto Mono')
})

test('Arabic theme and utility overrides load Alexandria and Tajawal in the intended scopes', async ({
  page,
}) => {
  await specimen(
    page,
    `
    <main lang="ar" dir="rtl">
      <h1 class="mono-title">رحلة إلى الإسكندرية</h1>
      <article class="guide">
        <h2 class="mono-title">على شاطئ البحر</h2>
        <p class="mono-body mono-font-tajawal">وصلنا إلى المدينة قبل الغروب.</p>
        <span lang="en">Alexandria</span>
      </article>
    </main>`,
    ['roboto', 'noto-sans-arabic', 'alexandria', 'tajawal'],
  )
  const css = await page.evaluate(async () => {
    const { createTheme, families } = await import('/js/mono.esm.js')
    return createTheme({ '--mono-font-arabic': families.alexandria }, '.guide')
  })
  await page.addStyleTag({ content: css })
  await expect(page.locator('h1')).toHaveCSS('font-family', /^"?Noto Sans Arabic/)
  await expect(page.locator('h2')).toHaveCSS('font-family', /^"?Alexandria/)
  await expect(page.locator('p')).toHaveCSS('font-family', /^"?Tajawal/)
  await expect(page.locator('p')).toHaveCSS('letter-spacing', 'normal')
  await expect(page.locator('span')).toHaveCSS('font-family', /^"?Roboto/)
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family)
      .join()
  })
  expect(loaded).toContain('Alexandria')
  expect(loaded).toContain('Tajawal')
})
