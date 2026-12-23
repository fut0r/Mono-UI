import { test, expect } from '@playwright/test'
import { templates } from '../../tools/templates.js'
import { unzipSync, strFromU8 } from 'fflate'
import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'

const go = (page, slug) => page.goto('/templates/' + slug + '/')
const button = (page, name) => page.getByRole('button', { name, exact: true })

test('every template archive is complete, portable and matches its preview', async ({
  page,
  request,
  browserName,
}) => {
  test.setTimeout(150000)
  expect(templates).toHaveLength(13)
  const failures = []
  page.on('pageerror', (error) => failures.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(response.url())
  })
  for (const { slug, fonts } of templates) {
    if (browserName === 'chromium') {
      const download = await request.get('/downloads/' + slug + '-template.zip')
      expect(download.ok(), slug).toBe(true)
      const files = unzipSync(await download.body())
      const html = strFromU8(files['index.html'])
      const preview = readFileSync('site/templates/' + slug + '/index.html', 'utf8')
      expect(html, slug).toBe(preview.replaceAll('../../', 'mono/'))
      expect(strFromU8(files.LICENSE)).toMatch(/MIT License/)
      expect(strFromU8(files['README.md'])).toContain('Installation')
      expect(files['THIRD_PARTY_NOTICES.md']).toBeTruthy()
      for (const [, path] of html.matchAll(/<(?:link|script)\b[^>]*?(?:href|src)="([^"]+)"/g)) {
        expect(files[path]?.length, slug + ' ' + path).toBeGreaterThan(0)
      }
      for (const font of fonts) {
        const dir = 'mono/fonts/' + font + '/'
        expect(files[dir + 'OFL.txt'] || files[dir + 'LICENSE.txt']).toBeTruthy()
        const css = strFromU8(files[dir + 'index.css'])
        for (const [, file] of css.matchAll(/url\(\.\/([^)]+)\)/g))
          expect(files[dir + file]?.length).toBeGreaterThan(0)
      }
    }
    await go(page, slug)
    await expect(page.locator('h1')).toHaveCount(1)
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 })
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        slug + ' ' + width,
      ).toBeLessThanOrEqual(1)
    }
    if (browserName === 'chromium') {
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(
        violations.map((v) => [v.id, v.nodes[0].target]),
        slug,
      ).toEqual([])
    }
  }
  expect(failures).toEqual([])
})

test('starter, portfolio, blog and documentation interactions', async ({ page }) => {
  await go(page, 'starter')
  await page.fill('#task', 'Add release notes')
  await button(page, 'Add task').click()
  await page.getByLabel('Add release notes').check()
  await expect(page.locator('#count')).toHaveText('2 of 5 tasks complete')
  await page.selectOption('#theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-mono-theme', 'dark')
  await go(page, 'portfolio')
  await button(page, 'Identity').click()
  await expect(page.locator('article:visible')).toHaveCount(1)
  await button(page, 'Line 04').press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Line 04')).toBeFocused()
  await go(page, 'blog')
  await page.selectOption('#size', '1.375rem')
  await expect(page.locator('#courtyard > p').nth(2)).toHaveCSS('font-size', '22px')
  await page.locator('summary').first().click()
  await expect(page.locator('details[open]')).toHaveCount(1)
  await go(page, 'documentation')
  await page.fill('#query', 'card')
  await expect(page.locator('section:visible')).toHaveCount(1)
  await expect(page.locator('#surfaces pre')).toContainText('mono-card')
})

