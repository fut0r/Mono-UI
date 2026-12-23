import { readFileSync } from 'node:fs'

export const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export function icon(name) {
  const svg = readFileSync(`apps/docs/icons/${name}.svg`, 'utf8')
  return svg.replace(
    '<svg ',
    '<svg class="icon" aria-hidden="true" focusable="false" fill="currentColor" ',
  )
}
export const mark = readFileSync('apps/docs/mark.svg', 'utf8')
  .replace(/<rect.*\/>/, '')
  .replace('<svg ', '<svg aria-hidden="true" width="40" height="40" ')
export const iconButton = (name, label, attrs = '') =>
  `<button type="button" class="icon-btn" aria-label="${label}" title="${label}" ${attrs}>${icon(name)}</button>`
export const linkFont = (slug) => `<link rel="stylesheet" href="/fonts/${slug}/index.css">`
export const download = (slug) =>
  `<a class="action" href="/downloads/${slug}.zip" download>${icon('file_download')}Download family</a>`
export const snippet = (code, label = 'HTML') => `<div class="snippet"><div><span>${label}</span>
  ${iconButton('content_copy', 'Copy code', 'data-copy')}</div><pre tabindex="0"><code>${escape(code)}</code></pre></div>`
const origin = new URL(process.env.MONO_UI_ORIGIN || 'https://mono-ui.arabdev.site')
if (
  origin.protocol !== 'https:' ||
  origin.pathname !== '/' ||
  origin.username ||
  origin.password ||
  origin.search ||
  origin.hash
)
  throw Error('MONO_UI_ORIGIN must be an HTTPS origin')
export const siteUrl = origin.origin
const diagram = `<svg class="diagram" viewBox="0 0 262 146" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1" fill="none">
    <path opacity=".34" d="M14 25.5h235M14 118.5h235M43.5 10v124m85-124v124m10-124v124m68-124v124"/>
    <path opacity=".45" stroke-dasharray="4 4" d="M14 49.5h235M14 84.5h235"/>
    <path opacity=".38" d="M36 134L86 6l49 128"/>
    <path d="M22 25.5h8m-4 0v93m-4 0h8M222 49.5h8m-4 0v69m-4 0h8"/>
  </g>
  <text x="43" y="119" fill="currentColor" font-family="Roboto, sans-serif" font-size="132" font-weight="500">A</text>
  <text x="132" y="119" fill="currentColor" font-family="Roboto, sans-serif" font-size="132" font-weight="400">a</text>
  <g stroke="currentColor" stroke-width="1.5" fill="var(--paper)">
    <path d="M40 115h7v7h-7zM125 115h7v7h-7zM82 22h7v7h-7z"/>
    <circle cx="171" cy="49.5" r="3.5"/><circle cx="139" cy="99" r="3.5"/>
    <path d="M128 49.5h86M139 77v43"/><circle cx="214" cy="49.5" r="2.5"/><circle cx="128" cy="49.5" r="2.5"/>
  </g>
</svg>`

