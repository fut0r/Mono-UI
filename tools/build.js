import {
  cpSync as copy,
  mkdirSync,
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
  rmSync,
  existsSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { gzipSync, brotliCompressSync } from 'node:zlib'
import { join, dirname } from 'node:path'
import { build } from 'esbuild'
import { transform } from 'lightningcss'
import { componentStyles } from './component-styles.js'
import { archiveBytes } from './zip.js'
import { tokens, families } from '../packages/core/src/index.js'
import { typographyCSS, utilitiesCSS } from '../packages/core/src/generate.js'
import { foundationCSS, layoutCSS, helpersCSS, themeCSS } from '../packages/core/src/framework.js'
import { components } from '../packages/core/src/ui/catalog.js'
import { renderDocs } from '../apps/docs/render.js'
import { buildTemplates, templates } from './templates.js'
import { buildIcons } from './icons.js'
import { buildBrand } from './brand.js'

const { version } = JSON.parse(read('packages/core/package.json'))
const catalog = JSON.parse(read('packages/fonts/catalog.json'))
if (catalog.some(({ slug }) => !Object.hasOwn(families, slug))) throw Error('Missing family stack')
if (JSON.parse(read('package.json')).version !== version) throw Error('Package versions must match')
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
const release = 'mono-ui-' + version

// Refresh only the documentation on top of a matching release. Keep every published archive intact.
if (process.argv.includes('--docs-only')) {
  if (
    JSON.parse(read('dist/package.json')).version !== version ||
    !existsSync('site/downloads/' + release + '.zip')
  ) {
    throw Error('Prepare the matching site and release before refreshing the documentation.')
  }
  const metrics = JSON.parse(read('release/sizes.json'))
  renderDocs({ catalog, version, release, metrics, components, templates, groups })
  console.log('Refreshed documentation for ' + release)
  process.exit(0)
}
const mkdir = (path) => mkdirSync(path, { recursive: true })
const json = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n')
for (const path of ['dist', 'release', 'site']) {
  rmSync(path, { recursive: true, force: true })
  mkdir(path)
}
for (const dir of ['css/components', 'js', 'examples/components', 'themes']) mkdir('dist/' + dir)
for (const path of [
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
  'packages/core/package.json',
  'packages/core/README.md',
])
  copy(path, 'dist/' + path.split('/').pop())
copy('packages/fonts', 'dist/fonts', { recursive: true })
copy('examples/index.html', 'dist/examples/index.html')
json('dist/tokens.json', tokens)
const metrics = {}
const integrity = {}
function measure(file) {
  const bytes = read('dist/' + file)
  metrics[file] = {
    bytes: bytes.length,
    gzip: gzipSync(bytes).length,
    brotli: brotliCompressSync(bytes).length,
  }
  integrity[file] = 'sha384-' + createHash('sha384').update(bytes).digest('base64')
}
const sections = Object.fromEntries(
  groups.map((key) => ['components/' + key, read(`packages/core/src/ui/${key}.css`, 'utf8')]),
)
const foundation = foundationCSS + '\n' + typographyCSS
const all = [foundation, layoutCSS, ...Object.values(sections)].join('\n')
for (const [name, css] of Object.entries({
  mono: all,
  foundation,
  layout: layoutCSS,
  typography: typographyCSS,
  utilities: utilitiesCSS + '\n' + helpersCSS,
  ...sections,
  ...componentStyles(components, sections),
})) {
  const file = 'css/' + name,
    filename = file + '.css'
  write('dist/' + filename, css)
  const min = transform({
    filename: filename.split('/').at(-1),
    code: Buffer.from(css),
    minify: true,
    sourceMap: true,
  })
  if (min.warnings.length) throw Error(JSON.stringify(min.warnings))
  const mapName = name.split('/').at(-1) + '.min.css.map'
  write('dist/' + file + '.min.css', min.code + `\n/*# sourceMappingURL=${mapName} */`)
  write('dist/' + file + '.min.css.map', min.map)
  measure(filename)
  measure(file + '.min.css')
}
for (const [name, rule] of Object.entries(themeCSS))
  write('dist/themes/' + name + '.css', '@layer mono.themes {\n' + rule + '\n}\n')
for (const [format, file, minify] of [
  ['esm', 'mono.esm.js', false],
  ['iife', 'mono.js', false],
  ['iife', 'mono.min.js', true],
]) {
  await build({
    entryPoints: [`packages/core/src/${format === 'esm' ? 'main' : 'browser'}.js`],
    bundle: true,
    target: 'es2022',
    format,
    minify,
    globalName: format === 'iife' ? 'MonoUI' : undefined,
    sourcemap: minify ? 'linked' : false,
    outfile: 'dist/js/' + file,
    legalComments: 'none',
  })
  measure('js/' + file)
}
json('dist/integrity.json', integrity)
await buildIcons()
const faceFiles = ['roboto/latin', 'roboto-mono/latin', 'noto-sans-arabic/arabic']
const encoded = (path) =>
  'url(data:font/woff2;base64,' + read('dist/' + path + '.woff2').toString('base64') + ')'
write(
  'site/sandbox-fonts.css',
  faceFiles
    .map((key) => {
      const [slug, file] = key.split('/')
      const css = read('dist/fonts/' + slug + '/index.css', 'utf8')
      return css
        .match(/@font-face\s*\{[^}]*\}/g)
        .find((rule) => rule.includes('./' + file + '.woff2'))
        .replace(/url\([^)]+\)/, encoded('fonts/' + key))
    })
    .join('\n'),
)
for (const set of ['material', 'blueprint', 'glyphicons']) {
  const css = read('dist/icons/' + set + '/index.css', 'utf8')
  write(
    'site/preview-' + set + '.css',
    css.replace(/url\([^)]+\.woff2['"]?\)/, encoded('icons/' + set + '/icons')),
  )
}
const downloads = 'site/downloads'
mkdir(downloads)
buildBrand()
for (const c of components) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.name} · Mono UI</title>
${['css/mono.css', 'css/utilities.css', 'fonts/roboto/index.css', 'fonts/noto-sans-arabic/index.css'].map((src) => `<link rel="stylesheet" href="../../${src}">`).join('\n')}
<style>body{padding:20px}${c.css || ''}</style>
<body class="mono-app"><main><h1 class="mono-sr-only">${c.name}</h1>${c.html}</main>
<script src="../../js/mono.js"></script>
<script>addEventListener('DOMContentLoaded',()=>{${c.js || ''}\n})</script></body></html>`
  write('dist/examples/components/' + c.slug + '.html', html)
}
console.table(
  Object.fromEntries(
    Object.entries(metrics).filter(([k]) => k.includes('mono.') || k.includes('utilities.')),
  ),
)
json('release/sizes.json', metrics)
if (metrics['css/mono.min.css'].gzip >= 30000 || metrics['js/mono.min.js'].gzip >= 20000)
  throw Error('A core gzip budget was exceeded. Review sizes.json.')
function collect(dir, prefix = '', exclude = []) {
  const files = {}
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (
      exclude.includes(item.name) ||
      /^(?:\.env(?:\..*)?|\.git|\.netlify|\.npmrc|id_rsa|id_ed25519)$|\.(?:pem|key|pfx|p12)$/i.test(
        item.name,
      )
    )
      continue
    const path = join(dir, item.name),
      name = prefix + item.name
    if (item.isDirectory()) Object.assign(files, collect(path, name + '/', exclude))
    else if (item.isFile()) files[name] = read(path)
  }
  return files
}
write(`release/${release}.zip`, archiveBytes(collect('dist', release + '/'), { level: 3 }))
const sources = {}
const root = release + '-source/'
for (const dir of ['packages', 'apps', 'examples', 'tools', 'tests', 'templates', '.github']) {
  Object.assign(
    sources,
    collect(dir, root + dir + '/', ['node_modules', '__pycache__', '.env', '.npmrc']),
  )
}
for (const file of [
  '.editorconfig',
  '.prettierrc',
  '.prettierignore',
  'eslint.config.js',
  'stylelint.config.js',
  'package.json',
  'package-lock.json',
  'playwright.config.js',
  '.gitignore',
  '.gitattributes',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
  'README.md',
  'DEVELOPMENT_REFERENCES.md',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
  'netlify.toml',
  'stakeholder.svg',
])
  sources[root + file] = read(file)
write(`release/${release}-source.zip`, archiveBytes(sources, { level: 3 }))
for (const { slug } of catalog)
  write(`${downloads}/${slug}.zip`, archiveBytes(collect(`dist/fonts/${slug}`, `fonts/${slug}/`)))
if (!process.env.npm_execpath) throw Error('Run via npm run build.')
execFileSync(process.execPath, [
  process.env.npm_execpath,
  'pack',
  './dist',
  '--pack-destination',
  'release',
  '--ignore-scripts',
  '--silent',
])
write(
  'release/SHA256SUMS.txt',
  readdirSync('release')
    .sort()
    .map(
      (file) =>
        createHash('sha256')
          .update(read('release/' + file))
          .digest('hex') +
        '  ' +
        file +
        '\n',
    )
    .join(''),
)
for (const dir of ['css', 'js', 'fonts', 'examples', 'icons', 'themes'])
  copy('dist/' + dir, 'site/' + dir, { recursive: true })
for (const path of [
  'tokens.json',
  'integrity.json',
  'THIRD_PARTY_NOTICES.md',
  'LICENSE',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
])
  copy(path.endsWith('.json') ? 'dist/' + path : path, 'site/' + path)
copy('release', downloads, { recursive: true })
await buildTemplates()
renderDocs({ catalog, version, release, metrics, components, templates, groups })
// Produce a separate on-demand editor bundle. Include only the packages that
// actually contributed code, with their exact license text and versions.
const bundle = await build({
  entryPoints: ['apps/docs/editor.js', 'apps/docs/archive.js'],
  outdir: 'site',
  format: 'esm',
  splitting: true,
  bundle: true,
  minify: true,
  metafile: true,
  target: 'es2022',
})
const licenses = new Map()
for (const file of Object.keys(bundle.metafile.inputs).filter((path) =>
  path.startsWith('node_modules/'),
)) {
  let dir = dirname(file)
  while (dir !== '.' && !existsSync(join(dir, 'LICENSE')) && !existsSync(join(dir, 'LICENSE.md')))
    dir = dirname(dir)
  if (dir === '.') throw Error('Missing license for ' + file)
  const pkg = JSON.parse(read(join(dir, 'package.json')))
  const license = read(join(dir, existsSync(join(dir, 'LICENSE')) ? 'LICENSE' : 'LICENSE.md'), 'utf8')
  licenses.set(
    pkg.name,
    `${pkg.name} ${pkg.version} | ${pkg.license} | https://www.npmjs.com/package/${pkg.name}\n${license}`,
  )
}
write('site/editor-licenses.txt', [...licenses.values()].join('\n\n'))
console.log(`Built ${release} · ${components.length} component guides · ${templates.length} templates`)
