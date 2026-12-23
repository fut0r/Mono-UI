import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'

test('Arabic table variation, density and edited code travel together to the ZIP', async ({ page }) => {
  await page.goto('/ar/components/interactive-table/')
  const frame = page.frameLocator('#result')
  await expect(frame.getByRole('caption')).toHaveText('مقاعد الورشة')
  await frame.getByRole('button', { name: 'المتاح' }).click()
  await expect(frame.locator('tbody tr:first-child td:last-child')).toHaveText('4')
  await page.selectOption('#preview-density', 'compact')
  await page.locator('#apply-variation').click()
  const css = page.locator('[data-panel=css] .cm-content')
  await expect(css).toContainText('--mono-table-padding: 4px 12px')
  await expect(frame.locator('td').first()).toHaveCSS('padding-block-start', '4px')
  await page.locator('#apply-variation').click()
  expect((await css.innerText()).match(/--mono-table-padding/g)).toHaveLength(1)
  const download = page.waitForEvent('download')
  await page.click('#save-example')
  const archive = unzipSync(readFileSync(await (await download).path()))
  const html = strFromU8(archive['index.html'])
  expect(html).toContain('data-mono-density="compact"')
  expect(html).toContain('مقاعد الورشة')
  expect(html).toContain('--mono-table-padding: 4px 12px')
  await page.click('#reset-example')
  await expect(page.locator('#preview-density')).toHaveValue('standard')
  await expect(css).not.toContainText('--mono-table-padding')
})

test('a keyboard run keeps the preview opaque and its result inside the frame', async ({ page }) => {
  await page.goto('/playground/?example=button')
  await page.click('button[data-language=js]')
  const field = page.locator('[data-panel=js] .cm-content')
  await field.press('ControlOrMeta+a')
  await page.keyboard.insertText(`let result = 'readable'
try { void parent.document.title } catch { result = 'isolated' }
document.body.textContent = result`)
  await field.press('ControlOrMeta+Enter')
  const frame = page.frameLocator('#result')
  await expect(frame.locator('body')).toHaveText('isolated')
  await expect(page.locator('h1')).toHaveText('Playground')
  await expect(frame.locator('meta[http-equiv=Content-Security-Policy]')).toHaveAttribute(
    'content',
    /connect-src 'none'/,
  )
})
