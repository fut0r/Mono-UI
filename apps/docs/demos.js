import { parser as HTML } from '@lezer/html'
import { parser as CSS } from '@lezer/css'
import { parser as JS } from '@lezer/javascript'
import { highlightTree, classHighlighter } from '@lezer/highlight'
import { localizedDemo } from './localized-demo.js'
import { variationFor } from './variations.js'
import { escape } from './layout.js'

export function highlight(source, parser) {
  let from = 0,
    html = ''
  highlightTree(parser.parse(source), classHighlighter, (start, end, classes) => {
    html +=
      escape(source.slice(from, start)) +
      `<span class="${classes}">${escape(source.slice(start, end))}</span>`
    from = end
  })
  return html + escape(source.slice(from))
}
export function demoData(item) {
  const { slug, name, html, css = '', js = '', height = 260, theme, rtl } = item
  const variation = item.category ? variationFor(slug) : null
  const recipe = variation
    ? { css: variation.css, en: variation.label, ar: variationFor(slug, true).label }
    : undefined
  const translated = item.category ? localizedDemo(item) : null
  const arabic = translated
    ? {
        ...translated,
        highlightedHtml: highlight(translated.html, HTML),
        highlightedJs: highlight(translated.js, JS),
      }
    : undefined
  return {
    slug,
    name,
    html,
    css,
    js,
    height,
    theme,
    rtl,
    recipe,
    arabic,
    highlight: {
      html: highlight(html, HTML),
      css: highlight(css, CSS),
      js: highlight(js, JS),
    },
  }
}
export function bench(id, ar = false, options = null) {
  const t = (en, translated) => (ar ? translated : en)
  const langs = ['html', 'css', 'js']
  return `<section id="workbench" class="workbench" data-demo="${id}" aria-label="${t('Interactive example', 'مثال تفاعلي')}">
    ${options ? `<label class="pick-example">${t('Load an example', 'تحميل مثال')}<select id="example-picker">${options.map((c) => `<option value="${c.slug}">${escape(ar ? c.arName || c.name : c.name)}</option>`).join('')}</select></label>` : ''}
    <div class="bench-tools">
      <select id="preview-theme" aria-label="${t('Preview theme', 'مظهر المعاينة')}"><option value="classic">${t('Classic', 'كلاسيكي')}</option><option value="professional">${t('Professional', 'احترافي')}</option><option value="minimal">${t('Minimal', 'بسيط')}</option><option value="dark">${t('Dark', 'داكن')}</option><option value="contrast">${t('High contrast', 'تباين عالٍ')}</option></select>
      <select id="preview-density" aria-label="${t('Preview density', 'كثافة المعاينة')}"><option value="standard">${t('Standard', 'عادية')}</option><option value="compact">${t('Compact', 'مدمجة')}</option><option value="comfortable">${t('Comfortable', 'مريحة')}</option></select>
      <label><input type="checkbox" id="preview-rtl"> RTL</label>
      <label class="stack-preview"><input type="checkbox" id="preview-stack">${t('Stack panes', 'ترتيب رأسي')}</label>
      <select id="preview-width" aria-label="${t('Preview width', 'عرض المعاينة')}"><option value="100%">${t('Fit pane', 'عرض اللوحة')}</option>${[320, 375, 768, 1024].map((w) => `<option value="${w}px">${w}px</option>`).join('')}</select>
      ${options ? '' : `<a href="${ar ? '/ar' : ''}/playground/?example=${id}">${t('Open in Playground', 'افتح في المختبر')}</a>`}
    </div>
    <div class="bench-panes"><div class="viewport"><div id="stage"><iframe title="${t('Live result', 'النتيجة المباشرة')}" referrerpolicy="no-referrer" sandbox="allow-scripts allow-forms" id="result"></iframe></div></div>
    <div class="bench-source"><div class="bench-tools tabs-code">
      ${langs.map((lang) => `<button data-language="${lang}" aria-controls="code-${lang}">${lang.toUpperCase()}</button>`).join('')}
      <button id="copy-source">${t('Copy', 'نسخ')}</button>
      <button id="edit">${t('Edit', 'تعديل')}</button><button id="run" class="raised action" hidden>${t('Run', 'تشغيل')}</button>
    </div>
    ${langs.map((lang) => `<div id="code-${lang}" dir="ltr" data-panel="${lang}"></div>`).join('')}</div></div>
    <div class="bench-tools">
      <button id="apply-variation" hidden></button>
      <button id="reset-example">${t('Reset', 'إعادة ضبط')}</button>
      <button id="save-example">${t('Download ZIP', 'تنزيل ZIP')}</button>
      <span role="status" id="run-status"></span>
    </div>
    ${options ? `<p class="code-hint">${t('Run with Ctrl or ⌘ + Enter. The preview blocks network requests. Review any code you paste before opening the exported project outside this sandbox.', 'شغّل المثال بالضغط على Ctrl أو ⌘ مع Enter. تحظر المعاينة طلبات الشبكة. راجع أي شيفرة تلصقها قبل فتح المشروع المصدّر خارج بيئة العزل.')}</p>` : ''}
  </section>`
}
