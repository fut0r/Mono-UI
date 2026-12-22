// Offline verification of each locked font, license, import and catalog entry.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../packages/fonts/', import.meta.url))
const catalog = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8'))
const sources = JSON.parse(readFileSync(join(root, 'sources.json'), 'utf8'))
const notices = readFileSync(new URL('../../THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8')
assert.equal(catalog.length, 12)
assert.deepEqual(
  catalog.map((face) => face.slug),
  Object.keys(sources),
)
let count = 0
let total = 0

for (const face of catalog) {
  const { slug, name, variable, weights, subsets, licenseFile, license, source } = face
  const directory = join(root, slug)
  const { files, release, css } = sources[slug]
  const query = new URL(css)
  const spec = variable ? weights[0] + '..' + weights.at(-1) : weights.join(';')
  assert.equal(query.origin, 'https://fonts.googleapis.com')
  assert.equal(query.searchParams.get('family'), name + ':wght@' + spec)
  assert.equal(query.searchParams.get('display'), 'swap')
  assert.ok(files[licenseFile], 'Untracked license for ' + name)
  assert.deepEqual(readdirSync(directory).sort(), ['index.css', ...Object.keys(files)].sort())
  for (const value of [
    source,
    face.attribution,
    face.designer,
    face.version,
    slug + '/' + licenseFile,
  ]) {
    assert.ok(notices.includes(value), 'Missing notice for ' + name + ' ' + value)
  }
  for (const [file, { url, sha256 }] of Object.entries(files)) {
    const bytes = readFileSync(join(directory, file))
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, slug + '/' + file)
    if (file.endsWith('.woff2')) {
      assert.ok(
        url.startsWith('https://fonts.gstatic.com/s/' + slug.replaceAll('-', '') + '/' + release + '/'),
      )
      assert.equal(bytes.toString('ascii', 0, 4), 'wOF2')
      assert.equal(bytes.readUInt32BE(8), bytes.length)
      count++
      total += bytes.length
    } else {
      const repo = source.replace(
        'github.com/google/fonts/tree/',
        'raw.githubusercontent.com/google/fonts/',
      )
      assert.equal(url, repo + '/' + file)
    }
  }

  const sheet = readFileSync(join(directory, 'index.css'), 'utf8')
  assert.ok(sheet.includes(face.attribution) && sheet.includes(license))
  assert.doesNotMatch(sheet, /@import|url\((?!\.\/)/)
  const faces = [...sheet.matchAll(/\/\* ([a-z-]+) \*\/\s*@font-face\s*\{([^}]+)\}/g)]
  const remaining = new Set(Object.keys(files).filter((file) => file.endsWith('.woff2')))
  assert.equal(remaining.size, subsets.length * (variable ? 1 : weights.length))
  assert.equal(faces.length, sheet.match(/@font-face/g).length)
  for (const [, subset, rules] of faces) {
    assert.ok(subsets.includes(subset))
    assert.ok(rules.includes("font-family: '" + name + "';"))
    assert.match(rules, /font-style: normal;/)
    assert.match(rules, /font-display: swap;/)
    assert.match(rules, /unicode-range: U\+[A-F0-9]+/)
    const weight = rules.match(/font-weight: ([\d ]+);/)[1]
    if (variable) assert.equal(weight, weights[0] + ' ' + weights.at(-1))
    else assert.ok(weights.includes(Number(weight)))
    const filename = variable ? subset + '.woff2' : subset + '-' + weight + '.woff2'
    assert.ok(rules.includes('src: url(./' + filename + ") format('woff2');"))
    assert.ok(remaining.delete(filename), 'Missing or duplicate source ' + filename)
  }
  assert.equal(remaining.size, 0, 'Unreferenced font file in ' + slug)
}

console.log(
  'Verified %d families, %d WOFF2 files (%d bytes) and all license files.',
  catalog.length,
  count,
  total,
)
