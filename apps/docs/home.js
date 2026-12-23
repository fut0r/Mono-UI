import { readFileSync } from 'node:fs'
import { published } from './distribution.js'
import { desk } from './desk-view.js'
import { icon, snippet } from './layout.js'
const hands = readFileSync('stakeholder.svg', 'utf8')
  .replace('<svg ', '<svg aria-hidden="true" focusable="false" ')
  // Only the referenced filter and mask IDs need to survive inline embedding.
  .replace(/ id="i(?:2|[7-9]|1[0-4])"/g, '')
export function homepage(ar, version, components) {
  const t = (a, b) => (ar ? b : a),
    link = (p) => (ar ? '/ar' : '') + p
  const dist = published(version)
  const start = `<link rel="stylesheet" href="css/mono.min.css">
<link rel="stylesheet" href="fonts/roboto/index.css">
<script src="js/mono.min.js" defer></script>

<button class="mono-btn mono-raised mono-primary"
        data-mono-press aria-pressed="false">
  ${t('Follow project', 'متابعة المشروع')}
</button>`
  const tools = [
    [
      'extension',
      '/components/',
      t('Components', 'المكوّنات'),
      t(
        'Try controls, dialogs and tables in ' + components.length + ' guides.',
        'جرّب عناصر التحكم والجداول في ' + components.length + ' دليلًا.',
      ),
    ],
    [
      'format_paint',
      '/typography/',
      t('Typography & fonts', 'الخطوط والطباعة'),
      t('Compare twelve families across scripts.', 'قارن بين اثنتي عشرة عائلة خطوط.'),
    ],
    [
      'insert_emoticon',
      '/icons/',
      t('Icon browser', 'مستعرض الأيقونات'),
      t('Find icons in three collections.', 'ابحث في ثلاث مجموعات من الأيقونات.'),
    ],
    [
      'school',
      '/learn/',
      t('Learn Mono UI', 'تعلّم مونو'),
      t('Build a small application in 20 lessons.', 'ابنِ تطبيقًا صغيرًا في عشرين درسًا.'),
    ],
    [
      'tune',
      '/studio/theme/',
      t('Mono Studio', 'استوديو مونو'),
      t('Choose a palette and export a theme.', 'اختر الألوان وصدّر المظهر.'),
    ],
  ]
  const swatches = [
    ['#4255cb', 'Indigo', 'نيلي'],
    ['#1689ed', 'Blue', 'أزرق'],
    ['#009688', 'Teal', 'أخضر مزرق'],
    ['#ff9800', 'Orange', 'برتقالي'],
    ['#e83868', 'Pink', 'وردي'],
  ]
  const format = [
    ['bold', 'Bold', 'عريض'],
    ['italic', 'Italic', 'مائل'],
    ['underline', 'Underline', 'تحته خط'],
  ]
  const material = (name) =>
    `<span class="mono-material mono-material-${name}" aria-hidden="true"></span>`
  return `<section id="intro" class="welcome" aria-labelledby="product-name">
    <div class="identity">
    <button id="turn-mark" type="button" aria-label="${t('Turn the Mono UI logo', 'تدوير شعار مونو')}" >
      <span aria-hidden="true" class="folded-mark">
        <svg viewBox="0 0 176 150" fill="none" focusable="false">
          <defs>
            <linearGradient id="ribbon" x2="0" y2="1">
              <stop stop-color="var(--fold-light)"/><stop offset="1" stop-color="var(--fold-mid)"/>
            </linearGradient>
            <linearGradient id="reverse" x2=".94" y2=".4">
              <stop stop-color="var(--fold-dark)"/><stop offset="1" stop-color="var(--mark-ink)"/>
            </linearGradient>
          </defs>
          <path fill="var(--fold-dark)" d="M4 7h42l42 58 42-58h42v132l-7 6h-40V81l-42 58-32-43v43l-6 6H4z"/>
          <path fill="url(#reverse)" d="M4 7h42v132H4zM130 7h42v132h-42z"/>
          <path fill="var(--fold-dark)" d="M4 7l42 58v18L4 13zM172 7l-42 58v18l42-70z"/>
          <path fill="url(#ribbon)" d="M88 65l42-58h42L88 123 67 94z"/>
          <path fill="var(--fold-dark)" opacity=".52" d="M88 65l6-8 21 29-6 8z"/>
          <path fill="var(--mark-ink)" d="M4 7h42l63 87-21 29z"/>
          <path stroke="white" stroke-opacity=".28" d="M4 7h42l42 58 42-58h42M5 7l83 116 83-116"/>
        </svg>
      </span>
    </button>
    <h1 id="product-name" dir="ltr">Mono UI</h1>
    <p>${t('A customizable UI toolkit for HTML, CSS and JavaScript.', 'مكتبة واجهات قابلة للتخصيص باستخدام <bdi>HTML وCSS وJavaScript</bdi>.')}</p>
    <nav class="intro-links mono-app" aria-label="${t('Get started', 'ابدأ الآن')}">
      <a class="mono-btn mono-raised mono-primary" href="${link('/overview/')}">${t('Documentation', 'التوثيق')}</a>
      <a class="mono-btn mono-flat" href="#demo">${icon('play_arrow')}${t('Live demo', 'تجربة مباشرة')}</a>
      <a class="mono-btn mono-flat" href="https://github.com/fut0r/Mono-UI">${icon('github')}GitHub</a>
    </nav>
    </div>
    <div class="mark-tools mono-app" role="group" aria-label="${t('Customize the logo and title', 'تخصيص الشعار والعنوان')}">
      <div class="ink-tray mono-card" role="group" aria-label="${t('Logo color', 'لون الشعار')}">
       ${swatches.map(([ink, en, a], i) => `<button type="button" style="--swatch:${ink}" data-ink="${ink}" title="${t(en, a)}" aria-label="${t(en, a)}" aria-pressed="${i === 0}">${material('check')}</button>`).join('')}
      </div>
      <label class="ink-picker mono-btn mono-fab" title="${t('Custom color', 'لون مخصّص')}">
        ${icon('create')}<input type="color" id="custom-ink" value="${swatches[0][0]}" aria-label="${t('Custom logo color', 'لون مخصّص للشعار')}">
      </label>
      <div class="mark-scale">
        <button class="mono-btn mono-icon-btn mono-minimal" type="button" id="shrink" aria-label="${t('Shrink logo', 'تصغير الشعار')}">${material('remove')}</button>
        <input class="mono-range" id="mark-size" type="range" min="70" max="120" step="5" value="100" aria-label="${t('Logo size', 'حجم الشعار')}">
        <button class="mono-btn mono-icon-btn mono-minimal" type="button" id="enlarge" aria-label="${t('Enlarge logo', 'تكبير الشعار')}">${icon('add')}</button>
      </div>
      <div class="title-tools mono-card" role="group" aria-label="${t('Title style', 'نمط العنوان')}">
        ${format.map(([key, en, a]) => `<button class="mono-btn mono-icon-btn mono-minimal" type="button" data-title-style="${key}" aria-pressed="false" title="${t(en, a)}" aria-label="${t(en, a)}">${material('format_' + key)}</button>`).join('')}
      </div>
      <label class="mark-depth mono-switch">${icon('layers')}${t('Shadow', 'الظل')}<input type="checkbox" role="switch" id="mark-shadow" checked></label>
      <button type="button" id="mark-reset" class="mono-btn mono-raised">${icon('refresh')}<span>${t('Reset', 'إعادة الضبط')}</span></button>
    </div>
 </section>
 <section id="demo" tabindex="-1" aria-label="${t('Live demo', 'تجربة مباشرة')}">
  <div class="home-width home-demo">
    <a href="#intro" class="home-more">${icon('close')} ${t('Close demo', 'إغلاق التجربة')}</a>
    ${desk(ar)}
  </div>
 <div class="home-width getting">
  <section><h2>${t('Quick start', 'بداية سريعة')}</h2><p>${t('Unzip Mono UI and add these lines to your page.', 'فكّ ضغط الحزمة وأضف هذه الأسطر إلى صفحتك.')}</p>
   ${snippet(start)}
   ${dist ? `<p class="home-install"><a href="${link('/installation/#npm')}">${t('Install with npm', 'التثبيت عبر npm')}</a> · <a href="${link('/installation/#cdn')}">${t('CDN links', 'روابط CDN')}</a></p>` : ''}
   <a class="home-more" href="${link('/installation/')}">${t('Installation guide', 'دليل التثبيت')} ${icon('arrow_forward')}</a>
  </section>
  <section><h2>${t('Explore the library', 'استكشف المكتبة')}</h2>
   <div class="home-resources">${tools.map(([symbol, dest, name, sub]) => `<a href="${link(dest)}">${icon(symbol)}<span><strong>${name}</strong><small>${sub}</small></span>${icon('chevron_right')}</a>`).join('')}</div>
  </section>
 </div>
 <section class="projects"><div class="home-width"><h2>${t('Start with a working example', 'ابدأ بمثال عملي')}</h2>
 <div class="project-strip">${[
   ['admin', t('Admin dashboard', 'لوحة الإدارة')],
   ['files', t('File manager', 'مدير الملفات')],
   ['arabic', t('Arabic website', 'موقع عربي')],
 ]
   .map(
     ([slug, name]) =>
       `<a href="/templates/${slug}/"><div class="site-thumb"><iframe loading="lazy" inert aria-hidden="true" tabindex="-1" title="${name}" data-preview="/templates/${slug}/"></iframe></div><strong>${name}${icon('arrow_forward')}</strong></a>`,
   )
   .join('')}</div>
 <a class="home-more" href="${link('/templates/')}">${t('All templates', 'جميع القوالب')} ${icon('arrow_forward')}</a></div></section></section>
 <footer class="landing-footer">
   <button type="button" id="hands" aria-label="${t('Animate raised hands', 'تحريك الأيدي المرفوعة')}" aria-pressed="true">${hands}</button>
   <p>${t('Mono UI is open source under the <a href="/licenses/">MIT License</a>.<br>Developed by ArabDev.', '<bdi>Mono UI</bdi> مكتبة مفتوحة المصدر بموجب <a href="/ar/licenses/">رخصة MIT</a>.<br>من تطوير <bdi>ArabDev</bdi>.')}</p>
   <nav aria-label="${t('Explore Mono UI', 'استكشف مونو')}">
     ${[
       ['/installation/', 'Installation', 'التثبيت'],
       ['/components/', 'Components', 'المكوّنات'],
       ['/typography/', 'Typography & fonts', 'الخطوط والطباعة'],
       ['/icons/', 'Icons', 'الأيقونات'],
       ['/templates/', 'Templates', 'القوالب'],
       ['/learn/', 'Learn', 'تعلّم'],
       ['/studio/', 'Mono Studio', 'استوديو مونو'],
       ['/playground/', 'Playground', 'المختبر'],
     ]
       .map(([href, en, arabic]) => `<a href="${link(href)}">${t(en, arabic)}</a>`)
       .join('')}
   </nav>
   <div class="release-links">
    <a class="download-build" href="/downloads/mono-ui-${version}.zip" download>${icon('file_download')}${t('Download', 'تنزيل')} <bdi>v${version}</bdi></a>
    <a href="${link('/downloads/')}">${t('All downloads', 'كل التنزيلات')}</a>
    <a href="https://www.npmjs.com/package/@arabdev/mono-ui">npm</a>
   </div>
   <div class="credits"><bdi>© ArabDev</bdi>
    <a href="${link('/contributing/')}">${t('Contribute', 'المساهمة')}</a>
    <a href="${link('/releases/')}">${t('Release notes', 'سجل الإصدارات')}</a>
    <a href="${link('/licenses/')}">${t('Licenses and attribution', 'التراخيص ونسب الأعمال')}</a>
   </div>
 </footer>`
}
