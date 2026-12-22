// Exercise the actual release artifacts from npm run build. No registry or dev
// workspace package is required by the consumer running in the temp directory.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, posix, resolve } from 'node:path'
import { gzipSync, brotliCompressSync } from 'node:zlib'
import { build } from 'esbuild'
import { unzipSync } from 'fflate'
import { components } from '../packages/core/src/ui/catalog.js'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const read = (path) => readFileSync(path)
const manifest = JSON.parse(read('packages/core/package.json'))
const { name, version } = manifest
assert.equal(name, '@arabdev/mono-ui')
assert.equal(manifest.license, 'MIT')
assert.equal(JSON.parse(read('package.json')).version, version)
const lock = JSON.parse(read('package-lock.json'))
assert.equal(lock.version, version)
assert.equal(lock.packages[''].version, version)
const catalog = JSON.parse(read('packages/fonts/catalog.json'))
const release = 'mono-ui-' + version
const tarball = 'arabdev-' + release + '.tgz'
const downloads = 'site/downloads/'
const checksums = read('release/SHA256SUMS.txt').toString().trim().split(/\r?\n/)
const checked = checksums.map((line) => {
  assert.match(line, /^[0-9a-f]{64} {2}[\w.-]+$/)
  const [hash, file] = line.split('  ')
  assert.equal(sha(read('release/' + file)), hash, file)
  assert.equal(sha(read(downloads + file)), hash, 'Download ' + file)
  return file
})
assert.deepEqual([...checked, 'SHA256SUMS.txt'].sort(), readdirSync('release').sort())
assert.deepEqual(read(downloads + 'SHA256SUMS.txt'), read('release/SHA256SUMS.txt'))
assert.ok(checked.includes(tarball) && checked.includes('sizes.json'))

function openZip(file, prefix) {
  const entries = unzipSync(read(file))
  for (const path of Object.keys(entries)) {
    assert.ok(path.startsWith(prefix), 'Wrong archive prefix for ' + path)
    assert.doesNotMatch(path, /\\|:|\/\/|(^|\/)\.{1,2}(\/|$)/)
  }
  return entries
}

const sourceRoot = release + '-source/'
const source = openZip('release/' + release + '-source.zip', sourceRoot)
for (const path of [
  'package.json',
  'package-lock.json',
  '.gitattributes',
  'playwright.config.js',
  'tools/build.js',
  'tools/component-styles.js',
  'tools/serve.js',
  'tools/measure.mjs',
  'tools/archive-site.mjs',
  'tools/zip.js',
  'packages/core/package.json',
  'packages/core/src/index.js',
  'packages/fonts/catalog.json',
  'packages/icons/sources.json',
  'apps/docs/render.js',
  'tests/installation.mjs',
  '.github/workflows/ci.yml',
  '.github/workflows/publish.yml',
  'examples/index.html',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
]) {
  assert.ok(source[sourceRoot + path], 'Missing source ' + path)
}
for (const [path, bytes] of Object.entries(source)) {
  assert.doesNotMatch(
    path,
    /\/(?:node_modules|\.git|\.npmrc|\.env(?:\.[^/]+)?|dist|site|release)(?:\/|$)/i,
  )
  assert.doesNotMatch(path, /\.(?:key|pem|p12|pfx)$/i)
  assert.equal(sha(bytes), sha(read(path.slice(sourceRoot.length))), 'Source ' + path)
}

