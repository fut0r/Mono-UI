import { test, expect } from '@playwright/test'

// Match the reviewed Windows Chromium renders. Other engines and platforms
// exercise the same breakpoints through the layout assertions.
const views = [
  ['home', 1440, 960, '/'],
  ['home-ar', 390, 844, '/ar/'],
  ['library', 1440, 960, '/typography/'],
  ['mobile', 320, 800, '/typography/'],
  ['arabic-dark', 1366, 860, '/typography/'],
  ['studio', 1440, 990, '/studio/?font=tajawal'],
]
for (const [name, width, height, path] of views) {
  test('visual regression · ' + name, async ({ page }) => {
    if (name.startsWith('home')) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await page.goto(path)
    if (name === 'arabic-dark') {
      await page.selectOption('#script', 'arabic')
      await page.click('#theme')
      await page.mouse.move(0, 0)
      await page.waitForSelector('link[href="/fonts/tajawal/index.css"]', { state: 'attached' })
    }
    if (name === 'studio') await page.selectOption('select[name=heading]', 'alexandria')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    await expect(page).toHaveScreenshot(name + '.png', { maxDiffPixelRatio: 0.001 })
  })
}
