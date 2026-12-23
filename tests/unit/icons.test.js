import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
import { iconCSS } from '../../tools/icons.js'

const read = (name) => readFileSync('dist/icons/' + name)
const catalog = JSON.parse(read('catalog.json'))
const root = JSON.parse(readFileSync('dist/package.json'))

it('ships only the three requested collections with separate, locally resolvable entries', async () => {
  expect(catalog.map((group) => [group.slug, group.count])).toEqual([
    ['material', 2234],
    ['blueprint', 706],
    ['glyphicons', 265],
  ])
  expect(root.files).toContain('icons')
  expect(root.exports['./icons/*']).toBe('./icons/*/index.css')
  expect(root.exports['./icons/catalog.json']).toBe('./icons/catalog.json')
  for (const set of catalog) {
    const folder = set.slug + '/'
    const { outputFiles } = await build({
      entryPoints: ['dist/icons/' + folder + 'index.css'],
      bundle: true,
      write: false,
      loader: { '.woff2': 'file' },
      outdir: 'output',
    })
    const files = outputFiles.filter((file) => file.path.endsWith('.woff2'))
    expect(files).toHaveLength(1)
    expect(Buffer.from(files[0].contents).equals(read(folder + 'icons.woff2'))).toBe(true)
    expect(read('NOTICE.md').toString()).toContain(folder + 'LICENSE.txt')
    expect(read(folder + 'LICENSE.txt').toString()).toMatch(
      set.license === 'MIT' ? /MIT License/i : /Apache License\s+Version 2\.0/,
    )
  }
})

it('keeps every original identifier, vector and font file in sync with the source lock', () => {
  const { sha256 } = JSON.parse(read('sources.json'))
  for (const [path, hash] of Object.entries(sha256)) {
    expect(createHash('sha256').update(read(path)).digest('hex')).toBe(hash)
  }
  for (const set of catalog) {
    const folder = set.slug + '/'
    const entries = JSON.parse(read(folder + 'names.json'))
    const names = entries.map(([name]) => name)
    expect(new Set(names).size).toBe(set.count)
    expect(names).toContain('search')
    expect(
      read(folder + 'icons.woff2')
        .subarray(0, 4)
        .toString(),
    ).toBe('wOF2')
    expect(read(folder + 'index.css').toString()).toBe(iconCSS(set, entries))
    if (!set.viewBox) {
      expect(sha256[folder + 'paths.json']).toBeUndefined()
      continue
    }
    const paths = JSON.parse(read(folder + 'paths.json'))
    expect(Object.keys(paths).sort()).toEqual(names.filter((name) => name !== 'blank').sort())
    expect(
      Object.values(paths).every(
        (row) => row.length && row.every((d) => /^[Mm][0-9a-zA-Z .,+-]+$/.test(d)),
      ),
    ).toBe(true)
  }
})
