import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const collections = [
  {
    slug: 'material',
    name: 'Material Icons Classic',
    version: 'v145',
    license: 'Apache-2.0',
    credit: 'Google',
    viewBox: 512,
    size: 24,
    source:
      'https://github.com/google/material-design-icons/tree/10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7/font',
  },
  {
    slug: 'blueprint',
    name: 'Blueprint Icons',
    version: '6.17.0',
    license: 'Apache-2.0',
    credit: 'Palantir Technologies, Inc.',
    viewBox: 16,
    size: 16,
    source: 'https://www.npmjs.com/package/@blueprintjs/icons/v/6.17.0',
  },
  {
    slug: 'glyphicons',
    name: 'Glyphicons Halflings',
    version: 'Bootstrap 3.4.1',
    license: 'MIT',
    credit: 'Jan Kovařík',
    size: 14,
    source: 'https://github.com/twbs/bootstrap/tree/v3.4.1/fonts',
  },
]

export function iconCSS(set, rows) {
  const family = 'Mono Icons ' + set.slug
  const selector = '.mono-' + set.slug
  // Icon fonts use private-use code points. A brief blank is preferable
  // to showing fallback glyphs while the selected collection is loading.
  const base = `/*! ${set.name} · ${set.version} · ${set.credit} · ${set.license} · see LICENSE.txt and ../NOTICE.md */
@font-face {
  font-family: "${family}";
  font-display: block;
  font-weight: 400;
  font-style: normal;
  src: url("./icons.woff2") format("woff2");
}
${selector} {
  display: inline-block;
  font-size: var(--mono-icon-size, ${set.size}px);
  color: var(--mono-icon-color, inherit);
  vertical-align: -.125em;
  direction: ltr;
  unicode-bidi: isolate;
}
${selector}::before {
  font-family: "${family}";
  font-weight: normal;
  font-style: normal;
  font-variant: normal;
  text-transform: none;
  letter-spacing: normal;
  line-height: 1;
  display: block;
  -webkit-font-smoothing: antialiased;
}`
  const rules = rows.map(([name, code]) => {
    if (!/^[a-z0-9_-]+$/.test(name) || !Number.isInteger(code)) throw Error('Invalid icon entry')
    return `${selector}-${name}::before{content:"\\${code.toString(16)}"}`
  })
  return [base, ...rules, ''].join('\n')
}

export function buildIcons(output = 'dist/icons') {
  const source = 'packages/icons'
  const lock = JSON.parse(readFileSync(join(source, 'sources.json')))
  mkdirSync(output, { recursive: true })
  for (const file of ['NOTICE.md', 'sources.json']) copyFileSync(join(source, file), join(output, file))
  for (const [path, digest] of Object.entries(lock.sha256)) {
    const buffer = readFileSync(join(source, path))
    if (createHash('sha256').update(buffer).digest('hex') !== digest)
      throw Error('Icon source changed: ' + path)
    const slug = path.split('/')[0]
    mkdirSync(join(output, slug), { recursive: true })
    writeFileSync(join(output, path), buffer)
  }
  const catalog = collections.map((set) => {
    const rows = JSON.parse(readFileSync(join(output, set.slug, 'names.json')))
    writeFileSync(join(output, set.slug, 'index.css'), iconCSS(set, rows))
    return { ...set, count: rows.length }
  })
  writeFileSync(join(output, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n')
  return catalog
}
