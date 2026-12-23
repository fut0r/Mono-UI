import { expect, test } from '@playwright/test'

// Use the distributed standalone script and styles even for multi-instance
// fixtures that are more involved than the examples in a single guide.
async function mount(page, html) {
  await page.goto('/examples/components/button.html')
  await page.evaluate((markup) => {
    MonoUI.dispose(document)
    document.body.innerHTML = markup
    MonoUI.init(document)
  }, html)
}

test('a shared context menu acts only on its invoking row', async ({ page }) => {
  await mount(
    page,
    `
    <button data-mono-context="files">Draft</button>
    <button data-mono-context="files">Invoice</button>
    <div class="mono-menu" id="files" hidden aria-label="File actions">
      <div hidden><button role="menuitem">Locked</button></div>
      <button role="menuitem">Rename</button><button role="menuitem">Print</button>
    </div>
    <output></output>`,
  )
  await page.evaluate(() => {
    document.addEventListener('mono:select', (e) => {
      document.querySelector('output').value += e.target.textContent + ' ' + e.detail.item.textContent
    })
  })
  const trigger = page.getByRole('button', { name: 'Invoice' })
  await trigger.press('Shift+F10')
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.locator('output')).toHaveText('Invoice Print')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

test('searchable options escape clipping, mirror authored errors and skip unavailable groups', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 500 })
  await mount(
    page,
    `
    <div style="position:fixed;left:20px;right:20px;bottom:12px;overflow:hidden" dir="rtl">
      <label for="town">Town</label>
      <select id="town" data-mono-searchable>
        <optgroup hidden label="Restricted"><option>Rome</option></optgroup>
        <optgroup disabled label="Inactive"><option>Athens</option></optgroup>
        <option value="es">León</option><option value="eg">القَاهِرَة</option>
      </select>
      <p id="issue">Confirm destination</p>
    </div>`,
  )
  const field = page.getByRole('combobox', { name: 'Town' })
  await field.click()
  const options = page.getByRole('option')
  await expect(options).toHaveCount(2)
  expect((await options.first().boundingBox()).y).toBeLessThan((await field.boundingBox()).y)
  await field.fill('القاهرة')
  await expect(options).toHaveCount(1)
  await options.first().click()
  await expect(page.locator('select')).toHaveValue('eg')
  await page.locator('select').evaluate((select) => {
    select.setAttribute('aria-invalid', 'true')
    select.setAttribute('aria-describedby', 'issue')
  })
  await expect(field).toHaveAccessibleDescription('Confirm destination')
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await field.fill('leon')
  await field.press('Enter')
  await expect(page.locator('select')).toHaveValue('es')
  await page.locator('select').evaluate((select) => select.setAttribute('aria-disabled', 'true'))
  await expect(field).toBeDisabled()
  await page.evaluate(() => MonoUI.dispose())
  await expect(page.locator('select')).toBeVisible()
  await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('dense tables sort missing and numeric values predictably and retain focus', async ({ page }) => {
  await mount(
    page,
    `
    <section data-mono-theme="professional" data-mono-density="compact">
      <div class="mono-responsive-table" style="max-height:112px">
        <table class="mono-table mono-bordered mono-sticky" data-mono-table>
          <thead><tr><th scope="col" data-mono-sort="number"><button>Hours</button></th></tr></thead>
          <tbody>
            <tr><td></td></tr><tr><td>10</td></tr><tr><td>2</td></tr>
            <tr><td data-mono-value="11"><button>11 hours</button></td></tr><tr><td>Pending</td></tr>
          </tbody>
        </table>
      </div>
    </section>`,
  )
  const table = page.getByRole('table')
  const values = table.locator('td')
  await table.getByRole('button', { name: 'Hours', exact: true }).press('Enter')
  await expect(values).toHaveText(['2', '10', '11 hours', 'Pending', ''])
  const detail = table.getByRole('button', { name: '11 hours' })
  await detail.focus()
  await table.evaluate((el) => new MonoUI.DataTable(el).sort(0, false))
  await expect(values).toHaveText(['11 hours', '10', '2', 'Pending', ''])
  await expect(detail).toBeFocused()
  await expect(table.locator('thead')).toHaveCSS('position', 'sticky')
  await expect(values.first()).toHaveCSS('border-inline-end-style', 'solid')
  const compact = (await values.last().boundingBox()).height
  await page.locator('section').evaluate((el) => (el.dataset.monoDensity = 'comfortable'))
  expect((await values.last().boundingBox()).height).toBeGreaterThan(compact)
})

