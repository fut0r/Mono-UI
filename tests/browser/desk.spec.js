import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'

test('project desk sorts, filters, manages row focus and uses a shared context menu', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('a[href="#demo"]').click()
  const root = page.locator('#home-example')
  const row = root.locator('tbody tr')
  await root.locator('#home-density').selectOption('comfortable')
  await expect(root).toHaveAttribute('data-mono-density', 'comfortable')
  await root.getByRole('button', { name: 'Task', exact: true }).click()
  await expect(row.first()).toContainText('Check the Arabic layout')
  await root.locator('[data-view=open]').click()
  await expect(root.locator('tr[data-state=open]:visible')).toHaveCount(2)
  await row.first().getByRole('button').press('Shift+F10')
  await root.getByRole('menuitem', { name: 'Change status' }).click()
  await expect(root.locator('output')).toHaveText('3 / 4')
  await expect(root.locator('[data-view=open]')).toBeFocused()
  await root.locator('tbody tr:visible').first().locator('td').nth(1).click({ button: 'right' })
  await root.getByRole('menuitem', { name: 'Duplicate' }).click()
  await expect(row).toHaveCount(5)
  await root.locator('tbody tr:visible').last().getByRole('button').click()
  await root.getByRole('menuitem', { name: 'Remove' }).click()
  await expect(row).toHaveCount(4)
  await root.locator('#restore-tasks').click()
  await expect(root.locator('output')).toHaveText('2 / 4')
  await expect(root.locator('th[aria-sort]')).toHaveCount(0)
})

test('desk reflows, search ranks exact components and the navigation drawer restores focus', async ({
  page,
}) => {
  for (const url of ['/', '/ar/']) {
    await page.goto(url)
    await page.locator('a[href="#demo"]').click()
    for (const width of [320, 375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 850 })
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
        .toBeLessThanOrEqual(1)
      await expect(page.locator('#home-example')).toBeVisible()
    }
  }
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  await page.locator('#menu').click()
  await expect(page.locator('#mobile-nav')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#menu')).toBeFocused()
  await page.locator('#search-button').click()
  await page.locator('#query').fill('Button')
  await expect(page.locator('#results a').first()).toHaveAttribute('href', '/components/button/')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('#results a').last()).toBeFocused()
})
test('new project desk has no detected axe violations in compact and dark modes', async ({ page }) => {
  await page.goto('/')
  await page.locator('a[href="#demo"]').click()
  for (const theme of ['professional', 'dark']) {
    await page.selectOption('#home-theme', theme)
    const result = await new AxeBuilder({ page }).include('#home-example').analyze()
    expect(
      result.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
    ).toEqual([])
  }
})
test('the opt-in press accepts only fixed commands, handles invalid input and exports the actual preview', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/404.html')
  await page.locator('[data-proof]').click()
  await page.locator('.proof-dialog a').click()
  await page.locator('[data-proof=type]').click()
  const key = (await page.locator('.proof-dialog p').nth(2).innerText())
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
  await page.locator('.proof-dialog a').click()
  await page.locator('[data-proof=press]').click()
  await page.locator('.proof-dialog input').fill(key)
  await page.locator('.proof-dialog input').press('Enter')
  const link = page.locator('.proof-dialog a:not([download])').first()
  const missing = (await page.locator('.proof-dialog [role=status]').innerText()).match(
    /missing (\w)/i,
  )[1]
  await link.click()
  // The command form is visible before the archive module attaches its submit handler.
  await page.waitForURL('**/press/001/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#letter')).toBeAttached()
  await expect(page.locator('#letter')).toBeHidden()
  const run = async (text) => {
    await page.locator('#command').fill(text)
    await page.locator('#command').press('Enter')
  }
  await run('<b>unknown</b>')
  await expect(page.locator('#transcript')).toContainText('Unknown command')
  await expect(page.locator('#transcript b')).toHaveCount(0)
  await page.getByRole('button', { name: 'clear' }).click()
  await expect(page.locator('#transcript')).toBeEmpty()
  for (const cmd of ['help', 'credits', 'about', 'archive'])
    await page.getByRole('button', { name: cmd, exact: true }).click()
  const code = await page
    .locator('ol li')
    .evaluateAll((rows) =>
      rows
        .map(
          (row) =>
            row.querySelector('span').textContent[Number(row.querySelector('b').textContent) - 1],
        )
        .join(''),
    )
  await run(['file', code, missing].join(' '))
  await expect(page.locator('#letter')).toBeVisible()
  const fold = page.locator('#letter .fold')
  await expect(fold).toBeVisible()
  await fold.locator('summary').press('Enter')
  await expect(fold.getByRole('heading', { name: 'Under the table leg' })).toBeVisible()
  await expect(fold.locator('div[lang=ar]')).toHaveCSS('direction', 'rtl')
  await expect(fold).toHaveCSS('font-family', /Special Elite/)
  const download = page.waitForEvent('download')
  await page.locator('#export').click()
  const css = readFileSync(await (await download).path(), 'utf8')
  expect(css).toContain('--mono-primary')
  expect(css).toContain('Special Elite')
  expect(errors).toEqual([])
})
