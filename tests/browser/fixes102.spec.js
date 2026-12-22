import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

async function mount(page, html) {
  await page.goto('/examples/components/button.html')
  await page.evaluate((markup) => {
    MonoUI.dispose(document)
    document.querySelector('main').innerHTML = markup
    MonoUI.init(document)
  }, html)
}

test('conditional searchable selects follow visibility and restore the native field on disposal', async ({
  page,
}) => {
  await mount(
    page,
    `<form>
       <input aria-label="Before">
       <label for="town">Town</label>
       <select id="town" name="town" hidden data-mono-searchable style="display:inline-block!important">
         <option value="uk">London</option><option value="eg">القاهرة</option>
       </select>
       <input aria-label="After">
     </form>`,
  )
  const native = page.locator('select')
  const field = page.locator('.mono-combobox input')
  const before = page.getByRole('textbox', { name: 'Before' })
  const after = page.getByRole('textbox', { name: 'After' })
  await native.evaluate((select) => new MonoUI.SearchSelect(select).open())
  await expect(field).toBeHidden()
  await expect(field).toHaveAttribute('aria-expanded', 'false')
  await before.press('Tab')
  await expect(after).toBeFocused()

  await native.evaluate((select) => select.removeAttribute('hidden'))
  await expect(native).toBeHidden()
  await expect(page.getByRole('combobox', { name: 'Town' })).toBeVisible()
  await before.press('Tab')
  await expect(field).toBeFocused()
  await field.press('ArrowDown')
  await expect(page.getByRole('listbox')).toBeVisible()
  await native.evaluate((select) => select.setAttribute('hidden', ''))
  await expect(field).toBeHidden()
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(field).toHaveAttribute('aria-expanded', 'false')
  await expect(field).not.toHaveAttribute('aria-activedescendant')

  await native.evaluate((select) => {
    select.hidden = false
    select.tabIndex = -1
  })
  await expect(field).toHaveAttribute('tabindex', '-1')
  await before.press('Tab')
  await expect(after).toBeFocused()
  await page.locator('label').click()
  await expect(field).toBeFocused()
  await field.fill('القاهرة')
  await field.press('Enter')
  await expect(native).toHaveValue('eg')
  expect(await native.evaluate((select) => new FormData(select.form).get('town'))).toBe('eg')
  await field.press('ArrowUp')
  await native.evaluate((select) => MonoUI.dispose(select))
  await expect(page.locator('.mono-combobox')).toHaveCount(0)
  await expect(page.locator('label')).toHaveAttribute('for', 'town')
  await expect(native).toBeVisible()
  expect(await native.evaluate((select) => select.style.getPropertyPriority('display'))).toBe(
    'important',
  )
  await expect(native).toHaveCSS('display', 'inline-block')
})

test('expanded trees keep distinct names and navigable groups in both directions', async ({ page }) => {
  await page.goto('/examples/components/tree-view.html')
  const tree = page.getByRole('tree')
  const parent = tree.getByRole('treeitem', { name: 'Documents', exact: true, expanded: true })
  const child = parent.getByRole('group').getByRole('treeitem', { name: 'Agenda.txt', exact: true })
  await parent.press('ArrowRight')
  await expect(child).toBeFocused()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations).toEqual([])

  await tree.evaluate((root) => {
    root.dir = 'rtl'
    root.lang = 'ar'
    root.querySelector('[role=treeitem] > span').textContent = 'المستندات'
    root.querySelector('[role=group] [role=treeitem] > span').textContent = 'جدول الأعمال'
  })
  const folder = tree.getByRole('treeitem', { name: 'المستندات', exact: true })
  const file = folder.getByRole('group').getByRole('treeitem', { name: 'جدول الأعمال', exact: true })
  await file.press('ArrowRight')
  await expect(folder).toBeFocused()
  await folder.press('ArrowRight')
  await expect(file).toBeHidden()
  await folder.press('ArrowLeft')
  await folder.press('ArrowLeft')
  await expect(file).toBeFocused()
})

test('a shared menu dispatches the command and restores focus only to its opening button', async ({
  page,
}) => {
  await mount(
    page,
    `<button data-mono-menu="files">Draft</button>
     <button data-mono-menu="files">Invoice</button>
     <div class="mono-menu" id="files" hidden aria-label="File actions">
       <button role="menuitem">Rename</button>
     </div>
     <output></output>`,
  )
  await page.evaluate(() => {
    document.addEventListener('mono:select', (event) => {
      document.querySelector('output').value +=
        event.target.textContent + ' ' + event.detail.item.textContent
    })
  })
  const trigger = page.getByRole('button', { name: 'Invoice' })
  await trigger.press('Enter')
  await expect(page.getByRole('button', { name: 'Draft' })).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('menuitem')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('output')).toHaveText('Invoice Rename')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})
