import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const source = JSON.parse(readFileSync('packages/fonts/sources.json', 'utf8'))
const files = Object.entries(source).flatMap(([slug, { files }]) =>
  Object.keys(files)
    .filter((name) => name.endsWith('.woff2'))
    .map((name) => '/fonts/' + slug + '/' + name),
)

test('the browser decodes every distributed WOFF2, including uncommon scripts', async ({ page }) => {
  await page.goto('/examples/')
  const errors = await page.evaluate(async (urls) => {
    const errors = []
    for (let i = 0; i < urls.length; i += 12) {
      await Promise.all(
        urls.slice(i, i + 12).map(async (url) => {
          const face = new FontFace('TestFace', 'url(' + url + ') format("woff2")')
          try {
            await face.load()
          } catch {
            errors.push(url)
          }
        }),
      )
    }
    return errors
  }, files)
  expect(files.length).toBe(89)
  expect(errors).toEqual([])
})
