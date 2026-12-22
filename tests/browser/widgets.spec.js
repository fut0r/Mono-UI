import { test, expect } from '@playwright/test'

const open = (page, name) => page.goto('/examples/components/' + name + '.html')

test('tree labels exclude descendants and keyboard focus survives structure changes', async ({
  page,
}) => {
  await open(page, 'tree-view')
  const tree = page.getByRole('tree', { name: 'Project files' })
  const docs = tree.getByRole('treeitem', { name: 'Documents', exact: true })
  const agenda = tree.getByRole('treeitem', { name: 'Agenda.txt' })
  const minutes = tree.getByRole('treeitem', { name: 'Minutes.txt' })
  await expect(docs).toHaveAccessibleName('Documents')
  await expect(tree.getByRole('treeitem', { expanded: true })).toHaveCount(1)
  await docs.press('ArrowUp')
  await expect(docs).toBeFocused()
  await docs.press('ArrowRight')
  await expect(agenda).toBeFocused()
  await tree.evaluate((el) => {
    const item = el.querySelector('[role=group] > :last-child')
    item.insertAdjacentHTML(
      'afterend',
      '<li role="treeitem" aria-disabled="true"><span>Budget.txt</span></li>',
    )
    new MonoUI.Tree(el).refresh()
  })
  await expect(tree.locator('[tabindex="0"]')).toHaveCount(1)
  await expect(agenda).toHaveAttribute('tabindex', '0')
  await page.keyboard.press('m')
  await expect(minutes).toBeFocused()
  await page.keyboard.press('Space')
  await expect(tree.getByRole('treeitem', { selected: true })).toHaveAccessibleName('Minutes.txt')
  await page.keyboard.press('ArrowDown')
  const images = tree.getByRole('treeitem', { name: 'Images' })
  await expect(images).toBeFocused()
  await tree.evaluate((el) => (el.dir = 'rtl'))
  await images.press('ArrowLeft')
  await images.press('ArrowLeft')
  await expect(tree.getByRole('treeitem', { name: 'Cover.png' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(images).toBeFocused()
})

test('command palette respects hidden commands, input composition, cancellation and focus return', async ({
  page,
}) => {
  await open(page, 'command-palette')
  const trigger = page.getByRole('button', { name: 'Find a command' })
  const dialog = page.getByRole('dialog', { name: 'Commands' })
  await page.locator('[data-mono-command="standard"]').evaluate((button) => (button.hidden = true))
  await trigger.click()
  const search = dialog.getByRole('searchbox', { name: 'Filter commands' })
  await expect(search).toBeFocused()
  await search.fill('standard')
  await expect(dialog.getByRole('status')).toHaveText('No matching commands.')
  await search.fill('compact')
  await search.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true })
  await expect(dialog).toBeVisible()
  await dialog.evaluate((el) =>
    el.addEventListener('mono:command', (e) => e.preventDefault(), { once: true }),
  )
  await search.press('Enter')
  await expect(dialog).toBeVisible()
  await search.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await expect(search).toHaveValue('')
  await search.press('ArrowUp')
  await expect(dialog.getByRole('button', { name: 'Use comfortable density' })).toBeFocused()
  await search.fill('compact')
  await dialog.evaluate((el) => MonoUI.dispose(el))
  await expect(trigger).toBeFocused()
  await trigger.click()
  await expect(dialog.getByRole('button', { name: 'Use comfortable density' })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Use standard density' })).toHaveCount(0)
})

test('nested split panes expose independent values and exclude collapsed content from tab order', async ({
  page,
}) => {
  await open(page, 'split-pane')
  const pane = page.locator('main > .mono-split-pane')
  await pane.evaluate((el) => {
    el.querySelector('aside').innerHTML =
      '<div class="mono-split-pane"><section><button>Draft</button></section><div role="separator" aria-label="Drafts" aria-valuenow="50"></div><p>Details</p></div>'
    MonoUI.init(el)
  })
  const outer = page.getByRole('separator', { name: 'Files' })
  const inner = page.getByRole('separator', { name: 'Drafts' })
  expect((await outer.boundingBox()).width).toBeGreaterThanOrEqual(24)
  await inner.press('ArrowLeft')
  await expect(inner).toHaveAttribute('aria-valuetext', '45%')
  await expect(outer).toHaveAttribute('aria-valuenow', '35')
  await page.getByRole('button', { name: 'Draft' }).focus()
  await pane.evaluate((el) => new MonoUI.SplitPane(el).resize(0))
  await expect(outer).toBeFocused()
  await expect(inner).toHaveCount(0)
  await outer.press('Enter')
  await expect(inner).toHaveAttribute('aria-valuenow', '45')
  await outer.press('End')
  await expect(outer).toHaveAttribute('aria-valuenow', '90')
  await pane.evaluate((el) => MonoUI.dispose(el))
  await outer.press('Home')
  await expect(outer).toHaveAttribute('aria-valuenow', '90')
})

test.describe('touch and non-drag sizing', () => {
  test.use({ hasTouch: true, viewport: { width: 640, height: 600 } })
  test('panel offers both axes via keyboard and touch and respects narrow viewports', async ({
    page,
  }) => {
    await open(page, 'resizable-panel')
    const log = page.getByRole('region', { name: 'Build log' })
    await page.getByRole('button', { name: 'Expand' }).tap()
    await expect(log).toHaveCSS('height', '200px')
    await page.getByRole('button', { name: 'Compact' }).press('Enter')
    await expect(log).toHaveCSS('height', '100px')
    await page.getByRole('button', { name: 'Narrow' }).tap()
    await expect(log).toHaveCSS('width', '240px')
    await page.getByRole('button', { name: 'Full width' }).press('Space')
    expect((await log.boundingBox()).width).toBeGreaterThan(240)
    await page.setViewportSize({ width: 320, height: 600 })
    expect((await log.boundingBox()).width).toBeLessThanOrEqual(320)
  })
})
