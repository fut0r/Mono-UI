// Run after building the current release and before archiving the production site.
// Use only the published archives, never an entire former output directory.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const source = process.argv[2]
if (!source) throw new Error('Supply the path to the archived 1.0.0 release directory.')
const expected = {
  'arabdev-mono-ui-1.0.0.tgz': '2d5383b619426490e52db97ef87364cbeb64099cff18a621ab44c2011cb823f6',
  'mono-ui-1.0.0-source.zip': '1796abd3aaab77ee711547391d9982baa1df026e085bb92ca9433a940269309b',
  'mono-ui-1.0.0.zip': '65f520bcac6bfb7bb4a14aa369d70483c59bcaf364fd2587bb3694d048118a9e',
}
const files = Object.entries(expected).map(([name, digest]) => {
  const bytes = readFileSync(join(source, name))
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    digest,
    'Archived file changed: ' + name,
  )
  return [name, bytes]
})
for (const [name, bytes] of files) writeFileSync(join('site/downloads', name), bytes)
writeFileSync(
  'site/downloads/mono-ui-1.0.0-SHA256SUMS.txt',
  Object.entries(expected)
    .map(([name, digest]) => digest + '  ' + name + '\n')
    .join(''),
)
console.log('Verified and retained the three original 1.0.0 archives and versioned checksums.')
