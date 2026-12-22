import { snippet } from './layout.js'
import { hostedAssets, published } from './distribution.js'

export function installation({ ar, version, release, example }) {
  const dist = published(version)
  const t = (en, arabic) => (ar ? arabic : en)
  const path = ar ? '/ar' : ''
  const versions =
    dist && dist.version !== version
      ? `<p role="note" class="version-note">${t(
          `For Mono UI ${version}, install the <a href="#archive">local npm archive</a> or download the <a href="#local">compiled ZIP</a>. The npm registry command and both CDN examples use ${dist.version}.`,
          `لتثبيت مونو <bdi>${version}</bdi>، استخدم <a href="#archive">حزمة npm المحلية</a> أو نزّل <a href="#local">ملف ZIP المجمّع</a>. يستخدم أمر التثبيت من سجل npm ومثالا CDN الإصدار <bdi>${dist.version}</bdi>.`,
        )}</p>`
      : ''
  const local = `<p>${t(
    `Save the <a href="/downloads/arabdev-${release}.tgz" download>Mono UI ${version} npm archive</a> in your project directory. Run this command there.`,
    `احفظ <a href="/downloads/arabdev-${release}.tgz" download>حزمة مونو <bdi>${version}</bdi></a> في مجلد مشروعك، ثم شغّل الأمر التالي من ذلك المجلد.`,
  )}</p>${snippet(`npm install ./arabdev-${release}.tgz`, 'Shell')}`
  const markup = `<main class="mono-app" lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}">
  <button class="mono-btn mono-raised mono-primary"
          data-mono-press aria-pressed="false">
    ${t('Follow project', 'متابعة المشروع')}
  </button>
</main>`
  const entry = `import "@arabdev/mono-ui/css";
import "@arabdev/mono-ui/fonts/roboto";
import "@arabdev/mono-ui/fonts/noto-sans-arabic";
import { init } from "@arabdev/mono-ui";

const cleanup = init(document);`
  const modular = `import "@arabdev/mono-ui/foundation";
import "@arabdev/mono-ui/components/button";
import "@arabdev/mono-ui/fonts/roboto";
import "@arabdev/mono-ui/fonts/noto-sans-arabic";
import { init } from "@arabdev/mono-ui";

const cleanup = init(document);`
  const npm = dist
    ? `<p>${t(
        `Run this command in your project directory to install the official <a href="${dist.npm}"><bdi dir="ltr">${dist.spec}</bdi></a> package.`,
        `شغّل هذا الأمر من مجلد مشروعك لتثبيت حزمة مونو الرسمية <a href="${dist.npm}"><bdi dir="ltr">${dist.spec}</bdi></a>.`,
      )}</p>
  ${snippet(dist.command, 'Shell')}
  <details class="other-tools"><summary>${t('Using pnpm, Yarn or Bun', 'التثبيت باستخدام pnpm أو Yarn أو Bun')}</summary>
  ${['pnpm', 'yarn', 'bun'].map((manager) => snippet(`${manager} add ${dist.spec}`, manager)).join('')}</details>`
    : local
  function hosted(provider, root) {
    const html = example.replaceAll(/(href|src)="(css|fonts|js)\//g, `$1="${root}$2/`)
    return `<p><bdi dir="ltr">${provider}</bdi> · ${hostedAssets.map(([file, label]) => `<a href="${root}${file}"><bdi dir="ltr">${label}</bdi></a>`).join(' · ')}</p>
      ${snippet(html, 'HTML · ' + provider)}`
  }
  const cdn = dist
    ? `<h2 id="cdn">${t('Use a CDN with plain HTML', 'استخدام شبكة توصيل المحتوى (CDN)')}</h2>
  <p>${t(
    'Choose one provider. Save its complete example as <code>index.html</code> and open it with an internet connection. Press Reading list to show or hide the book title.',
    'اختر مزوّدًا واحدًا واحفظ مثاله كاملًا باسم <code>index.html</code>. افتح الملف وأنت متصل بالإنترنت واضغط على «قائمة القراءة» لإظهار عنوان الكتاب أو إخفائه.',
  )}</p>
  <p>${t(
    `The links pin version ${dist.version}. The browser script initializes controls automatically. Each font stylesheet loads only the subsets the page needs.`,
    `تستخدم الروابط الإصدار <bdi>${dist.version}</bdi> تحديدًا. يهيّئ السكربت المكوّنات تلقائيًا، ويحمّل المتصفح من كل خط ملفات المحارف التي تحتاجها الصفحة فقط.`,
  )}</p>
  ${hosted('jsDelivr', dist.cdn.jsDelivr)}
  <details class="other-tools"><summary>${t('Use UNPKG instead', 'استخدام UNPKG بدلًا من jsDelivr')}</summary>
    ${hosted('UNPKG', dist.cdn.UNPKG)}</details>`
    : ''
  return `<div class="prose">
  ${versions}
  ${dist ? `<p>${t('Choose a setup', 'اختر طريقة التثبيت')} · <a href="#npm">npm</a> · <a href="#cdn">CDN</a> · <a href="#local">${t('Self-hosted files', 'الاستضافة الذاتية')}</a></p>` : ''}
  <h2 id="npm">${t('Install with npm', 'التثبيت عبر npm')}</h2>
  ${npm}
  ${dist ? `<h2 id="archive">${t('Install a local npm archive', 'تثبيت حزمة npm من ملف محلي')}</h2>${local}` : ''}
  <h2>${t('Import the package', 'استيراد الحزمة')}</h2>
  <p>${t(
    'Use a bundler that handles CSS and WOFF2. Add these imports to the JavaScript entry file and run <code>init</code> once the page markup is in place.',
    'استخدم أداة بناء تدعم CSS وWOFF2. أضف الاستيرادات التالية إلى ملف JavaScript الرئيسي واستدعِ <code>init</code> بعد تحميل عناصر الصفحة.',
  )}</p>
  ${snippet(entry, 'JS')}
  <p>${t(
    'Put this button in your page. Each click toggles <code>aria-pressed</code>. Call <code>cleanup()</code> before removing the controls.',
    'أضف هذا الزر إلى صفحتك. تتبدّل قيمة <code>aria-pressed</code> مع كل ضغطة. استدعِ <code>cleanup()</code> قبل إزالة عناصر التحكم.',
  )}</p>
  ${snippet(markup)}
  ${cdn}
  <h2 id="local">${t('Host the files yourself', 'استضافة الملفات بنفسك')}</h2>
  <p>${t(
    `Extract the <a href="/downloads/${release}.zip" download>compiled ZIP</a>. Save the example below as <code>index.html</code> beside <code>css</code>, <code>fonts</code> and <code>js</code>. Open it directly in a browser.`,
    `نزّل <a href="/downloads/${release}.zip" download>الحزمة المجمّعة</a> وفكّ الضغط عنها. احفظ المثال التالي باسم <code>index.html</code> بجوار مجلدات <code>css</code> و<code>fonts</code> و<code>js</code>. افتحه مباشرةً في المتصفح.`,
  )}</p>
  ${snippet(example)}
  <h2>${t('Load individual fonts', 'تحميل خطوط محددة')}</h2>
  <p>${t(
    `Download a family from the <a href="${path}/typography/">font library</a> and link its <code>index.css</code>. Keep the WOFF2 files and license alongside it. The core stylesheet imports no fonts. Each family uses <code>font-display: swap</code> and Unicode ranges.`,
    `نزّل عائلة خطوط من <a href="${path}/typography/">مكتبة الخطوط</a> وأضف رابط <code>index.css</code>. احتفظ بملفات WOFF2 والترخيص بجواره. لا تستورد الأنماط الأساسية أي خطوط. تستخدم كل عائلة <code>font-display: swap</code> ونطاقات يونيكود.`,
  )}</p>
  ${snippet('<link rel="stylesheet" href="fonts/roboto/index.css">')}
  <h2 id="components">${t('Import individual components', 'استيراد مكوّنات محددة')}</h2>
  <p>${t(
    `Individual component styles require <a href="#${versions ? 'archive' : 'npm'}">Mono UI 1.0.2 or later</a>. For the button above, replace the first JavaScript example with these imports. Load the foundation once, before any components.`,
    `يتطلب استيراد أنماط المكوّنات منفردة <a href="#${versions ? 'archive' : 'npm'}">مونو <bdi>1.0.2</bdi> أو أحدث</a>. لتنسيق الزر أعلاه، استبدل مثال JavaScript الأول بهذه الاستيرادات. حمّل الأنماط الأساسية مرة واحدة قبل المكوّنات.`,
  )}</p>
  ${snippet(modular, 'JS')}
  <p>${t(
    'Use the last part of the component guide URL after <code>components/</code>, as in <code>@arabdev/mono-ui/components/searchable-select</code>. For a button inside a card, import both <code>components/button</code> and <code>components/card</code>. You can also import a whole group such as <code>components/actions</code>.',
    'أضف الجزء الأخير من رابط دليل المكوّن بعد <code dir="ltr">components/</code>، مثل <code dir="ltr">@arabdev/mono-ui/components/searchable-select</code>. لعرض زر داخل بطاقة، استورد <code>components/button</code> و<code>components/card</code> معًا. ويمكنك استيراد مجموعة كاملة مثل <code>components/actions</code>.',
  )}</p>
  <p><a href="${path}/overview/">${t('Your first page', 'صفحتك الأولى')}</a> · <a href="${path}/usage/">${t('Using fonts', 'استخدام الخطوط')}</a> · <a href="${path}/api/">${t('JavaScript API', 'واجهة JavaScript')}</a></p></div>`
}
