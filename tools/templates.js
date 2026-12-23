import { mkdirSync, readFileSync as read, writeFileSync as write, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { strToU8 } from 'fflate'
import { archiveBytes } from './zip.js'
import { families } from '../packages/core/src/index.js'

// The catalog also drives the site's template directory.
export const templates = [
  {
    slug: 'starter',
    name: 'Starter',
    title: 'Project checklist',
    accent: '#3f51b5',
    description: 'Build a small project checklist, add tasks and switch the theme.',
    theme: 'classic',
    fonts: ['roboto'],
    edit: 'Replace the initial checklist items in index.html. The progress meter updates whenever a checkbox changes.',
  },
  {
    slug: 'portfolio',
    name: 'Personal portfolio',
    title: 'Rana Selim — Selected work',
    accent: '#a0301e',
    description: 'Filter design projects by discipline and read the story behind each piece.',
    theme: 'minimal',
    fonts: ['roboto', 'roboto-condensed'],
    edit: 'Each article is one project. Give a new article a data-field from the filter group and include its case study in a dialog.',
  },
  {
    slug: 'blog',
    name: 'Blog',
    title: 'Field Notes',
    accent: '#285440',
    description: 'Read a city journal with expandable essays and adjustable reading size.',
    theme: 'minimal',
    fonts: ['open-sans', 'roboto-slab'],
    edit: 'Edit the issue and stories in index.html. The reading controls use the --reading CSS property.',
  },
  {
    slug: 'auth',
    name: 'Sign-in and registration',
    title: 'Shelf · Reader access',
    accent: '#175c94',
    description: 'Try an account flow with a fictional reader alias and a public demo code.',
    theme: 'classic',
    fonts: ['lato', 'roboto-slab'],
    edit: 'The browser simulates access using temporary aliases. This is a front-end demonstration with no authentication server. Do not use it to collect real credentials.',
  },
  {
    slug: 'documentation',
    name: 'Documentation',
    title: 'Pocket Guide · Mono UI',
    accent: '#155b70',
    description: 'Search a local manual and copy examples that use the bundled styles.',
    theme: 'professional',
    fonts: ['source-sans-3', 'roboto-mono'],
    edit: 'Add a section with a unique id and a matching navigation link. The search includes both headings and body text.',
  },
  {
    slug: 'company',
    name: 'Company website',
    title: 'Plate & Press',
    accent: '#182f48',
    description: 'Explore a print studio’s services and calculate a sample production quote.',
    theme: 'classic',
    fonts: ['roboto', 'roboto-condensed'],
    edit: 'Change the rates on the stock options in index.html. In app.js, adjust the setup charge or extra ink cost.',
  },
  {
    slug: 'forum',
    name: 'Community forum',
    title: 'Repair Club',
    accent: '#814011',
    description: 'Browse repair questions, start a discussion, reply and vote.',
    theme: 'minimal',
    fonts: ['lato'],
    edit: 'Replace the seeded discussions in app.js. New topics and replies live in memory and clear when the page reloads.',
  },
  {
    slug: 'admin',
    name: 'Admin dashboard',
    title: 'Dispatch · Order desk',
    accent: '#165db3',
    description: 'Compare branch performance and move sample orders through fulfillment.',
    theme: 'professional',
    fonts: ['roboto'],
    edit: 'Edit the order records in app.js. The bar chart, counts and totals all use the active branch filter.',
  },
  {
    slug: 'data',
    name: 'Data management',
    title: 'Equipment register',
    accent: '#3a536d',
    description: 'Sort, search, page through and edit an inventory, then export its JSON.',
    theme: 'professional',
    fonts: ['source-sans-3'],
    edit: 'Change the equipment records in app.js and update the form fields in index.html. Export your changes before reloading.',
  },
  {
    slug: 'files',
    name: 'File manager',
    title: 'Cabinet',
    accent: '#176455',
    description:
      'Navigate a virtual drive, edit text files, recover deleted files and download copies.',
    theme: 'classic',
    fonts: ['roboto', 'roboto-mono'],
    edit: 'Set up folders and the initial text files in app.js. This sample has no access to your actual file system.',
  },
  {
    slug: 'developer',
    name: 'Developer tools',
    title: 'Relay · Build monitor',
    accent: '#87d7ff',
    description: 'Inspect build output, filter logs and replay a simulated pipeline.',
    theme: 'dark',
    fonts: ['roboto', 'roboto-mono'],
    edit: 'Edit the stages and log entries in app.js to model your own pipeline. The simulation runs locally and executes no shell commands.',
  },
  {
    slug: 'desktop',
    name: 'Desktop application',
    title: 'Workroom',
    accent: '#3a4c73',
    description: 'Arrange independent notes and timer windows in a small writing workspace.',
    theme: 'professional',
    fonts: ['roboto', 'roboto-mono'],
    edit: 'Adjust the starting text, timer and window titles in index.html. The note export saves a plain text file.',
  },
  {
    slug: 'arabic',
    name: 'Arabic RTL website',
    title: 'رواق المدينة',
    accent: '#135b65',
    description: 'Filter cultural events and reserve a sample seat in a right-to-left layout.',
    theme: 'minimal',
    fonts: ['tajawal', 'alexandria'],
    edit: 'Edit the Arabic agenda and data-seats values in index.html. Use lang and dir attributes to isolate any embedded English content.',
  },
]

function readme(item) {
  return `# ${item.title}

${item.description}

## Installation

Extract the complete ZIP and open index.html in a recent browser. You can also serve this folder with a static web server. No installation, external API or build tool is required.

## Edit the example

- index.html contains the complete page markup.
- style.css includes shared defaults followed by the page-specific styling. Change --mono-primary for the accent and --mono-font-family for text. Keep text and controls legible against the background.
- app.js contains the local interactions. ${item.edit}
- mono/ contains Mono UI styles, the browser build and the selected self-hosted fonts. Keep their relative paths intact.

All data and brands in this example are fictional. Changes are temporary unless you download them.

## Licensing

Original Mono UI code and template content use the MIT license in LICENSE. The font families retain their original licenses. See THIRD_PARTY_NOTICES.md and the accompanying files in mono/fonts/.
`
}

export function buildTemplates({ site = 'site', dist = 'dist' } = {}) {
  mkdirSync(join(site, 'downloads'), { recursive: true })
  const catalog = JSON.parse(read(join(dist, 'fonts/catalog.json')))
  const base = read('templates/base.css', 'utf8')
  for (const item of templates) {
    const { slug, theme, title, fonts, accent } = item
    const arabic = slug === 'arabic'
    const target = join(site, 'templates', slug)
    mkdirSync(target, { recursive: true })
    const source = (name) => read(join('templates', slug, name), 'utf8').trim()
    const style = `/* Theme defaults */
:root {
  ${slug === 'starter' ? '' : '--mono-primary: ' + accent + ';'}
  --mono-font-family: ${families[fonts[0]]};
}

${base}
/* ${title} */
${source('style.css')}
`
    const demo = arabic ? 'نموذج تجريبي ببيانات وهمية' : 'Demo · Sample data'
    const page = (prefix) => `<!doctype html>
<html lang="${arabic ? 'ar' : 'en'}" dir="${arabic ? 'rtl' : 'ltr'}" data-mono-theme="${theme}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="${prefix}css/mono.css">
  <link rel="stylesheet" href="${prefix}css/utilities.css">
  ${fonts.map((slug) => `<link rel="stylesheet" href="${prefix}fonts/${slug}/index.css">`).join('\n  ')}
  <link rel="stylesheet" href="style.css">
  <script defer src="${prefix}js/mono.js"></script>
  <script defer src="app.js"></script>
</head>
<body class="mono-type">
  <a class="skip" href="#main">${arabic ? 'انتقل إلى المحتوى' : 'Skip to content'}</a>
${source('body.html')}
  <footer class="example-credit">${demo} · ${arabic ? 'مبني باستخدام' : 'Built with'} <bdi>Mono UI</bdi></footer>
</body>
</html>
`
    const shared = {
      'style.css': strToU8(style),
      'app.js': strToU8(source('app.js') + '\n'),
      'README.md': strToU8(readme(item)),
    }
    for (const [name, bytes] of Object.entries(shared)) write(join(target, name), bytes)
    write(join(target, 'index.html'), page('../../'))
    const archive = {
      'index.html': strToU8(page('mono/')),
      ...shared,
      LICENSE: read(join(dist, 'LICENSE')),
    }
    for (const name of ['css/mono.css', 'css/utilities.css', 'js/mono.js']) {
      archive['mono/' + name] = read(join(dist, name))
    }
    const notices = [
      '# Included typefaces\n\nUnmodified Google Fonts WOFF2 subsets. Each stylesheet uses local URLs and preserves attribution.',
    ]
    for (const family of fonts) {
      const { name, version, attribution, license, licenseFile, source } = catalog.find(
        (face) => face.slug === family,
      )
      const folder = 'fonts/' + family
      for (const file of readdirSync(join(dist, folder))) {
        archive[`mono/${folder}/${file}`] = read(join(dist, folder, file))
      }
      notices.push(
        `## [${name} ${version}](${source})\n\n${attribution}\n\n[${license}](mono/${folder}/${licenseFile})`,
      )
    }
    archive['THIRD_PARTY_NOTICES.md'] = strToU8(notices.join('\n\n') + '\n')
    write(join(site, 'downloads', slug + '-template.zip'), archiveBytes(archive))
  }
}