export const nav = {
  'Getting started': [
    ['Overview', '/overview/', 'book', 'نظرة عامة'],
    ['Installation', '/installation/', 'get_app', 'التثبيت'],
    ['Learn', '/learn/', 'school', 'تعلّم'],
  ],
  Library: [
    ['Foundations', '/foundations/', 'layers', 'الأساسيات'],
    ['Typography & Fonts', '/typography/', 'text_fields', 'الخطوط والطباعة'],
    ['Layout', '/layout/', 'dashboard', 'التخطيط'],
    ['Components', '/components/', 'extension', 'المكوّنات'],
    ['Icons', '/icons/', 'insert_emoticon', 'الأيقونات'],
    ['CSS utilities', '/utilities/', 'build', 'أدوات CSS'],
    ['JavaScript API', '/api/', 'code', 'واجهة JavaScript'],
    ['Design tokens', '/tokens/', 'format_paint', 'خصائص التصميم'],
  ],
  Resources: [
    ['Customization', '/customization/', 'palette', 'التخصيص'],
    ['Examples & templates', '/templates/', 'view_quilt', 'الأمثلة والقوالب'],
    ['Playground', '/playground/', 'play_arrow', 'المختبر'],
    ['Mono Studio', '/studio/', 'tune', 'استوديو مونو'],
    ['Downloads', '/downloads/', 'file_download', 'التنزيلات'],
    ['Licenses', '/licenses/', 'gavel', 'التراخيص'],
    ['Release notes', '/releases/', 'history', 'سجل الإصدارات'],
    ['Contributing', '/contributing/', 'people', 'المساهمة'],
  ],
}
export const tabs = [
  ['Font library', '/typography/', 'مكتبة الخطوط'],
  ['Type scale', '/scale/', 'المقاسات'],
  ['Font pairings', '/pairings/', 'تنسيق الخطوط'],
  ['Usage', '/usage/', 'الاستخدام'],
]
const categories = { 'Getting started': 'البداية', Library: 'المكتبة', Resources: 'الموارد' }
export function layout({
  path,
  title,
  lead,
  html,
  version,
  sheets = [],
  pageScript,
  css = '',
  alternate,
  home = false,
  style = '',
  section = '',
  subnav = '',
  live = false,
}) {
  const ar = path.startsWith('/ar/'),
    t = (en, arabic) => (ar ? arabic : en)
  const url = (dest) => (ar ? '/ar' : '') + dest
  const current = ar ? path.slice(3) : path
  const foundation = tabs.find((tab) => tab[1] === current)
  const studio = current === '/studio/'
  const links = ([label, href, symbol, translated]) =>
    `<a href="${url(href)}"${(foundation ? '/typography/' : section || current) === href ? ' aria-current="page"' : ''}>${icon(symbol)}${escape(ar ? translated : label)}</a>`
  const sidebar = Object.entries(nav)
    .map(
      ([category, items]) =>
        `<section><h2>${ar ? categories[category] : category}</h2>${items.map(links).join('')}</section>`,
    )
    .join('')
  const titleText = title.replaceAll('&amp;', '&')
  const pageName =
    current === '/studio/theme/' ? t('Theme & components', 'المظهر والمكوّنات') : titleText
  const fullTitle = escape(
    home
      ? t('Mono UI · Web interface toolkit', 'Mono UI · أدوات لبناء واجهات الويب')
      : (foundation && current !== '/typography/' ? foundation[ar ? 2 : 0] + ' · ' : '') +
          pageName +
          ' – Mono UI',
  )
  const tabsHtml = foundation
    ? `<nav class="tabs" aria-label="${t('Typography', 'الخطوط')}">${tabs.map(([label, href, translated]) => `<a href="${url(href)}"${current === href ? ' aria-current="page"' : ''}>${ar ? translated : label}</a>`).join('')}</nav>`
    : subnav
  const extraStyles = [
    ...(studio ? ['studio'] : []),
    ...(pageScript === 'playground' ? ['workbench'] : []),
    ...(style ? [style] : []),
  ]
    .map((file) => `<link rel="stylesheet" href="/${file}.css">`)
    .join('')
  const description = escape(lead).replaceAll('"', '&quot;')
  const active = Object.values(nav)
    .flat()
    .find((item) => item[1] === (section || current))
  const searchLabel = t('Search documentation', 'البحث في التوثيق')
  const lng = ar ? 'ar' : 'en'
  return `<!doctype html>
<html lang="${lng}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${fullTitle}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#3f51b5">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${siteUrl}/brand/social.png">
  <meta property="og:url" content="${siteUrl}${path}">
  <link rel="canonical" href="${siteUrl}${path}">
  ${alternate ? `<link rel="alternate" hreflang="${ar ? 'en' : 'ar'}" href="${siteUrl}${alternate}">` : ''}
  <link rel="icon" sizes="32x32" href="/favicon.ico">
  <link rel="icon" type="image/svg+xml" href="/mark.svg">
  <script src="/theme.js"></script>
  ${[...new Set(['roboto', 'noto-sans-arabic', 'roboto-mono', ...sheets])].map(linkFont).join('\n  ')}
  <link rel="stylesheet" href="/css/mono.min.css">
  <link rel="stylesheet" href="/css/utilities.min.css">
  <link rel="stylesheet" href="/docs.css">
  <link rel="stylesheet" href="/site.css">
  ${extraStyles}
  ${css ? `<style>${css}</style>` : ''}
  <script type="module" src="/docs.js"></script>
  ${pageScript ? `<script type="module" src="/${pageScript}.js"></script>` : ''}
  ${live ? '<script defer src="/js/mono.min.js"></script>' : ''}
</head>
<body class="${home ? 'homepage' : 'documentation'}">
  <a class="skip" href="#content">${t('Skip to content', 'تخطَّ إلى المحتوى')}</a>
  <header class="bar">
    ${iconButton('menu', t('Open navigation', 'فتح القائمة'), 'id="menu" aria-controls="mobile-nav" aria-expanded="false"')}
    <a class="brand" href="${url('/')}">${mark}<bdi>Mono UI</bdi></a>
    ${home ? `<nav class="home-links"><a href="${url('/overview/')}">${t('Docs', 'التوثيق')}</a><a href="${url('/components/')}">${t('Components', 'المكوّنات')}</a><a href="${url('/templates/')}">${t('Templates', 'القوالب')}</a></nav>` : ''}
    <button class="search" id="search-button" aria-label="${searchLabel}">${icon('search')}<span>${searchLabel}</span><kbd>/</kbd></button>
    <div class="bar-end">
      <a href="${url('/studio/')}" class="studio-link">${icon('tune')}Mono Studio</a>
      <span class="bar-line"></span>
      ${alternate ? `<a href="${alternate}" class="locale" lang="${ar ? 'en' : 'ar'}" hreflang="${ar ? 'en' : 'ar'}">${ar ? 'EN' : 'عربي'}</a>` : ''}
      <button class="icon-btn" id="theme" aria-label="${t('Dark theme', 'المظهر الداكن')}" aria-pressed="false">${icon('brightness_4')}${icon('brightness_7')}</button>
      <a class="bar-download" href="/downloads/mono-ui-${version}.zip" aria-label="${t('Download Mono UI', 'تنزيل Mono UI')}" download>${icon('file_download')}${t('Download', 'تنزيل')}</a>
    </div>
  </header>
  <aside id="rail">
    <nav aria-label="${t('Documentation', 'التوثيق')}" id="navigation">
      ${sidebar}
      <div class="version"><a href="${url('/releases/')}"><bdi>Mono UI v${version}</bdi></a><span>ArabDev</span></div>
    </nav>
  </aside>
  <dialog id="mobile-nav" aria-label="${t('Navigation', 'التصفح')}">
    <div class="mobile-head">${mark}Mono UI ${iconButton('close', t('Close navigation', 'إغلاق القائمة'), 'data-close')}</div>
  </dialog>
  <main id="content" tabindex="-1"><div class="page">
    ${
      home
        ? ''
        : `<nav class="crumbs" aria-label="${t('Breadcrumbs', 'مسار التنقل')}"><a href="${url('/')}">Mono UI</a>${icon('chevron_right')}${active && section ? `<a href="${url(active[1])}">${active[ar ? 3 : 0]}</a>${icon('chevron_right')}` : ''}<span>${escape(pageName)}</span></nav>
    <div class="hero">
      <div><h1>${escape(titleText)}</h1><p>${escape(lead)}</p></div>
      ${foundation ? `<div class="drawing">${diagram}<button class="proof" data-proof="type" aria-label="${t('Inspect registration mark', 'فحص علامة الطباعة')}">+</button></div>` : ''}
    </div>
    ${tabsHtml}`
    }
    ${html}
    <footer><span><bdi>Mono UI ${version}</bdi> · ArabDev · MIT</span><a href="${url('/learn/')}">${t('Learn', 'تعلّم')}</a><a href="${url('/releases/')}">${t('Release notes', 'سجل الإصدارات')}</a><a href="${url('/contributing/')}">${t('Contribute', 'المساهمة')}</a><a href="${url('/licenses/')}">${t('Licenses and attribution', 'التراخيص ونسب الأعمال')}</a></footer>
  </div></main>
  <dialog id="search-dialog" aria-label="${searchLabel}">
    <div class="search-box">${icon('search')}<input id="query" type="search" placeholder="${searchLabel}" aria-label="${searchLabel}" autofocus autocomplete="off">${iconButton('close', t('Close search', 'إغلاق البحث'), 'data-close')}</div>
    <div class="search-help"><span id="search-count" role="status"></span>${t('↑ ↓ to navigate · Enter to open', 'الأسهم للتنقل · مفتاح الإدخال للفتح')}</div><div id="results"></div>
  </dialog>
  <div role="status" id="status"></div>
</body>
</html>`
}
