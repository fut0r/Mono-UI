import { test, expect } from '@playwright/test'
import { components } from '../../packages/core/src/ui/catalog.js'

const open = (page, slug) => page.goto('/examples/components/' + slug + '.html')

test('all shipped component examples load without runtime errors and fit a phone', async ({ page }) => {
  test.setTimeout(180000)
  await page.setViewportSize({ width: 320, height: 700 })
  const errors = []
  page.on('pageerror', (error) => errors.push(page.url() + ': ' + error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
  for (const item of components) {
    await open(page, item.slug)
    const widths = await page.evaluate(async () => {
      await document.fonts.ready
      if (!globalThis.MonoUI?.init) throw Error('Missing Mono UI runtime')
      const overflow = () => document.documentElement.scrollWidth - innerWidth
      const before = overflow()
      document.documentElement.dir = 'rtl'
      document.documentElement.lang = 'ar'
      document.documentElement.dataset.monoTheme = 'dark'
      return [before, overflow()]
    })
    expect.soft(Math.max(...widths), item.slug).toBeLessThanOrEqual(1)
  }
  expect(errors).toEqual([])
})

test('idempotent initialization, independent controls, disposal and remount', async ({ page }) => {
  await open(page, 'button-group')
  await page.evaluate(() => {
    const root = document.querySelector('[role=group]')
    MonoUI.init(root)
    window.unmount = MonoUI.init(root)
    window.changes = []
    root.addEventListener('mono:change', (e) => window.changes.push(e.detail.pressed))
  })
  const buttons = page.getByRole('button')
  await buttons.nth(1).click()
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true')
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => window.changes)).toEqual([true])
  await page.evaluate(() => window.unmount())
  await buttons.nth(1).click()
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.evaluate(() => {
    MonoUI.init(document)
  })
  await buttons.nth(1).press('Space')
  expect(await page.evaluate(() => window.changes)).toEqual([true, false])
  await page.evaluate(() => {
    const button = document.createElement('button')
    button.textContent = 'Test'
    button.dataset.monoTooltip = 'One tip'
    document.body.append(button)
    const stop = MonoUI.init(button)
    MonoUI.init(button)
    window.instances = new Set([new MonoUI.Tooltip(button), new MonoUI.Tooltip(button)]).size
    stop()
  })
  expect(await page.evaluate(() => window.instances)).toBe(1)
  await expect(page.locator('.mono-tooltip')).toHaveCount(0)
})

test('native dialog restores focus, emits a value, respects canceled opens and Escape', async ({
  page,
}) => {
  await open(page, 'dialog')
  const trigger = page.locator('[data-mono-open]')
  const modal = page.getByRole('dialog')
  await page.evaluate(() => {
    const dialog = document.querySelector('dialog')
    dialog.addEventListener('mono:beforeopen', (e) => e.preventDefault(), { once: true })
  })
  await trigger.click()
  await expect(modal).toHaveCount(0)
  await trigger.click()
  await expect(modal).toBeVisible()
  await expect(modal.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.press('Enter')
  await page.locator('[value=apply]').click()
  await expect(page.locator('output')).toHaveText('Changes applied.')
  await expect(trigger).toBeFocused()
  await page.evaluate(() => new MonoUI.Dialog(document.querySelector('dialog')).open())
  await expect(modal).toBeVisible()
  await page.evaluate(() => MonoUI.dispose())
  await expect(modal).toHaveCount(0)
})

test('tabs skip disabled options, mirror in RTL and restore a single tab stop', async ({ page }) => {
  await open(page, 'tabs')
  const tabs = page.getByRole('tab')
  await tabs.first().press('ArrowRight')
  await expect(page.getByRole('tabpanel')).toContainText('editor access')
  await tabs.nth(1).press('ArrowRight')
  await expect(tabs.first()).toBeFocused()
  await page.evaluate(() => {
    const item = document.querySelector('[role=tab]:disabled')
    item.disabled = false
    document.documentElement.dir = 'rtl'
  })
  await tabs.first().press('ArrowRight')
  await expect(tabs.nth(2)).toBeFocused()
  await expect(page.locator('[role=tab][tabindex="0"]')).toHaveCount(1)
  await tabs.nth(2).press('Home')
  await expect(tabs.first()).toBeFocused()
})

test('searchable select retains its native value and labels, supports keyboard and cleanup', async ({
  page,
}) => {
  await open(page, 'searchable-select')
  const input = page.getByRole('combobox', { name: 'City' })
  await input.fill('ca')
  await expect(page.getByRole('option')).toHaveText(['Cairo'])
  await input.press('Enter')
  await expect(page.locator('select')).toHaveValue('cai')
  await input.fill('No matches')
  await expect(page.getByRole('status')).toContainText('No matching cities')
  await input.press('Escape')
  await expect(input).toHaveValue('Cairo')
  await input.press('ArrowDown')
  await input.press('Enter')
  await expect(input).toHaveValue('Luxor')
  await input.click()
  await page.getByRole('option', { name: 'Aswan' }).click()
  await expect(input).toHaveValue('Aswan')
  await page.evaluate(() => MonoUI.dispose())
  await expect(page.locator('.mono-combobox')).toHaveCount(0)
  await expect(page.getByLabel('City')).toHaveValue('asw')
})

test('validation uses native constraints and clears stale errors', async ({ page }) => {
  await open(page, 'validation')
  const email = page.locator('input')
  await page.locator('button[type=submit]').click()
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('.mono-error')).not.toBeEmpty()
  await email.fill('reader@example.com')
  await expect(email).not.toHaveAttribute('aria-invalid', 'true')
  await email.press('Enter')
  await expect(page.locator('output')).toHaveText('Valid email format.')
  await page.locator('button[type=reset]').click()
  await expect(page.locator('.mono-error')).toBeEmpty()
})

