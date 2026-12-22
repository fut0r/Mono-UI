import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync('packages/core/package.json'))
test('home loads real example frames on approach and keeps project links usable', async ({ page }) => {
  const templates = []
  page.on('request', (r) => {
    if (r.resourceType() === 'document' && new URL(r.url()).pathname.startsWith('/templates/'))
      templates.push(r.url())
  })
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/')
  const thumb = page.locator('.site-thumb iframe').first()
  await expect(thumb).not.toHaveAttribute('src', /.+/)
  expect(templates).toEqual([])
  await page.locator('a[href="#demo"]').click()
  await thumb.scrollIntoViewIfNeeded()
  await expect(thumb).toHaveAttribute('src', '/templates/admin/')
  await expect(page.frameLocator('.site-thumb iframe').first().locator('main')).toBeAttached()
  await page.goto('/ar/templates/')
  const last = page.locator('.site-thumb iframe').last()
  await last.scrollIntoViewIfNeeded()
  await expect(last).toHaveAttribute('src', /\/templates\/.+\//)
  await expect(page.frameLocator('.site-thumb iframe').last().locator('main')).toBeAttached()
})
test('localized release instructions reference the current compiled package and archive', async ({
  page,
  request,
}) => {
  const ico = await request.get('/favicon.ico')
  expect(ico.status()).toBe(200)
  expect((await ico.body()).readUInt32BE(22)).toBe(0x89504e47)
  for (const lang of ['', '/ar']) {
    await page.goto(lang + '/installation/')
    const content = page.locator('main')
    await expect(
      content.locator('a[href="/downloads/mono-ui-' + version + '.zip"]').first(),
    ).toBeVisible()
    await expect(content).toContainText('arabdev-mono-ui-' + version + '.tgz')
    await page.goto(lang + '/downloads/')
    await expect(
      page.locator('main a[href="/downloads/arabdev-mono-ui-' + version + '.tgz"]'),
    ).toBeVisible()
    if (!version.includes('-'))
      await expect(page.locator('main')).not.toContainText(/release candidate|نسخة مرشّحة/i)
  }
})