test('local registration and sign-in, quotation download and forum replies', async ({ page }) => {
  await go(page, 'auth')
  await button(page, 'Register').click()
  await page.fill('#alias', 'reader01')
  await page.fill('#pin', '2486')
  await page.click('#submit')
  await expect(page.locator('#room')).toContainText('reader01')
  await page.click('#leave')
  await page.fill('#alias', 'reader01')
  await page.fill('#pin', '2486')
  await page.click('#submit')
  await expect(page.locator('#room')).toBeVisible()
  await go(page, 'company')
  await page.selectOption('#paper', '14')
  await page.fill('#qty', '200')
  await expect(page.locator('#total')).toContainText('3,100')
  const estimate = page.waitForEvent('download')
  await button(page, 'Download estimate').click()
  expect((await estimate).suggestedFilename()).toBe('print-estimate.txt')
  await go(page, 'forum')
  await page.click('#new-topic')
  await page.fill('#title', 'How do I replace a <bell>?')
  await button(page, 'Post locally').click()
  await page.fill('#search', 'bell')
  await expect(page.locator('article h2')).toHaveText('How do I replace a <bell>?')
  await page.click('[data-vote]')
  await page.click('[data-replies]')
  await page.fill('article input', 'Try the parts shop.')
  await button(page, 'Reply locally').click()
  await expect(page.locator('article li')).toContainText('Try the parts shop.')
})

test('operations and editable inventory reflect changes in the view and export', async ({ page }) => {
  await go(page, 'admin')
  await page.selectOption('#branch', 'Garden City')
  await page.check('#only')
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await page.locator('tbody button').first().click()
  await expect(page.locator('#pending')).toHaveText('1')
  await go(page, 'data')
  await page.click('#next')
  await expect(page.locator('#position')).toContainText('6–9')
  await page.click('[data-key="qty"]')
  await expect(page.locator('th[aria-sort]')).toHaveAttribute('aria-sort', 'ascending')
  await page.click('#add')
  await page.fill('#room', 'Back room')
  await page.fill('#item', 'Cutting mat')
  await button(page, 'Save').click()
  await page.fill('#search', 'cutting')
  await button(page, 'Edit Cutting mat').click()
  await page.fill('#qty', '18')
  await button(page, 'Save').click()
  await expect(page.locator('tbody tr')).toContainText('18')
  const download = page.waitForEvent('download')
  await page.click('#export')
  const records = JSON.parse(readFileSync(await (await download).path(), 'utf8'))
  expect(records.at(-1)).toMatchObject({ item: 'Cutting mat', qty: 18 })
  await button(page, 'Remove Cutting mat').click()
  await page.click('#remove')
  await expect(page.locator('tbody tr')).toHaveCount(0)
})

test('virtual file recovery, simulated build log, window state and Arabic reservations', async ({
  page,
}) => {
  await go(page, 'files')
  await page.click('#new')
  await page.fill('#name', 'Sample')
  await page.fill('#contents', 'Hello')
  await button(page, 'Save').click()
  await page.locator('li').filter({ hasText: 'Sample.txt' }).getByText('Move to bin').click()
  await page.locator('#folders button').last().click()
  await button(page, 'Restore').click()
  await expect(page.locator('#notice')).toContainText('restored')
  await go(page, 'developer')
  await page.click('#run')
  await expect(page.locator('#status')).toHaveText('Passed', { timeout: 10000 })
  await page.fill('#query', 'warning')
  await expect(page.locator('#log li')).toHaveCount(1)
  await go(page, 'desktop')
  await page.fill('textarea', 'Two words')
  await expect(page.locator('#count')).toHaveText('2 words')
  await button(page, 'Minimize notes').click()
  await expect(page.locator('#notes')).toBeHidden()
  await page.click('#arrange')
  await expect(page.locator('#notes')).toBeVisible()
  await page.click('#toggle')
  await expect(page.locator('#status')).toHaveText('Running')
  await page.click('#reset')
  await expect(page.locator('#status')).toHaveText('Ready')
  await go(page, 'arabic')
  await expect(page.locator('body')).toHaveCSS('direction', 'rtl')
  await page.selectOption('#category', 'ورشة')
  const reserve = page.locator('article:visible button')
  await reserve.click()
  await expect(reserve).toHaveText('إلغاء الحجز')
  await expect(page.locator('article:visible small')).toContainText('٥')
})
