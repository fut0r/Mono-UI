import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { unzipSync } from 'fflate'
import { archiveBytes } from './zip.js'
import assert from 'node:assert/strict'

const { version } = JSON.parse(readFileSync('package.json'))
const filename =
  'mono-ui-' + version + (process.argv.includes('--docs') ? '-docs-site.zip' : '-site.zip')
const entries = {}
for (const item of readdirSync('site', { recursive: true, withFileTypes: true })) {
  if (item.isDirectory()) continue
  assert.ok(item.isFile())
  const path = item.parentPath.replaceAll('\\', '/').slice(4) + '/' + item.name
  entries[path.slice(1)] = readFileSync('site' + path)
}
for (const key of [
  'index.html',
  'ar/index.html',
  '404.html',
  'downloads/mono-ui-' + version + '.zip',
  'editor-licenses.txt',
  'robots.txt',
])
  assert.ok(entries[key], key)
const zip = archiveBytes(entries, { level: 3 })
const check = unzipSync(zip)
for (const [file, contents] of Object.entries(entries)) assert.ok(contents.equals(check[file]), file)
mkdirSync('artifacts', { recursive: true })
writeFileSync('artifacts/' + filename, zip)
writeFileSync(
  'artifacts/' + filename + '.sha256',
  createHash('sha256').update(zip).digest('hex') + '  ' + filename + '\n',
)
console.log(filename, Object.keys(entries).length, 'files verified,', zip.length, 'bytes')
