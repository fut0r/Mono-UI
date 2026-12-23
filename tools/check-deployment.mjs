// Compare a public deployment with the exact build in site/.
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const site = new URL(process.env.MONO_UI_ORIGIN || 'https://mono-ui.arabdev.site')
assert.equal(site.protocol, 'https:')
const sha = (file) => createHash('sha256').update(file).digest('hex')
const download = async (path) => {
  const response = await fetch(new URL(path, site), { signal: AbortSignal.timeout(90000) })
  assert.equal(response.status, 200, path + ' status ' + response.status)
  assert.equal(new URL(response.url).origin, site.origin)
  assert.equal(
    sha(new Uint8Array(await response.arrayBuffer())),
    sha(readFileSync('site/' + path)),
    path + ' changed in transit',
  )
}
const home = await fetch(site)
assert.equal(home.status, 200)
const { version } = JSON.parse(readFileSync('dist/package.json'))
assert.ok((await home.text()).includes('mono-ui-' + version + '.zip'), 'Unexpected release on homepage')
const redirect = await fetch('http://' + site.host + '/ar/typography/?family=tajawal', {
  redirect: 'manual',
})
assert.ok([301, 308].includes(redirect.status))
assert.equal(redirect.headers.get('location'), site.origin + '/ar/typography/?family=tajawal')
assert.equal(home.headers.get('x-content-type-options'), 'nosniff')
assert.ok(home.headers.get('cache-control'))
assert.match(home.headers.get('content-security-policy') || '', /frame-ancestors 'self'/)
const missing = await fetch(new URL('/no-such-mono-guide/nested/', site))
assert.equal(missing.status, 404)
assert.equal(sha(await missing.text()), sha(readFileSync('site/404.html')), 'Different 404 document')
const queue = readdirSync('site/downloads')
  .filter((f) => f !== 'index.html')
  .map((f) => 'downloads/' + f)
queue.push(
  'css/mono.min.css',
  'js/mono.min.js',
  'fonts/roboto/latin.woff2',
  'sitemap.xml',
  'robots.txt',
  'brand/brand.zip',
  'favicon.ico',
  '404.svg',
  '404.css',
  '404.js',
  'stakeholder.svg',
  'desk.js',
  'home.css',
)
const count = queue.length
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (queue.length) await download(queue.shift())
  }),
)
console.log(count, 'assets and downloads match this build')
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  for (const path of [
    '/',
    '/ar/',
    '/ar/typography/',
    '/studio/theme/',
    '/downloads/',
    '/installation/',
    '/ar/installation/',
    '/ar/templates/',
    '/icons/',
    '/components/tree-view/',
    '/components/dialog/',
    '/playground/',
  ]) {
    const url = new URL(path, site)
    const response = await page.goto(url.href, { waitUntil: 'networkidle', timeout: 60000 })
    assert.equal(response.status(), 200)
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), url.href)
    assert.equal(
      await page.locator('html').getAttribute('dir'),
      path.startsWith('/ar/') ? 'rtl' : 'ltr',
    )
    if (path === '/') {
      await page.locator('a[href="#demo"]').click()
      await page.locator('#home-example tbody input').last().check()
      assert.equal(await page.locator('#home-example output').textContent(), '3 / 4')
    }
    if (path === '/components/dialog/') {
      const frame = page.frameLocator('#result')
      await frame.locator('[data-mono-open]').click({ timeout: 12000 })
      assert.ok(await frame.getByRole('dialog').isVisible())
    }
    if (path === '/playground/') await page.locator('.cm-content').first().waitFor({ timeout: 12000 })
    console.log('Verified', url.href)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
