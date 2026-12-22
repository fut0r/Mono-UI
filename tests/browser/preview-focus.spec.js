import { test, expect } from '@playwright/test'

test('bilingual previews defer initial focus to opening and restore it on Escape', async ({ page }) => {
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 920 })
  for (const prefix of ['', '/ar']) {
    for (const slug of ['dialog', 'command-palette']) {
      await page.goto(prefix + '/components/' + slug + '/')
      const preview = page.frameLocator('#result')
      const open = preview.locator('button[data-mono-open]')
      await expect(open).toBeVisible()
      await expect(page.locator('#result')).not.toBeFocused()
      await open.press('Enter')
      const initial = slug === 'dialog' ? 'button[value=cancel]' : 'input[type=search]'
      await expect(preview.locator(initial)).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(open).toBeFocused()
      const panes = page.locator('.bench-panes')
      await expect(panes).toHaveCSS('display', 'grid')
      await page.check('#preview-stack')
      await expect(panes).toHaveCSS('display', 'block')
      await expect(open).toBeVisible()
    }
  }
  expect(errors).toEqual([])
})
