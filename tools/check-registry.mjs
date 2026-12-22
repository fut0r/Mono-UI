// Check the built release against the public registry and the two installation
// examples. Only --promote advances the pin used by subsequent docs builds.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { distribution, hostedAssets, registryVersion } from '../apps/docs/distribution.js'

const args = process.argv.slice(2)
assert.ok(
  !args.length || (args.length === 1 && args[0] === '--promote'),
  'Usage: node tools/check-registry.mjs [--promote]',
)
const { name, version } = JSON.parse(readFileSync('packages/core/package.json'))
assert.equal(name, '@arabdev/mono-ui')
assert.match(version, /^\d+\.\d+\.\d+$/)
const target = distribution(version)
const archive = `release/arabdev-mono-ui-${version}.tgz`
const integrity = (bytes) => 'sha512-' + createHash('sha512').update(bytes).digest('base64')
const expected = integrity(readFileSync(archive))

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
  assert.equal(response.status, 200, `${url} returned HTTP ${response.status}`)
  assert.equal(new URL(response.url).protocol, 'https:')
  return Buffer.from(await response.arrayBuffer())
}

const root = 'https://registry.npmjs.org/@arabdev%2fmono-ui/'
for (const tag of [version, 'latest']) {
  const metadata = JSON.parse(await download(root + tag))
  assert.equal(metadata.name, name)
  assert.equal(metadata.version, version, `Unexpected version for ${tag}`)
  assert.equal(metadata.dist.integrity, expected, 'The registry lists a different package.')
  if (tag === version) {
    const url = new URL(metadata.dist.tarball)
    assert.equal(url.origin, 'https://registry.npmjs.org')
    assert.equal(integrity(await download(url)), expected, 'The npm download differs from the release.')
  }
}
console.log(`Verified ${target.spec}, latest and the npm tarball. ${expected}`)

// Read files from the verified archive itself so a stale dist/ cannot pass.
const assets = [
  ...hostedAssets.map(([path]) => path),
  'fonts/roboto/latin.woff2',
  'fonts/noto-sans-arabic/arabic.woff2',
]
for (const path of assets) {
  const file = execFileSync('tar', ['-xOf', archive, 'package/' + path])
  assert.ok(file.length, 'Empty package asset ' + path)
  await Promise.all(
    Object.values(target.cdn).map(async (base) => {
      const url = base + path
      assert.equal(integrity(await download(url)), integrity(file), 'CDN mismatch for ' + url)
    }),
  )
}
console.log(`Verified ${assets.length} files each on jsDelivr and UNPKG.`)

if (args.includes('--promote') && registryVersion !== version) {
  const file = 'apps/docs/distribution.js'
  const source = readFileSync(file, 'utf8')
  const original = `export const registryVersion = '${registryVersion}'`
  assert.ok(source.includes(original), 'The pin changed during verification.')
  writeFileSync(file, source.replace(original, `export const registryVersion = '${version}'`))
  console.log(`Updated the registry pin to ${version}. Rebuild, test and redeploy the docs.`)
}
