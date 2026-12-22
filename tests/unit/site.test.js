import { it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { scale, tokens } from '../../packages/core/src/index.js'

const files = new Set(
  readdirSync('site', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).replaceAll('\\', '/').slice('site'.length)),
)
const cache = new Map()
function read(name) {
  const key = join('site', name)
  if (!cache.has(key)) cache.set(key, readFileSync(key, 'utf8'))
  return cache.get(key)
}
const catalog = JSON.parse(read('fonts/catalog.json'))
const base = new URL(process.env.MONO_UI_ORIGIN || 'https://mono-ui.arabdev.site/')
it('resolves local links, search destinations, imports and downloads in the built site', () => {
  const urls = new Set()
  for (const page of files) {
    if (!page.endsWith('.html')) continue
    const path = new URL(page, base)
    const html = read(page)
    for (const [, href] of html.matchAll(
      /<(?:a|link|script|img|iframe)\b[^>]*?\b(?:href|src)="([^"]+)"/g,
    )) {
      urls.add(new URL(href, path).href)
    }
  }
  for (const [, href] of [...JSON.parse(read('search.json')), ...JSON.parse(read('search-ar.json'))])
    urls.add(new URL(href, base).href)
  for (const address of urls) {
    const url = new URL(address)
    if (url.origin !== base.origin) continue
    const path = url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')
    expect(files.has(path), address).toBe(true)
    if (url.hash) expect(read(path)).toContain('id="' + url.hash.slice(1) + '"')
    if (url.searchParams.has('family'))
      expect(read(path)).toContain('id="font-' + url.searchParams.get('family') + '"')
  }
  expect(urls.size).toBeGreaterThan(300)
}, 30000)

it('uses matching catalog, tokens and role selectors from the current distribution', () => {
  const page = read('typography/index.html')
  const css = read('css/mono.css')
  const utilities = read('css/utilities.css')
  const examples =
    read('usage/index.html') + read('pairings/index.html') + read('installation/index.html')
  for (const { slug, licenseFile, name } of catalog) {
    expect(page).toContain('data-open="' + slug + '"')
    expect(page).toContain('/fonts/' + slug + '/' + licenseFile)
    expect(page).toContain('@arabdev/mono-ui/fonts/' + slug)
    expect(utilities).toContain('.mono-font-' + slug + ' ')
    expect(utilities).toContain(name)
  }
  for (const [, list] of examples.matchAll(/class="([^"]+)"/g)) {
    for (const name of list.split(' ').filter((c) => c.startsWith('mono-')))
      expect(css + utilities).toContain('.' + name)
  }
  for (const role of scale) expect(read('scale/index.html')).toContain('class="mono-' + role.slug + '"')
  expect(JSON.parse(read('tokens.json'))).toEqual(tokens)
  for (const key of Object.keys(tokens)) expect(read('tokens/index.html')).toContain(key)
})