test('menus, context menus and popovers manage focus and close on outside actions', async ({
  page,
}) => {
  await open(page, 'menu')
  const trigger = page.locator('[data-mono-menu]')
  await trigger.press('ArrowUp')
  await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.locator('output')).toContainText('Rename')
  await expect(trigger).toBeFocused()
  await open(page, 'context-menu')
  await page.locator('[data-mono-context]').click({ button: 'right' })
  await expect(page.getByRole('menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-mono-context]')).toBeFocused()
  await open(page, 'popover')
  await page.locator('[data-mono-popover]').click()
  await expect(page.locator('.mono-popover')).toBeVisible()
  await page.mouse.click(2, 2)
  await expect(page.locator('.mono-popover')).not.toBeVisible()
})

test('tooltip and snackbar remain optional and clean up on unmount', async ({ page }) => {
  await open(page, 'tooltip')
  await page.locator('button').focus()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  await expect(page.locator('button')).toBeFocused()
  await open(page, 'snackbar')
  await page.locator('#archive').click()
  await expect(page.locator('#undo')).toBeVisible()
  await page.locator('#undo button').click()
  await expect(page.locator('#undo')).not.toBeVisible()
  await expect(page.locator('#archive')).toBeFocused()
  await open(page, 'toast')
  await page.evaluate(() =>
    new MonoUI.Snackbar(document.querySelector('.mono-toast')).show('Done', 100),
  )
  await expect(page.locator('.mono-toast')).toHaveText('Done')
  await expect(page.locator('.mono-toast')).not.toBeVisible()
})

test('tree, sorted table and command palette support keyboard selection', async ({ page }) => {
  await open(page, 'tree-view')
  const first = page.getByRole('treeitem').first()
  await first.press('ArrowLeft')
  await expect(first).toHaveAttribute('aria-expanded', 'false')
  await first.press('ArrowRight')
  await first.press('ArrowRight')
  await page.keyboard.press('Space')
  await expect(page.locator('[aria-selected=true]')).toHaveText('Agenda.txt')
  await open(page, 'interactive-table')
  const header = page.locator('th').last()
  await header.locator('button').click()
  await expect(header).toHaveAttribute('aria-sort', 'ascending')
  await expect(page.locator('tbody td').first()).toHaveText('Layout')
  await header.locator('button').press('Enter')
  await expect(page.locator('tbody td').first()).toHaveText('Accessibility')
  await open(page, 'command-palette')
  await page.locator('[data-mono-open]').click()
  await page.locator('input[type=search]').fill('comfort')
  await page.keyboard.press('Enter')
  await expect(page.locator('body')).toHaveAttribute('data-mono-density', 'comfortable')
  await expect(page.locator('dialog')).not.toBeVisible()
})

test('split panes respond to drag, keyboard, collapse and RTL', async ({ page }) => {
  await open(page, 'split-pane')
  const separator = page.getByRole('separator')
  await separator.press('ArrowRight')
  await expect(separator).toHaveAttribute('aria-valuenow', '40')
  await separator.press('Enter')
  await expect(separator).toHaveAttribute('aria-valuenow', '0')
  await separator.press('Enter')
  await expect(separator).toHaveAttribute('aria-valuenow', '40')
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  await separator.press('ArrowRight')
  await expect(separator).toHaveAttribute('aria-valuenow', '35')
  const { x, y } = await separator.boundingBox()
  await page.mouse.move(x + 5, y + 20)
  await page.mouse.down()
  await page.mouse.move(x - 120, y + 20, { steps: 4 })
  await page.mouse.up()
  expect(Number(await separator.getAttribute('aria-valuenow'))).toBeGreaterThan(35)
})
