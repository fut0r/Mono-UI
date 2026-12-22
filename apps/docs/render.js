import { mkdirSync, writeFileSync as write, copyFileSync as copy } from 'node:fs'
import { published } from './distribution.js'
import { guides } from './guides.js'
import { course as lessons } from './lessons.js'
import { homepage } from './home.js'
import { lessonProjects } from './lesson-projects.js'
import { bench, demoData } from './demos.js'
import { localize } from './localize.js'

import { layout, nav, tabs, siteUrl, icon, escape } from './layout.js'
import {
  utilityPage,
  licenses,
  tokenPage,
  library,
  scalePage,
  pairings,
  pairs,
  usage,
  styles,
} from './pages.js'

const categoryNames = [
  'الإجراءات',
  'النماذج',
  'التنقل',
  'الأسطح',
  'النوافذ والقوائم',
  'التنبيهات',
  'عرض البيانات',
  'أدوات التطبيقات',
]
function directory(components, ar, groups) {
  const categories = Array.from(new Set(components.map((c) => c.category)))
  return `<label class="catalog-search">${icon('search')}<input type="search" id="component-filter" placeholder="${ar ? 'تصفية المكوّنات' : 'Filter components'}" aria-label="${ar ? 'تصفية المكوّنات' : 'Filter components'}"></label>
 <div class="catalog-list">${categories
   .map(
     (name, i) => `<section id="${groups[i]}"><h2>${ar ? categoryNames[i] : name}</h2>
 <div>${components
   .filter((c) => c.category === name)
   .map(
     (c) =>
       `<a data-component="${c.slug}" href="/components/${c.slug}/">${ar ? c.arName : c.name}${c.status === 'experimental' ? ` <small>${ar ? 'تجريبي' : 'Experimental'}</small>` : ''}${icon('chevron_right')}</a>`,
   )
   .join('')}</div></section>`,
   )
   .join('')}</div>
 <p id="component-empty" role="status" hidden>${ar ? 'لا توجد نتائج' : 'No matching components.'}</p>`
}
import { componentPage } from './component-guide.js'
function contents(html, ar) {
  const headings = []
  const output = html.replace(
    /<h2(?: id="([a-z][\w-]*)")?>([^<>]{2,95})<\/h2>/g,
    (full, explicit, label) => {
      const id = explicit || 'section-' + (headings.length + 1)
      headings.push(`<a href="#${id}">${label}</a>`)
      return `<h2 id="${id}">${label}</h2>`
    },
  )
  if (headings.length < 2) return html
  return `<details class="contents"><summary>${ar ? 'في هذه الصفحة' : 'On this page'}</summary>${headings.join('')}</details>${output}`
}
export function renderDocs(options) {
  const { version, components, templates, catalog, groups } = options
  const lessonGuides = lessonProjects(version)
  const categories = Array.from(new Set(components.map((c) => c.category)))
  const pages = []
  const destinations = new Set()
  const baseLessons = lessons(),
    arLessons = lessons(true)
  copy('stakeholder.svg', 'site/stakeholder.svg')
  mkdirSync('site/demos', { recursive: true })
  for (const item of [...components, ...baseLessons, ...arLessons])
    write(`site/demos/${item.slug}.json`, JSON.stringify(demoData(item)))
  for (const ar of [false, true]) {
    const t = (en, a) => (ar ? a : en)
    const u = (path) => (ar ? '/ar' : '') + path
    const course = ar ? arLessons : baseLessons
    const translate = (path, markup) =>
      (ar ? localize(path, markup) : markup)
        .replaceAll('href="/?family=', 'href="/typography/?family=')
        .replaceAll('href="/"', 'href="/typography/"')
    function page(route, title, lead, html, extra = {}) {
      const path = u(route)
      if (destinations.has(path)) throw Error('Duplicate page ' + path)
      destinations.add(path)
      const alternate = route === '/404.html' ? undefined : ar ? route : '/ar' + route
      const useContents =
        !extra.home &&
        !['/typography/', '/templates/', '/licenses/', '/studio/', '/studio/theme/'].includes(route)
      pages.push({
        path,
        version,
        title,
        lead,
        alternate,
        html: useContents ? contents(html, ar) : html,
        ...extra,
      })
    }
    page(
      '/',
      'Mono UI',
      t(
        'An independent web interface toolkit with scoped themes and plain HTML, CSS and JavaScript.',
        'مكتبة مستقلة لبناء واجهات الويب بلغة HTML وCSS وJavaScript مع تحكم في المظهر والكثافة.',
      ),
      homepage(ar, version, components),
      { home: true, live: true, pageScript: 'desk', style: 'home' },
    )
    guides({ ...options, page, ar, course, utilityPage, licenses, translate })
    const type = (path, html, opts) =>
      page(
        path,
        t('Typography & Fonts', 'الخطوط والطباعة'),
        t(
          'Preview 12 open-source font families, compare weights, and customize typography for your interface.',
          'عاين اثنتي عشرة عائلة خطوط مفتوحة المصدر، وقارن الأوزان وخصّص الخطوط لواجهتك.',
        ),
        translate(path, html),
        opts,
      )
    type('/typography/', library(catalog), { pageScript: 'gallery' })
    type('/scale/', scalePage())
    type('/pairings/', pairings(catalog), { sheets: [...new Set(pairs.flatMap((p) => p.slice(1, 3)))] })
    type('/usage/', usage(version), {
      sheets: ['roboto-slab', 'tajawal'],
      css: Object.values(styles).join('\n'),
    })
    page(
      '/tokens/',
      t('Design tokens', 'خصائص التصميم'),
      t(
        'Customize theme values and typography at the root or within a section.',
        'خصّص قيم المظهر والخطوط للمستند أو ضمن قسم معين.',
      ),
      translate('/tokens/', tokenPage()),
    )
    page(
      '/components/',
      t('Components', 'المكوّنات'),
      t(
        'Find a control, inspect its markup and try the example.',
        'ابحث عن عنصر تحكم وتعرّف على شيفرته وجرّب المثال.',
      ),
      directory(components, ar, groups),
    )
    for (const c of components)
      page(
        '/components/' + c.slug + '/',
        ar ? c.arName : c.name,
        ar ? c.arDescription : c.description,
        componentPage(c, ar, components, groups[categories.indexOf(c.category)]),
        { section: '/components/', pageScript: 'playground' },
      )
    page(
      '/playground/',
      t('Playground', 'المختبر'),
      t(
        'Edit the code and choose Run. The preview runs in a separate sandbox.',
        'عدّل الشيفرة واضغط تشغيل. تعمل المعاينة في إطار معزول.',
      ),
      bench('button', ar, [...components, ...course]),
      { pageScript: 'playground' },
    )
    page(
      '/learn/',
      t('Learn Mono UI', 'تعلّم مونو'),
      t(
        'Twenty hands-on lessons from a single control to a small application.',
        'عشرون درسًا عمليًا من عنصر تحكم واحد إلى تطبيق صغير.',
      ),
      `<ol class="lessons">${course.map((item, i) => `<li><a href="/learn/${i + 1}/"><span>${String(i + 1).padStart(2, '0')}</span>${item.name}${icon('chevron_right')}</a></li>`).join('')}</ol>`,
    )
    course.forEach((item, i) => {
      const next = i === course.length - 1 ? '/templates/' : '/learn/' + (i + 2) + '/'
      page(
        '/learn/' + (i + 1) + '/',
        item.name,
        item.description,
        `${bench(item.slug, ar)}
      ${lessonGuides(i + 1, ar)}
      <div class="prose"><h2>${t('Common mistake', 'خطأ شائع')}</h2><p>${item.mistake}</p>
      <h2>${t('Try it', 'جرّب بنفسك')}</h2><p>${item.exercise}</p><h2>${t('Check your work', 'تحقّق من النتيجة')}</h2><p>${escape(item.checkpoint)}</p>
      <div class="actions"><a class="action" href="${item.related}">${t('Related guide', 'دليل ذو صلة')}</a>
      <a class="action raised" href="${next}">${i === course.length - 1 ? t('Browse templates', 'القوالب') : t('Next lesson', 'الدرس التالي')}${icon('arrow_forward')}</a></div></div>`,
        { section: '/learn/', pageScript: 'playground' },
      )
    })
    if (!ar)
      page(
        '/404.html',
        'Page not found',
        'This documentation page could not be found.',
        '<a class="action" href="/">Return home</a><button class="type-mark" data-proof="folio" aria-label="Inspect a loose page">[ 404 ]</button>',
      )
    const search = [
      ...Object.values(nav)
        .flat()
        .map(([label, url, , a]) => [ar ? a : label, u(url)]),
      ...(published(version)
        ? [
            [
              t('Install @arabdev/mono-ui with npm', 'تثبيت @arabdev/mono-ui عبر npm'),
              u('/installation/#npm'),
            ],
            [
              t('CDN links · jsDelivr and UNPKG', 'روابط CDN · jsDelivr وUNPKG'),
              u('/installation/#cdn'),
            ],
          ]
        : []),
      ...tabs.map(([label, path, a]) => [ar ? a : label, u(path)]),
      ...components.map((c) => [ar ? c.arName : c.name, u('/components/' + c.slug + '/')]),
      ...course.map((lesson, i) => [lesson.name, u('/learn/' + (i + 1) + '/')]),
      ...catalog.map(({ name, slug }) => [name, u('/typography/?family=' + slug)]),
      ...templates.map(({ name, slug }) => [name, '/templates/' + slug + '/']),
    ]
    write('site/' + (ar ? 'search-ar' : 'search') + '.json', JSON.stringify(search))
  }
  for (const data of pages) {
    const { path } = data
    const dest = 'site' + path + (path.endsWith('/') ? 'index.html' : '')
    if (path.endsWith('/')) mkdirSync('site' + path, { recursive: true })
    if (path.startsWith('/ar/'))
      data.html = data.html.replace(/href="(\/[^"?#]*\/)([?#][^"]*|)"/g, (match, p, q) =>
        destinations.has('/ar' + p) ? `href="/ar${p}${q}"` : match,
      )
    if (path.startsWith('/ar/')) {
      data.html = data.html
        .replaceAll('<pre tabindex="0">', '<pre dir="ltr" tabindex="0">')
        .replaceAll(
          'aria-label="Copy code" title="Copy code"',
          'aria-label="نسخ الشيفرة" title="نسخ الشيفرة"',
        )
    }
    write(dest, layout(data))
  }
  write(
    'site/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages
      .filter((p) => p.path.endsWith('/'))
      .map((p) => `<url><loc>${siteUrl}${p.path}</loc></url>`)
      .join('')}</urlset>`,
  )
  write('site/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`)
  mkdirSync('site/press/001', { recursive: true })
  for (const file of ['index.html', 'reader.css', 'reader.js'])
    copy('apps/docs/press/' + file, 'site/press/001/' + file)
  mkdirSync('site/icons', { recursive: true })
  for (const file of [
    'icons/LICENSE',
    'mark.svg',
    'control-sheet.svg',
    'docs.css',
    'docs.js',
    'theme.js',
    'gallery.js',
    'studio.js',
    'studio.css',
    'proof.js',
    'site.css',
    'home.css',
    'desk.js',
    'workbench.css',
    'playground.js',
    'customizer.js',
    'customizer.css',
    'icons-page.js',
    'icons-page.css',
  ])
    copy('apps/docs/' + file, 'site/' + file)
}
