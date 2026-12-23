import { snippet, escape, icon } from './layout.js'
import { published } from './distribution.js'
import { installation } from './installation.js'
import { bench } from './demos.js'
import { breakpoints, themes } from '../../packages/core/src/system.js'

export function guides({
  page,
  ar,
  course,
  templates,
  release,
  version,
  metrics,
  utilityPage,
  licenses,
  catalog,
  translate,
}) {
  const t = (en, a) => (ar ? a : en)
  const u = (path) => (ar ? '/ar' : '') + path
  const link = (path, label) => `<a href="${u(path)}">${label}</a>`
  const guide = (path, title, lead, body, extra) =>
    page(path, title, lead, `<div class="prose">${body}</div>`, extra)
  const def = (rows) =>
    `<dl class="tokens">${rows.map(([name, desc]) => `<div><dt dir="ltr">${escape(name)}</dt><dd>${desc}</dd></div>`).join('')}</dl>`
  const h = (heading, text) => `<h2>${heading}</h2><p>${text}</p>`
  const dist = published(version)
  const archive =
    dist && dist.version !== version
      ? `<p>${link('/installation/#archive', t(`Install Mono UI ${version} from the local npm archive`, `تثبيت مونو <bdi>${version}</bdi> من حزمة npm المحلية`))}</p>`
      : ''
  const channels = dist
    ? `${archive}<p><a href="${dist.npm}"><bdi dir="ltr">${dist.spec}</bdi></a> · ${link('/installation/#npm', t('Install with npm', 'التثبيت عبر npm'))} · ${link('/installation/#cdn', t('CDN links', 'روابط CDN'))}</p>`
    : ''
  const example = `<!doctype html>
<html lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t('My library', 'مكتبتي')}</title>
<link rel="stylesheet" href="css/mono.min.css">
<link rel="stylesheet" href="fonts/roboto/index.css">
<link rel="stylesheet" href="fonts/noto-sans-arabic/index.css">
<script src="js/mono.min.js" defer></script>
<body class="mono-app">
  <main class="mono-container">
    <h1 class="mono-headline">${t('My library', 'مكتبتي')}</h1>
    <button class="mono-btn mono-raised mono-primary"
            data-mono-toggle="books">${t('Reading list', 'قائمة القراءة')}</button>
    <p id="books" hidden>${t('A guide to Cairo', 'دليل القاهرة')}</p>
  </main>
</body>
</html>`
  guide(
    '/overview/',
    t('Get started', 'البداية'),
    t(
      'Mono UI is an independent toolkit for building web interfaces. Start with a reading list in one HTML file.',
      'مونو مكتبة مستقلة لبناء واجهات الويب. ابدأ بقائمة قراءة في ملف HTML واحد.',
    ),
    h(
      t('When to use Mono UI', 'متى تستخدم مونو؟'),
      t(
        'Use Mono UI when you want CSS classes for layout and native controls with optional JavaScript behavior. It works with static pages, server-rendered HTML and component frameworks. You need a text editor and a modern browser.',
        'استخدم مونو لتنسيق الصفحة وعناصر التحكم الأصلية بفئات CSS وإضافة التفاعل بملف JavaScript اختياري. تعمل المكتبة مع الصفحات الثابتة والعرض على الخادم وأطر العمل. تحتاج إلى محرر نصوص ومتصفح حديث.',
      ),
    ) +
      h(
        t('Create your first page', 'أنشئ صفحتك الأولى'),
        `<a href="/downloads/${release}.zip" download>${t('Download the compiled ZIP', 'نزّل الحزمة المجمعة')}</a>. ${t('Extract it. Save the following as index.html beside css, fonts and js. Open it and choose Reading list.', 'فكّ الضغط واحفظ المثال باسم index.html بجوار مجلدات css وfonts وjs. افتح الملف واضغط زر قائمة القراءة.')}`,
      ) +
      snippet(example) +
      channels +
      h(
        t('Understand the markup', 'افهم الشيفرة'),
        t(
          'The mono-btn class sets dimensions and typography. The raised and primary modifiers add depth and color. The script connects the trigger to the paragraph by ID. Press Enter twice to reveal and hide the title.',
          'تحدد mono-btn أبعاد الزر وخطّه. تضيف الفئتان الأخريان الظل واللون. يربط السكربت الزر بالفقرة عبر المعرّف. اضغط الإدخال مرتين لإظهار العنوان وإخفائه.',
        ),
      ) +
      `<ol>${[
        ['/icons/', t('Add an icon with an accessible name', 'أضف أيقونة باسم واضح')],
        ['/layout/', t('Use a responsive grid', 'رتّب الكتب في شبكة متجاوبة')],
        ['/customization/', t('Change your primary color', 'عدّل اللون الأساسي')],
        ['/learn/18/', t('Serve and verify the page', 'انشر الصفحة وتحقق منها')],
      ]
        .map(([dest, name]) => `<li>${link(dest, name)}</li>`)
        .join(
          '',
        )}</ol><div class="actions"><a class="action raised" href="${u('/learn/1/')}">${t('Start the lessons', 'ابدأ الدروس')}</a>${link('/installation/', t('Other installation methods', 'طرق التثبيت الأخرى'))}</div>`,
  )
  page(
    '/installation/',
    t('Installation', 'التثبيت'),
    dist
      ? t(
          'Use npm with a bundler, copy a CDN example into an HTML page, or serve the files yourself.',
          'استخدم npm مع أداة بناء، أو انسخ مثال CDN إلى صفحة HTML، أو استضف الملفات بنفسك.',
        )
      : t(
          'Install from the compiled ZIP or the local npm archive.',
          'ثبّت المكتبة من ملف ZIP أو من حزمة npm المحلية.',
        ),
    installation({ ar, version, release, example }),
  )
  guide(
    '/foundations/',
    t('Foundations', 'الأساسيات'),
    t(
      'Build a visual hierarchy with color, space, text and elevation.',
      'نظّم المعلومات باللون والمسافة والخط والظل.',
    ),
    h(
      t('Semantic colors', 'دلالات الألوان'),
      t(
        'Pick a role first. Pair every status with readable text. These swatches show the default palette.',
        'اختر الدور أولًا. وضّح الحالة بالكلمات مع اللون. تمثل العينات اللوحة الافتراضية.',
      ),
    ) +
      `<div class="swatches">${['primary', 'secondary', 'success', 'warning', 'danger', 'info', 'neutral'].map((k) => `<span><i style="background:var(--mono-${k})"></i>${k}</span>`).join('')}</div>` +
      h(
        t('Spacing and elevation', 'التباعد والارتفاع'),
        t(
          'The spacing unit is 8px. Use half a unit between a caption and its field. Keep resting cards at level 1 and reserve higher levels for floating surfaces.',
          'وحدة التباعد 8 بكسل. افصل الحقل عن وصفه بنصف وحدة. استخدم المستوى الأول للبطاقات والمستويات الأعلى للأسطح العائمة.',
        ),
      ) +
      `<div class="mono-cluster depth">${[1, 2, 3, 4, 5].map((n) => `<span class="mono-elevation-${n}">${n}</span>`).join('')}</div>` +
      h(
        t('Focus and motion', 'التركيز والحركة'),
        t(
          'Use mono-app on a local container to enable focus outlines and inherited colors. Set data-mono-ripple="off" or data-mono-motion="off" on the region. Respect the device’s reduced-motion setting.',
          'ضع mono-app على الحاوية لتفعيل حدود التركيز والألوان الموروثة. عطّل التموج أو الحركة عبر data-mono-ripple="off" أو data-mono-motion="off". احترم تفضيل المستخدم لتقليل الحركة.',
        ),
      ) +
      `<p>${link('/typography/', t('Typography', 'الخطوط'))} · ${link('/icons/', t('Icon browser', 'الأيقونات'))} · ${link('/tokens/', t('All tokens', 'خصائص التصميم'))}</p>`,
  )
  guide(
    '/layout/',
    t('Layout', 'التخطيط'),
    t(
      'Arrange a page on twelve tracks with logical start and end spacing.',
      'رتّب الصفحة على اثني عشر عمودًا بهوامش تراعي اتجاه اللغة.',
    ),
    def([
      [
        '.mono-container / .mono-container-fluid',
        t(
          'Centered 1170px maximum or full width, with half-gutters on each side.',
          'حاوية بحد أقصى 1170 بكسل أو بعرض الصفحة مع نصف فجوة على الجانبين.',
        ),
      ],
      [
        '.mono-row / .mono-col-1 … 12',
        t(
          'Each child spans twelve columns until a span is assigned.',
          'يشغل كل عنصر داخل الشبكة صفًا كاملًا حتى تحدّد عرضه.',
        ),
      ],
      [
        '.mono-stack / .mono-cluster / .mono-split',
        t(
          'Vertical flow, wrapping inline group or spaced ends.',
          'ترتيب رأسي أو مجموعة أفقية تلتف أو عنصران على الطرفين.',
        ),
      ],
      [
        '.mono-section / .mono-divider',
        t('Vertical section padding and a horizontal rule.', 'حشوة رأسية وفاصل أفقي.'),
      ],
      ...Object.entries(breakpoints).map(([k, n]) => [
        '.mono-col-' + k + '-6',
        t('Half width from ', 'نصف العرض بدءًا من ') + n + 'px',
      ]),
    ]) +
      h(
        t('Try a breakpoint', 'جرّب نقطة تحوّل'),
        t(
          'Select 375px and 768px below. The two panels change from stacked to side by side.',
          'اختر 375 ثم 768 بكسل. ينتقل القسمان من الترتيب الرأسي إلى الأفقي.',
        ),
      ) +
      bench(course[2].slug, ar),
    { pageScript: 'playground' },
  )
  page(
    '/utilities/',
    t('CSS utilities', 'أدوات CSS'),
    t(
      'Link css/utilities.css after the main stylesheet to opt in.',
      'اربط css/utilities.css بعد ملف التنسيق الرئيسي لتفعيل الأدوات.',
    ),
    `<div class="prose">${def([
      [
        '.mono-m-0 … 6 / .mono-p-0 … 6',
        t(
          'Margin or padding in multiples of spacing. Steps are 0, ½, 1, 2, 3, 4, 6. Insert x, y, s, e, t or b after m or p for an axis or edge.',
          'هامش أو حشوة بمضاعفات وحدة التباعد. القيم 0، ½، 1، 2، 3، 4، 6. أضف x أو y أو s أو e أو t أو b لتحديد المحور أو الحافة.',
        ),
      ],
      [
        '.mono-d-flex / .mono-d-grid / .mono-d-none',
        t(
          'Choose a display mode. Block, inline and inline-flex are available too.',
          'اختر طريقة العرض. تتوفر أيضًا block وinline وinline-flex.',
        ),
      ],
      [
        '.mono-grow / .mono-flex-wrap / .mono-flex-column',
        t(
          'Grow a flex child, wrap or switch to a column.',
          'مدّد العنصر أو اسمح بالالتفاف أو غيّر الاتجاه إلى عمود.',
        ),
      ],
      [
        '.mono-items-center / .mono-justify-between / .mono-justify-center',
        t('Align flexible content.', 'حاذِ عناصر الحاوية المرنة.'),
      ],
      [
        '.mono-w-full / .mono-h-full / .mono-mx-auto',
        t('Full size or automatic inline margins.', 'تمدد كلي أو هوامش أفقية تلقائية.'),
      ],
      [
        '.mono-hide-md / .mono-show-md',
        t(
          'The first class hides the element at 960px and above. The second hides it below 960px. Replace md with sm, lg or xl for other breakpoints.',
          'يُخفي الصنف الأول العنصر عند عرض 960 بكسل فأكثر، ويُخفيه الثاني عند عرض أقل من 960 بكسل. يمكنك استبدال md بأحد الخيارات sm أو lg أو xl.',
        ),
      ],
      [
        '.mono-text-primary / .mono-bg-primary',
        t(
          'Use a semantic color suffix. Verify contrast on custom themes.',
          'اختر لاحقة اللون الدلالي وتحقق من التباين.',
        ),
      ],
      [
        '.mono-border / .mono-rounded / .mono-elevation-0 … 5',
        t('Control border, shape and shadow.', 'تحكم في الإطار والشكل والظل.'),
      ],
      [
        '.mono-overflow-auto / .mono-overflow-hidden / .mono-invisible',
        t(
          'Scroll, clip or hide without removing layout space.',
          'مرّر أو اقتصّ أو أخفِ مع الاحتفاظ بالمساحة.',
        ),
      ],
    ])}</div>` + translate('/utilities/', utilityPage()),
  )
  guide(
    '/customization/',
    t('Customization', 'التخصيص'),
    t(
      'Change a single surface or the entire application without modifying library files.',
      'غيّر سطحًا واحدًا أو التطبيق كاملًا دون تعديل ملفات المكتبة.',
    ),
    `<div class="theme-samples">${Object.keys(themes)
      .map(
        (name) =>
          `<section class="mono-app mono-p-3" data-mono-theme="${name}"><strong>${name}</strong><span class="mono-text-primary">Aa</span></section>`,
      )
      .join('')}</div>` +
      h(
        t('Choose theme and density', 'اختر المظهر والكثافة'),
        t(
          'Classic is the default. Use compact, standard or comfortable independently. Add a scoped rule after the library for local overrides.',
          'المظهر الكلاسيكي هو الافتراضي. استخدم compact أو standard أو comfortable باستقلال عن المظهر ثم ضع التعديلات المحلية بعد ملف المكتبة.',
        ),
      ) +
      snippet(
        '<section class="mono-app" data-mono-theme="professional" data-mono-density="compact">\n  <button class="mono-btn mono-raised">OK</button>\n</section>',
      ) +
      snippet(
        'import { setTheme, createTheme } from "@arabdev/mono-ui";\nconst restore = setTheme(document.body, "dark", "comfortable");\nconst css = createTheme({ "--mono-primary": "#00695c" }, ".brand");\nrestore();',
        'JS',
      ) +
      `<p>${t('The helper returns a CSS string for your build or style element. Use hex colors, CSS lengths, a duration in ms and opacity between 0 and 1.', 'تعيد الدالة نص CSS للبناء أو لعنصر تنسيق. أدخل ألوانًا سداسية وأطوال CSS ومدة بالمللي ثانية وشفافية بين 0 و1.')}</p>
  <p>${link('/studio/theme/', t('Build a custom theme', 'أنشئ مظهرًا مخصصًا'))} · ${link('/tokens/', t('Token reference', 'مرجع الخصائص'))}</p>`,
  )
  guide(
    '/api/',
    t('JavaScript API', 'واجهة JavaScript'),
    t(
      'Mount once per subtree and dispose when you remove it.',
      'هيّئ كل فرع مرة واحدة وحرّر موارده عند إزالته.',
    ),
    h(
      t('Browser script and ESM', 'السكربت ووحدات ESM'),
      t(
        'The browser build exposes MonoUI and initializes existing markup. ESM imports have no DOM side effects. Pass a Document, Element or ShadowRoot to init after rendering.',
        'ينشئ سكربت المتصفح الكائن MonoUI ويهيّئ العناصر الموجودة. لا تغير وحدات ESM الصفحة عند استيرادها. مرّر المستند أو العنصر أو ShadowRoot إلى init بعد العرض.',
      ),
    ) +
      h(
        t('Mount a dialog', 'تهيئة حوار'),
        t(
          'Use the following markup in the page body. Load the module after rendering the section. The trigger opens the dialog and the close handler reports the chosen value.',
          'ضع الترميز التالي داخل الصفحة وحمّل الوحدة بعد عرض القسم. يفتح الزر الحوار ويعرض معالج الإغلاق القيمة المختارة.',
        ),
      ) +
      snippet(`<section id="review">
  <button class="mono-btn" data-mono-open="review-dialog">${t('Review', 'مراجعة')}</button>
  <dialog id="review-dialog" class="mono-dialog" aria-label="${t('Review', 'مراجعة')}">
    <button class="mono-btn" data-mono-close value="confirmed">${t('Confirm', 'تأكيد')}</button>
  </dialog>
</section>`) +
      snippet(
        `import "@arabdev/mono-ui/css";
import { init } from "@arabdev/mono-ui";

const root = document.querySelector("#review");
const cleanup = init(root);
function onClose(event) {
  console.log(event.detail.value);
}
root.addEventListener("mono:close", onClose);

// Call before removing this view.
export function unmount() {
  root.removeEventListener("mono:close", onClose);
  cleanup();
}`,
        'JS',
      ) +
      h(
        t('Lifecycle and errors', 'دورة الحياة والأخطاء'),
        t(
          'Initialize new fragments after inserting them. Repeating init reuses existing instances. Each controller takes a matching DOM element. A missing element throws TypeError. Call instance.dispose() before reusing its node.',
          'هيّئ الأجزاء الجديدة بعد إدراجها. تكرار init يعيد استخدام النسخ. يحتاج كل متحكم إلى عنصر مناسب وإلا يحدث TypeError. استدعِ dispose قبل إعادة استخدام العنصر.',
        ),
      ) +
      def([
        [
          'Dialog / CommandPalette',
          t(
            'open(trigger?), close(value?). Cancel mono:beforeopen with preventDefault(). Listen for mono:open and mono:close.',
            'استخدم open وclose. ألغِ الفتح عبر preventDefault في mono:beforeopen وراقب mono:open وmono:close.',
          ),
        ],
        [
          'Tabs / DataTable',
          t(
            'select(tab), sort(column, ascending). Pass a tab element or a zero-based column index.',
            'مرّر عنصر التبويب إلى select أو رقم العمود بدءًا من الصفر إلى sort.',
          ),
        ],
        [
          'Menu / Popover / Tooltip / Snackbar / Tree / SearchSelect / SplitPane',
          t(
            'Use the matching component page for required markup, events and keys.',
            'راجع صفحة المكوّن لمعرفة الترميز والأحداث والمفاتيح.',
          ),
        ],
      ]) +
      h(
        t('Framework adapters', 'دمج الأطر'),
        t(
          'Scope initialization to a mounted ref and return the cleanup function to the framework.',
          'احصر التهيئة في مرجع عنصر مركّب ومرّر دالة التنظيف إلى إطار العمل.',
        ),
      ) +
      `<p>${link('/learn/16/#frameworks', t('Download and run the React, Vue and Svelte projects', 'تنزيل مشاريع React وVue وSvelte وتشغيلها'))}</p>
      <p>${link('/learn/18/#build', t('Build and publish a static site with Vite', 'بناء موقع ثابت ونشره باستخدام Vite'))}</p>`,
  )
  const arabicTemplates = {
    starter: ['صفحة بداية', 'أضف مهام إلى قائمة العمل وجرّب تغيير المظهر.'],
    portfolio: ['معرض أعمال شخصي', 'صفِّ مشاريع التصميم حسب الفئة واقرأ قصة كل مشروع.'],
    blog: ['مدونة', 'تصفّح مقالات عن المدينة واضبط حجم الخط للقراءة.'],
    auth: ['تسجيل الدخول', 'جرّب تسجيل الدخول باسم مستعار ورمز تجريبي.'],
    documentation: ['موقع توثيق', 'ابحث في الدليل المحلي وانسخ أمثلة الشيفرة.'],
    company: ['موقع شركة', 'حدّد مواصفات طلب الطباعة واحسب التكلفة التقديرية.'],
    forum: ['منتدى', 'تصفّح الأسئلة وأضف ردًا وشارك في التصويت.'],
    admin: ['لوحة الإدارة', 'قارن أداء الفروع في تنفيذ الطلبات.'],
    data: ['إدارة البيانات', 'ابحث في المخزون ورتّب السجلات وحرّرها ثم صدّرها بصيغة JSON.'],
    files: ['مدير الملفات', 'نزّل ملفات تجريبية وجرّب استعادة الملفات المحذوفة.'],
    developer: ['أدوات المطوّرين', 'شغّل محاكاة لعملية البناء وتابع السجلات.'],
    desktop: ['تطبيق مكتبي', 'استخدم الملاحظات والمؤقّت في نافذتين مستقلتين.'],
    arabic: ['موقع عربي', 'اكتشف فعاليات ثقافية وجرّب حجز مقعد في واجهة من اليمين إلى اليسار.'],
  }
  page(
    '/templates/',
    t('Examples & templates', 'الأمثلة والقوالب'),
    t(
      'Explore working applications with sample data. Each ZIP contains the complete local project and instructions.',
      'جرّب تطبيقات ببيانات توضيحية. يضم كل ملف مضغوط المشروع محليًا مع التعليمات.',
    ),
    `<div class="template-grid">${templates
      .map(({ slug, name, description }) => {
        const [title, summary] = ar ? arabicTemplates[slug] : [name, description]
        return `<article><div class="site-thumb"><iframe title="${escape(title)}" inert loading="lazy" aria-hidden="true" tabindex="-1" data-preview="/templates/${slug}/"></iframe></div><section><h2>${escape(title)}</h2><p>${escape(summary)}</p>
    <div class="actions"><a class="action" href="/templates/${slug}/">${t('Preview', 'معاينة')}${icon('open_in_new')}</a><a class="action" download href="/downloads/${slug}-template.zip">${icon('file_download')} ZIP</a><a href="/templates/${slug}/README.md">${t('Setup', 'الإعداد')}</a></div></section></article>`
      })
      .join('')}</div>`,
  )
  page(
    '/icons/',
    t('Icons', 'الأيقونات'),
    t(
      'Choose a collection, search by name and copy the markup into your project.',
      'اختر مجموعة وابحث بالاسم وانسخ الترميز إلى مشروعك.',
    ),
    '<div id="icon-browser"></div>',
    { pageScript: 'icons-page', style: 'icons-page' },
  )
  const studioNav = (onTheme) =>
    `<nav class="tabs" aria-label="Mono Studio"><a href="${u('/studio/')}" ${onTheme ? '' : 'aria-current="page"'}>${t('Typography', 'الخطوط')}</a><a href="${u('/studio/theme/')}" ${onTheme ? 'aria-current="page"' : ''}>${t('Theme & components', 'المظهر والمكوّنات')}</a></nav>`
  page(
    '/studio/',
    'Mono Studio',
    t(
      'Edit a type theme, preview it in English and Arabic, and export your settings.',
      'عدّل الخطوط وعاينها بالعربية والإنجليزية وصدّر الإعدادات.',
    ),
    '<div id="studio"></div>',
    { pageScript: 'studio', subnav: studioNav(false) },
  )
  page(
    '/studio/theme/',
    'Mono Studio',
    t(
      'Customize the palette and controls, then download a build for your project.',
      'خصّص الألوان وعناصر التحكم ونزّل نسخة لمشروعك.',
    ),
    '<div id="customizer"></div>',
    { pageScript: 'customizer', style: 'customizer', subnav: studioNav(true), section: '/studio/' },
  )
  const credits = `<div class="prose"><p>${t('Mono UI code and documentation are available under the', 'شيفرة مونو وتوثيقها متاحان وفق رخصة')} <a href="/LICENSE">MIT</a>. <a href="/icons/NOTICE.md">${t('Icon sources and licenses', 'مصادر الأيقونات وتراخيصها')}</a> · <a href="/editor-licenses.txt">${t('Editor licenses', 'تراخيص المحرر')}</a></p></div>`
  page(
    '/licenses/',
    t('Licenses', 'التراخيص'),
    t('Credits, versions and original licenses.', 'المساهمون والإصدارات والتراخيص الأصلية.'),
    credits + translate('/licenses/', licenses(catalog)),
  )
  guide(
    '/downloads/',
    t('Downloads', 'التنزيلات'),
    `Mono UI ${version} · MIT`,
    (version.includes('-')
      ? `<p class="mono-callout">${t('Release candidate for evaluation. Install from the files below. The npm registry and public CDNs are not distribution channels for this build.', 'نسخة مرشّحة للتقييم. ثبّتها من الملفات أدناه. لا تُوزَّع هذه النسخة عبر سجل npm أو شبكات توصيل المحتوى العامة.')}</p>`
      : dist
        ? channels +
          snippet(dist.command, 'Shell') +
          `<h2>${t(`Offline downloads for ${version}`, `ملفات الإصدار ${version} للاستخدام دون اتصال`)}</h2>`
        : link('/installation/', t('Installation instructions', 'إرشادات التثبيت'))) +
      [
        [release + '.zip', t('Compiled library and examples', 'المكتبة المجمعة والأمثلة')],
        ['arabdev-' + release + '.tgz', t('Local npm package', 'حزمة npm محلية')],
        [release + '-source.zip', t('Source, documentation and tests', 'المصدر والتوثيق والاختبارات')],
        ['SHA256SUMS.txt', t('SHA-256 checksums', 'بصمات SHA-256')],
      ]
        .map(
          ([file, label]) =>
            `<a class="download-row" href="/downloads/${file}" download>${icon('file_download')}<span>${label}<small dir="ltr">${file}</small></span></a>`,
        )
        .join('') +
      `<h2>${t('Individual font families', 'عائلات الخطوط المنفردة')}</h2>${catalog.map((font) => `<a class="download-row" href="/downloads/${font.slug}.zip" download>${icon('file_download')}${font.name}</a>`).join('')}`,
  )
  const releaseEntry = (number, title, changes) => {
    const tag = `<bdi dir="ltr">v${number}</bdi>`
    const heading = t(`v${number} · ${title}`, `${title} · v${number}`)
    return `<h2 id="v${number.replaceAll('.', '-')}">${heading}</h2>
      <ul>${changes.map((change) => `<li>${change}</li>`).join('')}</ul>
      <p><a href="https://github.com/fut0r/Mono-UI/releases/tag/v${number}">${t(`View ${tag} on GitHub`, `عرض الإصدار ${tag} على GitHub`)}</a></p>`
  }
  guide(
    '/releases/',
    t('Release notes', 'سجل الإصدارات'),
    `Mono UI ${version} · ${version.includes('-') ? t('Release candidate', 'إصدار مرشّح') : t('Stable release', 'إصدار مستقر')}`,
    channels +
      releaseEntry('1.0.2', t('Individual component styles', 'أنماط مستقلة لكل مكوّن'), [
        t(
          `You can now ${link('/installation/#components', 'import CSS for any of the 74 components')} individually. Existing group imports still work.`,
          `أصبح بإمكانك ${link('/installation/#components', 'استيراد أنماط CSS لكل مكوّن')} من المكوّنات الـ74 على حدة. ويظلّ استيراد المجموعات متاحًا.`,
        ),
        t(
          'Searchable selects follow the original field’s visibility and tab order. Expanding a tree item preserves its accessible name.',
          'تتبع القوائم القابلة للبحث حالة ظهور الحقل الأصلي وترتيب التنقّل بمفتاح Tab. ويحتفظ عنصر الشجرة باسمه في قارئ الشاشة عند توسيعه.',
        ),
        t(
          `The ${link('/learn/16/', 'lessons')} now include downloadable HTML, React, Vue and Svelte projects in English and Arabic. On the new homepage, choose ${link('/#demo', 'Live demo')} to open the project desk.`,
          `أضفنا إلى ${link('/learn/16/', 'الدروس')} مشاريع قابلة للتنزيل بالعربية والإنجليزية باستخدام HTML وReact وVue وSvelte. لفتح لوحة المهام في الصفحة الرئيسية الجديدة، اختر ${link('/#demo', 'تجربة مباشرة')}.`,
        ),
      ]) +
      releaseEntry('1.0.1', t('Tables, menus and Studio', 'الجداول والقوائم والاستوديو'), [
        t(
          'Added striped rows, cell borders and sticky table headers. Improved keyboard navigation in nested menus and refined the Professional theme.',
          'أضفنا تظليل الصفوف بالتناوب وحدود الخلايا وتثبيت رؤوس الجداول أثناء التمرير. وحسّنّا التنقّل بلوحة المفاتيح في القوائم المتداخلة ومظهر المكوّنات في النمط الاحترافي.',
        ),
        t(
          `${link('/studio/theme/', 'Theme Studio')} gained support for importing v1 settings and exporting v2. The guides added editable font pairings, lesson checks and bilingual installation examples.`,
          `أصبح ${link('/studio/theme/', 'استوديو المظهر')} يستورد ملفات الإعدادات بصيغة <bdi>v1</bdi> ويصدّرها بصيغة <bdi>v2</bdi>. وأضفنا أمثلة قابلة للتحرير لتنسيق الخطوط، وتمارين للتحقّق من نتائج الدروس، وأمثلة للتثبيت باللغتين.`,
        ),
      ]) +
      releaseEntry('1.0.0', t('First stable release', 'أول إصدار مستقر'), [
        t(
          'Introduced the HTML, CSS and JavaScript toolkit with five themes, three density settings, a responsive grid, 12 font families and three icon collections.',
          'ضمّ الإصدار الأول من مكتبة HTML وCSS وJavaScript خمسة مظاهر وثلاثة مستويات للكثافة وشبكة متجاوبة و12 عائلة خطوط وثلاث مجموعات أيقونات.',
        ),
        t(
          'Shipped English and Arabic documentation, 20 lessons, 13 templates, the Playground editor and Mono Studio.',
          'وفّرنا التوثيق بالعربية والإنجليزية، و20 درسًا، و13 قالبًا، ومحرّر الشيفرة في المختبر، واستوديو مونو.',
        ),
      ]) +
      h(
        t('Browser compatibility', 'توافق المتصفحات'),
        t(
          'Use a recent browser with cascade layers, native dialogs and ES modules. Internet Explorer is unsupported.',
          'استخدم متصفحًا حديثًا يدعم طبقات CSS والحوارات الأصلية ووحدات JavaScript. لا ندعم إنترنت إكسبلورر.',
        ),
      ) +
      def([
        [
          'Chromium / Firefox / WebKit',
          t(
            'Automated interaction, accessibility and layout checks with Playwright.',
            'اختبارات تلقائية للتفاعل وإمكانية الوصول والتخطيط عبر Playwright.',
          ),
        ],
        [
          'Chrome / Edge',
          t(
            'Chromium coverage. Test your target browser before release.',
            'نختبر محرّك كروميوم. اختبر متصفحك المستهدف قبل النشر.',
          ),
        ],
        [
          'Safari / Mobile Safari',
          t(
            'WebKit tests and narrow viewports. Physical Apple devices remain unverified.',
            'اختبارات WebKit وشاشات ضيقة. لم نختبر أجهزة آبل الفعلية.',
          ),
        ],
        [
          'Mobile Chrome',
          t(
            'Responsive layouts in Chromium. Physical Android devices remain unverified.',
            'اختبارات تجاوب في كروميوم. لم نختبر أجهزة أندرويد الفعلية.',
          ),
        ],
      ]) +
      h(
        t('Known limitations', 'حدود الاختبار'),
        t(
          'Screen reader and real-device reviews are pending. Automated checks cannot establish WCAG conformance. Test contrast again after changing colors.',
          'ما زلنا بحاجة لمراجعة قارئات الشاشة والأجهزة الفعلية. لا تثبت الاختبارات الآلية وحدها مطابقة WCAG. أعد فحص التباين بعد تغيير الألوان.',
        ),
      ) +
      def(
        ['css/mono.min.css', 'js/mono.min.js', 'css/utilities.min.css'].map((k) => [
          k,
          metrics[k].gzip + ' bytes · gzip',
        ]),
      ) +
      `<p><a href="/CHANGELOG.md">${t('Changelog', 'سجل التغييرات')}</a> · <a href="/downloads/sizes.json">${t('Build measurements', 'قياسات البناء')}</a></p>`,
  )
  guide(
    '/contributing/',
    t('Contributing', 'المساهمة'),
    t('Test your change in a small example first.', 'اختبر التغيير أولًا في مثال صغير.'),
    `<p><a href="/downloads/${release}-source.zip">${t('Download source', 'نزّل المصدر')}</a></p>${snippet('npm ci\nnpx playwright install chromium firefox webkit\nnpm test', 'Shell')}
  <p><a href="/CONTRIBUTING.md">${t('Contribution guide', 'دليل المساهمة')}</a> · <a href="/SECURITY.md">${t('Security', 'الأمان')}</a> · <a href="/CODE_OF_CONDUCT.md">${t('Code of conduct', 'مدونة السلوك')}</a> · <a href="/brand/brand.zip">${t('Brand files', 'ملفات الهوية')}</a></p>`,
  )
}
