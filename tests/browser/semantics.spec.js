import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const open = (page, slug) => page.goto('/examples/components/' + slug + '.html')

test('sort indicators preserve column names and keyboard focus', async ({ page }) => {
  await open(page, 'interactive-table')
  const table = page.getByRole('table', { name: 'Workshop seats' })
  const button = table.getByRole('button', { name: 'Session', exact: true })
  for (const direction of ['ascending', 'descending']) {
    await button.press('Enter')
    await expect(table.getByRole('columnheader', { name: 'Session', exact: true })).toHaveAttribute(
      'aria-sort',
      direction,
    )
    await expect(button).toBeFocused()
    await expect(table.locator('[aria-sort]')).toHaveCount(1)
  }
  await table.getByRole('button', { name: 'Available', exact: true }).press('Space')
  await expect(table.locator('[aria-sort]')).toHaveAccessibleName('Available')
  await expect(table.getByRole('columnheader', { name: 'Session' })).not.toHaveAttribute(
    'aria-sort',
    /.+/,
  )
})

test('sliders expose units and chips show a non-color pressed cue', async ({ page }) => {
  await open(page, 'slider')
  const zoom = page.getByRole('slider', { name: 'Zoom' })
  for (const [key, value] of [
    ['ArrowUp', '110%'],
    ['Home', '50%'],
    ['End', '200%'],
  ]) {
    await zoom.press(key)
    await expect(zoom).toHaveAttribute('aria-valuetext', value)
    await expect(page.locator('output')).toHaveText(value)
  }
  await open(page, 'chip')
  const group = page.getByRole('group', { name: 'Topics' })
  const research = group.getByRole('button', { name: 'Research' })
  await research.press('Space')
  await expect(group.getByRole('button', { pressed: true })).toHaveCount(2)
  await expect(research).toHaveCSS('text-decoration-line', 'underline')
  await research.press('Enter')
  await expect(group.getByRole('button', { pressed: true })).toHaveCount(1)
  await expect(research).toHaveCSS('text-decoration-line', 'none')
})

test('keyboard users receive a named validation error and a distinct focus outline', async ({
  page,
}) => {
  await open(page, 'validation')
  const email = page.getByRole('textbox', { name: 'Email address' })
  const error = page.locator('#email-error')
  await expect(error).toHaveAttribute('aria-live', 'polite')
  await expect(error).not.toHaveCSS('display', 'none')
  await email.press('Enter')
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await expect(email).toBeFocused()
  await expect(email).toHaveCSS('outline-style', 'solid')
  await expect(error).not.toBeEmpty()
  await expect(email).toHaveAccessibleDescription(await error.textContent())
  await email.fill('editor@example.org')
  await expect(email).toHaveAccessibleDescription('')
  await expect(error).toBeEmpty()
})

test('selected examples retain accessible semantics in all five themes', async ({ page }) => {
  test.setTimeout(90000)
  for (const [theme, slug] of [
    ['classic', 'searchable-select'],
    ['professional', 'pagination'],
    ['minimal', 'switch'],
    ['dark', 'tabs'],
    ['contrast', 'chip'],
  ]) {
    await open(page, slug)
    await page.evaluate((name) => (document.documentElement.dataset.monoTheme = name), theme)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    if (slug === 'searchable-select') {
      const city = page.getByRole('combobox', { name: 'City' })
      await city.press('ArrowDown')
      await expect(city).toHaveAttribute('aria-expanded', 'true')
      const active = await city.getAttribute('aria-activedescendant')
      await expect(page.getByRole('option', { name: 'Cairo' })).toHaveAttribute('id', active)
    }
    if (slug === 'pagination') {
      const next = page.getByRole('button', { name: 'Page 2' })
      await next.press('Space')
      await expect(next).toHaveAttribute('aria-current', 'page')
      await expect(page.getByRole('status')).toHaveText('Records 11 to 20 of 30')
    }
    if (slug === 'switch') {
      const toggle = page.getByRole('switch', { name: 'Desktop notifications' })
      await toggle.press('Space')
      await expect(toggle).not.toBeChecked()
    }
    if (slug === 'tabs') {
      await page.getByRole('tab', { selected: true }).press('ArrowRight')
      await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Access')
    }
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(
      violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      theme + ' ' + slug,
    ).toEqual([])
  }
})
