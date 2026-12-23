import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { localize } from '../../apps/docs/localize.js'
import {
  library,
  scalePage,
  usage,
  pairings,
  tokenPage,
  utilityPage,
  licenses,
} from '../../apps/docs/pages.js'

const catalog = JSON.parse(readFileSync('packages/fonts/catalog.json'))
const pages = {
  typography: library(catalog),
  scale: scalePage(),
  usage: usage(),
  pairings: pairings(catalog),
  tokens: tokenPage(),
  utilities: utilityPage(),
  licenses: licenses(catalog),
}
const samples = (html) => [...html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/g)].map((match) => match[1])
const links = (html) => [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1])

it('retains source examples, license links and identifiers across Arabic typography pages', () => {
  for (const [slug, html] of Object.entries(pages)) {
    const localized = localize('/' + slug + '/', html)
    expect(localized).toMatch(/\p{Script=Arabic}/u)
    expect(samples(localized)).toEqual(samples(html))
    expect(links(localized)).toEqual(links(html))
    expect(localized).not.toMatch(/aria-label="(Copy code|Download |Preview |Reset |Inspect )/)
    if (samples(html).length) expect(localized).toContain('<pre dir="ltr"')
  }
  for (const { attribution } of catalog)
    expect(localize('/licenses/', pages.licenses)).toContain(attribution)
})

it('translates gallery labels and preserves Latin preview direction and variable ranges', () => {
  const gallery = localize('/typography/', pages.typography)
  expect(gallery).toContain('aria-label="نص المعاينة"')
  expect(gallery).toContain('عادي 400')
  expect(gallery).toContain('متغيّر <bdi dir="ltr">100–900</bdi>')
  expect(gallery).toContain('mono-font-roboto" lang="en" dir="auto"')
  expect(gallery).toContain('mono-font-tajawal" lang="ar" dir="rtl"')
  expect(gallery).toContain('تصميم Christian Robertson')
})
