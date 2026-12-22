import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
for (const lang of ['', '/ar']) {
  test('landing controls, links and motion ' + (lang || '/en'), async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(lang + '/')
    const turn = page.locator('#turn-mark')
    const hands = page.locator('#hands')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mono UI')
    await expect(page.locator('.intro-links a[href="https://github.com/fut0r/Mono-UI"]')).toBeVisible()
    await expect(page.locator('footer p a')).toHaveAttribute('href', lang + '/licenses/')
    await expect(page.locator('#demo')).toBeHidden()
    await expect(page.locator('#intro')).toHaveCSS('text-align', 'center')
    await expect(hands).toHaveAttribute('aria-pressed', 'true')
    await hands.press('Space')
    await expect(hands).toHaveAttribute('aria-pressed', 'false')
    expect(await hands.locator('svg').evaluate((s) => s.animationsPaused())).toBe(true)
    await hands.click()
    await expect(hands).toHaveAttribute('aria-pressed', 'true')
    await turn.press('Enter')
    await expect.poll(() => turn.locator('span').evaluate((el) => el.getAnimations().length)).toBe(1)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(hands).toHaveAttribute('aria-pressed', 'false')
    await turn.click()
    await expect(turn).toHaveClass(/lit/)
    expect(await turn.locator('span').evaluate((el) => el.getAnimations().length)).toBe(0)
    for (const width of [320, 390, 820, 1366]) {
      await page.setViewportSize({ width, height: 810 })
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(1)
    }
    await page.mouse.move(0, 0)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    await page.locator('a[href="#demo"]').click()
    await expect(page.locator('#home-example')).toBeVisible()
    await page.locator('a[href="#intro"]').click()
    await expect(page.locator('#demo')).toBeHidden()
  })
}
