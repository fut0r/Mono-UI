// Run after building the current release and before archiving the production site.
// Use only the published archives, never an entire former output directory.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

for (const [version, source] of [
  ['1.0.0', process.argv[2]],
  ['1.0.1', process.argv[3]],
]) {
  if (!source) throw new Error('Supply the path to the archived ' + version + ' release directory.')
  const expected =
    version === '1.0.1'
      ? {
          'arabdev-mono-ui-1.0.1.tgz':
            '3c67b101068c9d169583cb215c879ea5eb56d8b9994391866d0102336600ebcc',
          'mono-ui-1.0.1-source.zip':
            '6434980744969240078da8c33d5b7a1646831946bda8375478eef33d4d72f0bf',
          'mono-ui-1.0.1.zip': '45c746dd475403db5dfe158da902b8f5b413c6f2800fd399d1e4374adb06c9c1',
        }
      : {
          'arabdev-mono-ui-1.0.0.tgz':
            '2d5383b619426490e52db97ef87364cbeb64099cff18a621ab44c2011cb823f6',
          'mono-ui-1.0.0-source.zip':
            '1796abd3aaab77ee711547391d9982baa1df026e085bb92ca9433a940269309b',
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
    'site/downloads/mono-ui-' + version + '-SHA256SUMS.txt',
    Object.entries(expected)
      .map(([name, digest]) => digest + '  ' + name + '\n')
      .join(''),
  )
  console.log(
    'Verified and retained the three original ' + version + ' archives and versioned checksums.',
  )
}
