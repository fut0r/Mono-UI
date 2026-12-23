import { test, expect } from '@playwright/test'

test('multiple activations keep their events but only paint once per frame', async ({ page }) => {
  await page.goto('/examples/components/outlined-button.html')
  const button = page.locator('button').first()
  const result = await button.evaluate(async (el) => {
    const states = []
    el.addEventListener('mono:change', () => states.push(el.getAttribute('aria-pressed')))
    let measures = 0
    const rect = el.getBoundingClientRect.bind(el)
    el.getBoundingClientRect = () => {
      measures++
      return rect()
    }
    el.click()
    el.click()
    el.click()
    const deferred = measures === 0
    await new Promise(requestAnimationFrame)
    const count = el.querySelectorAll('.mono-ink').length
    // State changes immediately on the fourth click. Disposal should
    // only cancel the pending visual update, never undo the activation.
    el.click()
    MonoUI.dispose(el)
    await new Promise(requestAnimationFrame)
    el.getBoundingClientRect = rect
    return { states, measures, count, deferred, left: el.querySelectorAll('.mono-ink').length }
  })
  expect(result).toEqual({
    states: ['true', 'false', 'true', 'false'],
    measures: 1,
    count: 1,
    deferred: true,
    left: 0,
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await button.evaluate((el) => {
    MonoUI.init(el)
  })
  await button.press('Space')
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => new Promise(requestAnimationFrame))
  await expect(button.locator('.mono-ink')).toHaveCount(0)
  await button.press('Enter')
  await expect(button).toHaveAttribute('aria-pressed', 'false')
})