const zip = openZip('release/' + release + '.zip', release + '/')
function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? filesUnder(join(dir, entry.name)).map((path) => entry.name + '/' + path)
      : [entry.name],
  )
}
const files = filesUnder('dist')
const integrity = JSON.parse(read('dist/integrity.json'))
const sizes = JSON.parse(read('release/sizes.json'))
const groups = [
  'actions',
  'forms',
  'navigation',
  'surfaces',
  'overlays',
  'feedback',
  'data',
  'professional',
]
const entries = [...groups, ...components.map(({ slug }) => slug)]
assert.deepEqual(
  files.filter((file) => /^css\/components\/[\w-]+\.css$/.test(file)).sort(),
  entries.map((slug) => 'css/components/' + slug + '.css').sort(),
)
for (const slug of entries) {
  const base = 'css/components/' + slug
  for (const path of [base + '.css', base + '.min.css']) {
    assert.ok(sizes[path] && integrity[path], 'Component size and integrity ' + path)
    assert.match(read('dist/' + path).toString(), /@layer mono\.components\s*\{[\s\S]*\.mono-/, path)
  }
}
for (const path of [
  'css/mono.css',
  'css/mono.min.css',
  'js/mono.js',
  'js/mono.min.js',
  'js/mono.esm.js',
]) {
  assert.ok(sizes[path] && integrity[path], 'Missing size or integrity record for ' + path)
}
for (const [path, digest] of Object.entries(integrity)) {
  const bytes = read('dist/' + path)
  assert.equal(digest, 'sha384-' + createHash('sha384').update(bytes).digest('base64'), 'SRI ' + path)
  assert.equal(sha(read('site/' + path)), sha(bytes), 'Website asset ' + path)
}
for (const [path, size] of Object.entries(sizes)) {
  const bytes = read('dist/' + path)
  assert.deepEqual(
    size,
    { bytes: bytes.length, gzip: gzipSync(bytes).length, brotli: brotliCompressSync(bytes).length },
    path,
  )
}
for (const path of files.filter((file) => /^(?:css|js)\/.*\.min\.(?:css|js)$/.test(file))) {
  const pointer = /sourceMappingURL=([^\s*]+)/.exec(read('dist/' + path).toString())
  assert.equal(pointer?.[1], basename(path) + '.map', 'Map pointer ' + path)
  const map = JSON.parse(read('dist/' + path + '.map'))
  assert.equal(map.version, 3)
  assert.ok(map.mappings.length && map.sources.length, path)
  assert.equal(map.sources.length, map.sourcesContent.length)
  for (const [index, original] of map.sources.entries()) {
    const originalPath = posix.join('dist', posix.dirname(path), original)
    assert.match(originalPath, /^(dist\/css|packages\/core\/src)\//)
    assert.equal(map.sourcesContent[index], read(originalPath).toString(), 'Map source ' + originalPath)
  }
}
assert.deepEqual(Object.keys(zip).sort(), files.map((path) => release + '/' + path).sort())
for (const file of files) {
  assert.equal(sha(zip[release + '/' + file]), sha(read('dist/' + file)), file)
}
const example = release + '/examples/index.html'
const links = [
  ...Buffer.from(zip[example])
    .toString()
    .matchAll(/(?:href|src)="([^"]+)"/g),
]
assert.ok(links.length > 0)
for (const [, href] of links) {
  assert.ok(zip[posix.join(posix.dirname(example), href)], 'Broken example asset ' + href)
}

const expectedFonts = new Map()
for (const { slug, licenseFile } of catalog) {
  const prefix = 'fonts/' + slug + '/'
  const family = openZip(downloads + slug + '.zip', prefix)
  const paths = filesUnder('packages/' + prefix).map((file) => prefix + file)
  assert.deepEqual(Object.keys(family).sort(), paths.sort())
  assert.ok(family[prefix + 'index.css'] && family[prefix + licenseFile])
  const hashes = []
  for (const path of paths) {
    const expected = sha(read('packages/' + path))
    assert.equal(sha(family[path]), expected, path)
    assert.equal(sha(zip[release + '/' + path]), expected, path)
    assert.equal(sha(source[sourceRoot + 'packages/' + path]), expected, path)
    assert.equal(sha(read('site/' + path)), expected, path)
    if (path.endsWith('.woff2')) hashes.push(expected)
  }
  assert.ok(hashes.length)
  expectedFonts.set(slug, hashes)
}

// Each run starts without node_modules, an npm cache, or a connection to npm.
const tempRoot = resolve(tmpdir())
const consumer = mkdtempSync(join(tempRoot, 'mono-ui-consumer-'))
try {
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ type: 'module', private: true }))
  assert.ok(process.env.npm_execpath, 'Run with npm run test:package')
  const run = (args) => execFileSync(process.execPath, args, { cwd: consumer, stdio: 'inherit' })
  run([
    process.env.npm_execpath,
    'install',
    '--offline',
    '--cache',
    join(consumer, '.cache'),
    '--no-audit',
    '--no-fund',
    '--no-update-notifier',
    '--ignore-scripts',
    '--no-package-lock',
    resolve('release', tarball),
  ])
  const installed = join(consumer, 'node_modules', name)
  assert.deepEqual(filesUnder(installed).sort(), files.sort())
  for (const path of files) {
    if (path !== 'package.json') {
      assert.equal(sha(read(join(installed, path))), sha(read('dist/' + path)), 'Installed ' + path)
    }
  }
  const installedManifest = JSON.parse(read(join(installed, 'package.json')))
  for (const key of [
    'name',
    'version',
    'license',
    'exports',
    'main',
    'sideEffects',
    'repository',
    'publishConfig',
  ]) {
    assert.deepEqual(installedManifest[key], manifest[key], 'Installed manifest ' + key)
  }
  run([
    '--input-type=module',
    '--eval',
    `
    import assert from 'node:assert/strict';
    import { createTheme, families, tokens, scale, init, dispose, Dialog, themes } from '@arabdev/mono-ui';
    import json from '@arabdev/mono-ui/tokens.json' with { type: 'json' };
    import fonts from '@arabdev/mono-ui/catalog.json' with { type: 'json' };
    import icons from '@arabdev/mono-ui/icons/catalog.json' with { type: 'json' };
    assert.equal(typeof init, 'function');
    assert.equal(typeof dispose, 'function');
    assert.equal(typeof Dialog, 'function');
    assert.equal(Object.keys(themes).length, 5);
    assert.deepEqual(icons.map(set=>set.slug), ['material','blueprint','glyphicons']);
    assert.deepEqual(tokens, json);
    assert.deepEqual(Object.keys(families), fonts.map(font => font.slug));
    assert.ok(scale.some(role => role.slug === 'headline'));
    const css = createTheme({ '--mono-font-size': '1.125rem' }, '.reading');
    assert.ok(css.includes('--mono-font-size: 1.125rem'));
  `,
  ])

  // Resolve every modular entry from the installed package, including wildcard
  // exports and icon fonts whose identical filenames must remain independent.
  const cssImports = [
    'foundation',
    'typography',
    'layout',
    'utilities',
    ...files
      .filter((f) => /^(themes|css\/components)\/[\w-]+\.css$/.test(f))
      .map((f) => f.replace(/^css\//, '').slice(0, -4)),
  ]
  const icons = JSON.parse(read(join(installed, 'icons/catalog.json')))
  const { outputFiles } = await build({
    absWorkingDir: consumer,
    stdin: {
      contents: [...cssImports, ...icons.map((i) => 'icons/' + i.slug)]
        .map((id) => "import '" + name + '/' + id + "';")
        .join('\n'),
      resolveDir: consumer,
    },
    bundle: true,
    write: false,
    outdir: 'modules',
    loader: { '.woff2': 'file' },
  })
  const styles = outputFiles.find((file) => file.path.endsWith('.css')).text
  for (const cls of [
    '.mono-btn',
    '.mono-row',
    '.mono-dialog',
    '.mono-input',
    '.mono-table',
    '.mono-tree',
    '.mono-split-pane',
  ]) {
    assert.ok(styles.includes(cls), 'Modular CSS ' + cls)
  }
  assert.deepEqual(
    outputFiles
      .filter((f) => f.path.endsWith('.woff2'))
      .map((f) => sha(f.contents))
      .sort(),
    icons.map((i) => sha(read(join(installed, 'icons', i.slug, 'icons.woff2')))).sort(),
  )

  // Bundle single entries as a consumer would. Group imports must not mask
  // missing internal styles, lost motion preferences or unrelated selectors.
  const individual = [
    [
      'button',
      ['.mono-btn', '.mono-ink', '@keyframes mono-ripple', 'prefers-reduced-motion', '.mono-spinner'],
      ['.mono-btn-group', '.mono-switch', '.mono-dialog'],
    ],
    [
      'searchable-select',
      ['.mono-combobox', '.mono-options', '.mono-no-options', '.mono-input', '.mono-select'],
      ['.mono-check', '.mono-range', '.mono-switch'],
    ],
    [
      'dialog',
      ['.mono-dialog-title', '.mono-dialog-actions', '@keyframes mono-reveal'],
      ['.mono-menu', '.mono-drawer'],
    ],
    [
      'card',
      ['.mono-card-header', '.mono-card-body', '.mono-card-actions'],
      ['.mono-panel', '.mono-dialog', '.mono-btn'],
    ],
    ['tree-view', ['.mono-tree', '.mono-guides'], ['.mono-list', '.mono-chip', '.mono-table']],
    ['alert', ['.mono-alert', ':first-child'], ['.mono-callout', '.mono-spinner']],
  ]
  for (const [slug, required, excluded] of individual) {
    const { outputFiles } = await build({
      absWorkingDir: consumer,
      stdin: {
        contents: `import "${name}/foundation"; import "${name}/components/${slug}";`,
        resolveDir: consumer,
      },
      bundle: true,
      write: false,
      outdir: 'component',
    })
    const css = outputFiles.find((file) => file.path.endsWith('.css')).text
    for (const part of required) assert.ok(css.includes(part), slug + ' is missing ' + part)
    for (const part of excluded) assert.ok(!css.includes(part), slug + ' unexpectedly includes ' + part)
  }

  // No implicit fonts for CSS-only consumers. Check every subpath individually
  // and a two-family entry with duplicate subset filenames (e.g. latin.woff2).
  for (const slugs of [[], ...catalog.map(({ slug }) => [slug]), ['roboto', 'noto-sans-arabic']]) {
    const imports = [slugs.length ? 'css' : 'css/min', 'utilities', ...slugs.map((s) => 'fonts/' + s)]
    const { outputFiles } = await build({
      absWorkingDir: consumer,
      stdin: {
        contents: imports.map((id) => "import '" + name + '/' + id + "';").join('\n'),
        resolveDir: consumer,
      },
      bundle: true,
      write: false,
      outdir: 'bundle',
      loader: { '.woff2': 'file' },
    })
    const css = outputFiles.find((file) => file.path.endsWith('.css')).text
    assert.match(css, /\.mono-body\b/)
    assert.match(css, /\.mono-font-roboto\b/)
    const assets = outputFiles.filter((file) => file.path.endsWith('.woff2'))
    assert.deepEqual(
      assets.map((file) => sha(file.contents)).sort(),
      slugs.flatMap((s) => expectedFonts.get(s)).sort(),
    )
    assert.equal(css.match(/@font-face/g)?.length ?? 0, assets.length)
    for (const asset of assets) assert.ok(css.includes(basename(asset.path)))
  }
} finally {
  assert.equal(dirname(consumer), tempRoot)
  assert.ok(basename(consumer).startsWith('mono-ui-consumer-'))
  rmSync(consumer, { recursive: true, force: true, maxRetries: 3 })
}
console.log(
  'Verified hashes, sizes, maps, ZIPs, offline npm installation, ESM, modular CSS, icon and font imports.',
)