test('component tokens retain scope across densities and reject malformed values', async ({ page }) => {
  await mount(
    page,
    `
    <button class="mono-btn mono-raised" hidden>Hidden</button>
    <section class="project" data-mono-theme="dark">
      <button class="mono-btn mono-raised" aria-busy="true" data-mono-press>Save</button>
      <div class="mono-card">Details</div>
    </section>
    <button class="mono-btn mono-raised">Cancel</button>`,
  )
  const css = await page.evaluate(() => {
    document.body.classList.remove('mono-app')
    return MonoUI.createTheme(
      {
        '--mono-btn-radius': '9px',
        '--mono-btn-height': '48px',
        '--mono-card-padding': '4px 8px',
        '--mono-btn-background': '#abcdef',
        '--mono-btn-color': '#000',
      },
      '.project',
    )
  })
  await page.addStyleTag({ content: css })
  await expect(page.getByRole('button')).toHaveCount(2)
  const save = page.getByRole('button', { name: 'Save' })
  await expect(save).toHaveCSS('min-height', '48px')
  await expect(save).toHaveCSS('border-radius', '9px')
  await expect(save).toHaveCSS('background-color', 'rgb(171, 205, 239)')
  await expect(page.locator('.mono-card')).toHaveCSS('padding-inline-start', '8px')
  await expect(page.getByRole('button', { name: 'Cancel' })).not.toHaveCSS('border-radius', '9px')
  await save.press('Space')
  await expect(save).toHaveAttribute('aria-pressed', 'false')
  const rejected = await page.evaluate(() =>
    [
      { '--mono-card-padding': '4px; color: red' },
      { '--mono-field-border': 'url(//example.com)' },
      { '--mono-btn-radius': '-1px' },
      { '--mono-card-shadow': '0 1px 2px #1234567' },
    ].every((data) => {
      try {
        MonoUI.createTheme(data)
        return false
      } catch (error) {
        return error instanceof TypeError
      }
    }),
  )
  expect(rejected).toBe(true)
})

test('tree labels survive node replacement and grouped commands respect hidden ancestors', async ({
  page,
}) => {
  await mount(
    page,
    `
    <ul class="mono-tree mono-guides" role="tree" aria-label="Folders">
      <li role="treeitem" aria-expanded="true"><span>Files</span><ul role="group">
        <li role="treeitem"><span>Pictures</span></li>
      </ul></li>
    </ul>
    <button data-mono-open="commands">Commands</button>
    <dialog class="mono-command-palette mono-dialog" id="commands">
      <input type="search" aria-label="Find a command">
      <div hidden><button data-mono-command="archive">Archive</button></div>
      <button data-mono-command="publish">Publish</button>
      <p role="status" data-mono-empty hidden>No result</p>
    </dialog>`,
  )
  const tree = page.getByRole('tree')
  await tree.evaluate((el) => {
    const label = document.createElement('span')
    label.textContent = 'Working files'
    el.querySelector('span').replaceWith(label)
    new MonoUI.Tree(el).refresh()
  })
  await expect(tree.getByRole('treeitem').first()).toHaveAccessibleName('Working files')
  await page.getByRole('button', { name: 'Commands' }).click()
  const field = page.getByRole('searchbox')
  await field.fill('archive')
  await expect(page.getByRole('status')).toHaveText('No result')
  await field.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await field.fill('')
  await field.press('Enter')
  await expect(page.locator('dialog')).toHaveJSProperty('returnValue', 'publish')
})
