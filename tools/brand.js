import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import { strToU8 } from 'fflate'
import { archiveBytes } from './zip.js'

// Reuse the geometric paths in the app bar rather than tracing a raster logo.
export function buildBrand() {
  const base = read('apps/docs/mark.svg', 'utf8')
  const mono = base.replace(/<rect.*\/>/, '').replaceAll(/fill="#\w+"/g, 'fill="currentColor"')
  const lockup = (bg, color) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="76" viewBox="0 0 300 76"><rect width="100%" height="100%" fill="${bg}"/><g transform="translate(8 8) scale(1.5)">${base.match(/<rect[\s\S]+(?=<\/svg>)/)[0]}</g><text x="88" y="55" font-size="50" font-family="Roboto,Arial,sans-serif" font-weight="500" fill="${color}">Mono UI</text></svg>`
  const social = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#3f51b5"/><g transform="translate(100 110) scale(8)">${base.match(/<path[\s\S]+(?=<\/svg>)/)[0]}</g><g fill="white" font-family="Arial, sans-serif"><text x="480" y="328" font-size="128">Mono UI</text><text x="480" y="404" font-size="42">HTML · CSS · JavaScript</text><text x="132" y="551" font-size="42">ArabDev</text></g></svg>`
  const png = new Resvg(social, { font: { defaultFontFamily: 'Arial' } }).render().asPng()
  // A single 32px PNG payload keeps the fallback aligned with the SVG.
  const glyph = new Resvg(base, { fitTo: { mode: 'width', value: 32 } }).render().asPng()
  const directory = Buffer.alloc(22)
  directory.writeUInt16LE(1, 2)
  directory.writeUInt16LE(1, 4)
  directory[6] = directory[7] = 32
  directory.writeUInt16LE(1, 10)
  directory.writeUInt16LE(32, 12)
  directory.writeUInt32LE(glyph.length, 14)
  directory.writeUInt32LE(directory.length, 18)
  const favicon = Buffer.concat([directory, glyph])
  write('site/favicon.ico', favicon)
  const files = {
    'favicon.ico': favicon,
    'mark.svg': base,
    'mono.svg': mono,
    'light.svg': lockup('white', '#212121'),
    'dark.svg': lockup('#20242b', 'white'),
    'social.svg': social,
    'social.png': png,
    'favicon.svg': base,
    'GUIDE.md':
      '# Mono UI identity\n\nUse the indigo geometric mark or the light and dark horizontal lockups. Set the name in Roboto Medium. Leave a margin of at least one quarter of the mark width. Use the single-color mark for print. Keep the aspect ratio and use a contrasting surface. The primary indigo is #3f51b5. Include the name Mono UI in the accessible label when the mark stands alone.\n',
    LICENSE: read('LICENSE'),
  }
  mkdirSync('site/brand', { recursive: true })
  for (const [name, content] of Object.entries(files)) write('site/brand/' + name, content)
  write(
    'site/brand/brand.zip',
    archiveBytes(
      Object.fromEntries(
        Object.entries(files).map(([name, v]) => [name, typeof v === 'string' ? strToU8(v) : v]),
      ),
    ),
  )
}
