import { desk } from './desk-view.js'
import { icon, snippet } from './layout.js'
export function homepage(ar, version, components) {
  const t = (a, b) => (ar ? b : a),
    link = (p) => (ar ? '/ar' : '') + p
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
  return `<section class="welcome">
  <div class="home-width welcome-inner">
    <div class="home-copy"><h1 dir="ltr">Mono UI</h1>
      <p>${t('Classic web controls and compact workspaces in one customizable toolkit.', 'مكتبة واحدة لعناصر الويب الكلاسيكية ومساحات العمل الكثيفة، بمظهر تختاره بنفسك.')}</p>
      <p class="home-stack">${t('Use plain HTML, CSS and JavaScript, or bring the same controls into your framework.', 'استخدم HTML وCSS وJavaScript مباشرةً أو ادمج المكتبة مع إطار عملك.')}</p>
      <div class="home-actions">
        <a class="start" href="${link('/overview/')}">${t('Get started', 'ابدأ الآن')}${icon('arrow_forward')}</a>
        <a href="/downloads/mono-ui-${version}.zip" download>${icon('file_download')}${t('Download', 'تنزيل')}</a>
      </div>
      <div class="home-meta"><bdi>v${version}</bdi> · MIT · <a href="/downloads/mono-ui-${version}-source.zip" download>${t('Source code', 'الشيفرة المصدرية')}</a></div>
    </div>
    <div class="home-demo">${desk(ar)}</div>
  </div>
 </section>
 <div class="home-width getting">
  <section><h2>${t('Quick start', 'بداية سريعة')}</h2><p>${t('Unzip Mono UI and add these lines to your page.', 'فكّ ضغط الحزمة وأضف هذه الأسطر إلى صفحتك.')}</p>
   ${snippet(start)}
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
 <a class="home-more" href="${link('/templates/')}">${t('All templates', 'جميع القوالب')} ${icon('arrow_forward')}</a></div></section>`
}
