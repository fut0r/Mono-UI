import { arabic } from '../../packages/core/src/ui/arabic.js'
import { bench } from './demos.js'
import { variationFor } from './variations.js'
import { snippet, escape } from './layout.js'

// The main component group also supplies dynamically created elements, such
// as the tooltip. Add the other groups used by controls inside the example.
function importsFor(classes, group, slug) {
  const has = (...names) => names.some((name) => classes.includes('mono-' + name))
  const modules = ['foundation']
  if (has('stack', 'cluster', 'split')) modules.push('layout')
  const controls = new Set([group])
  if (has('btn')) controls.add('actions')
  if (has('input', 'check', 'field', 'textarea')) controls.add('forms')
  if (has('paper', 'panel', 'dialog-actions', 'dialog-title')) controls.add('surfaces')
  if (has('drawer', 'dialog') || slug === 'icon-button') controls.add('overlays')
  if (has('spinner', 'indicator')) controls.add('feedback')
  if (has('list')) controls.add('data')
  if (slug === 'dropdown') controls.delete('overlays') // Disclosure uses a button and a paper surface.
  for (const key of [
    'actions',
    'forms',
    'navigation',
    'surfaces',
    'overlays',
    'feedback',
    'data',
    'professional',
  ]) {
    if (controls.has(key)) modules.push('components/' + key)
  }
  if (has('p-2', 'grow', 'elevation-2')) modules.push('utilities')
  return modules.map((path) => '@arabdev/mono-ui/' + path)
}

// The selector must match the fixture rather than a generated child.
// Listen on each input for a grouped selector and expose only documented data.
function eventFor(c) {
  const events = {
    'searchable-select': ['select', 'change', 'target.value'],
    'command-palette': ['dialog', 'mono:command', 'detail.command'],
    'tree-view': ['[role=tree]', 'mono:select', 'detail.item.querySelector("span").textContent'],
    'interactive-table': ['table', 'mono:sort', 'detail.ascending'],
    'split-pane': ['.mono-split-pane', 'mono:resize', 'detail.size'],
    'progress-bar': ['button', 'click', 'currentTarget.ownerDocument.querySelector("progress").value'],
    'search-bar': ['form', 'submit', 'target.querySelector("input").value'],
    validation: ['input', 'invalid', 'target.validationMessage'],
    toast: ['.mono-toast', 'mono:open', 'target.textContent'],
    snackbar: ['.mono-snackbar', 'mono:close', 'type'],
    accordion: ['details', 'toggle', 'target.open'],
    'expansion-panel': ['details', 'toggle', 'target.open'],
    popover: ['[data-mono-popover]', 'mono:open', 'detail.panel.id'],
    menu: ['[data-mono-menu]', 'mono:select', 'detail.item.textContent'],
    'context-menu': ['[data-mono-context]', 'mono:select', 'detail.item.textContent'],
    tooltip: ['[data-mono-tooltip]', 'mono:open', 'target.dataset.monoTooltip'],
  }
  if (events[c.slug]) return events[c.slug]
  if (c.html.includes('data-mono-toggle'))
    return ['[data-mono-toggle]', 'mono:toggle', 'detail.expanded']
  if (c.html.includes('data-mono-press')) return ['[data-mono-press]', 'mono:change', 'detail.pressed']
  if (c.html.includes('data-mono-open')) return ['dialog', 'mono:close', 'detail.value']
  if (c.html.includes('role="tablist"')) return ['[role=tablist]', 'mono:change', 'detail.index']
  if (c.category === 'Forms') {
    if (c.html.includes('type="checkbox"')) return ['input', 'change', 'target.checked']
    if (c.html.includes('<select')) return ['select', 'change', 'target.value']
    return [
      c.html.includes('<textarea') ? 'textarea' : 'input',
      c.slug === 'radio' ? 'change' : 'input',
      'target.value',
    ]
  }
}
function eventSource([selector, type, property]) {
  return `document.querySelectorAll('${selector}').forEach(control => {
  control.addEventListener('${type}', event => {
    console.log(event.${property})
  })
})`
}
// Isolate only complete API names, preserving adjoining Arabic punctuation.
const technicalText = (text) =>
  escape(text).replace(
    /(?:data-mono-|mono:|mono-|aria-)[a-z-]+|[a-zA-Z]+\.[a-zA-Z]+/g,
    (identifier) => `<bdi dir="ltr"><code>${identifier}</code></bdi>`,
  )

export function componentPage(c, ar, components, group) {
  const t = (en, a) => (ar ? a : en)
  const extra = ar ? arabic[c.slug] || {} : c
  const classes = [
    ...new Set(
      Array.from(c.html.matchAll(/class="([^"]+)"/g), (m) => m[1].split(' '))
        .flat()
        .filter((k) => k.startsWith('mono-')),
    ),
  ]
  const attrs = [...new Set(c.html.match(/data-mono-[a-z-]+/g) || [])]
  const variation = variationFor(c.slug, ar)
  const event = eventFor(c)
  const peers = components.filter((i) => i.category === c.category)
  const near = peers
    .concat(peers)
    .slice(peers.indexOf(c) + 1, peers.indexOf(c) + Math.min(4, peers.length))
  const codeList = (items) => items.map((s) => `<code dir="ltr">${escape(s)}</code>`).join(' ')
  return `${c.status === 'experimental' ? `<p class="mono-callout mono-warning">${t('Experimental. The API may change in a minor release.', 'تجريبي. قد تتغيّر الواجهة البرمجية في إصدار فرعي.')}</p>` : ''}
 ${bench(c.slug, ar)}
 <div class="prose reference">
 ${extra.usage ? `<h2>${t('Usage', 'الاستخدام')}</h2><p>${technicalText(extra.usage)}</p>` : ''}
 ${extra.keyboard ? `<h2>${t('Keyboard and accessibility', 'لوحة المفاتيح والإتاحة')}</h2><p>${escape(extra.keyboard)}</p>` : ''}
 <h2>${t('Customization', 'التخصيص')}</h2>
 <p>${t('Choose', 'اختر')} <strong>${escape(variation.label)}</strong> ${t('under the example to apply this rule. Edit its values in CSS, then run the preview.', 'أسفل المثال لتطبيق هذه القاعدة. عدّل القيم في CSS ثم شغّل المعاينة.')}</p>
 ${snippet(variation.css, 'CSS')}
 ${
   event
     ? `<h2>${t('Events', 'الأحداث')}</h2>
 <p>${t('Add this listener to the JavaScript panel and open the browser console. Run the example and trigger', 'أضف المعالج إلى لوحة JavaScript وافتح وحدة تحكم المتصفح. شغّل المثال ثم أطلق الحدث')} <code dir="ltr">${event[1]}</code>.</p>
 ${snippet(eventSource(event), 'JS')}`
     : ''
 }
 <h2>${t('Common mistake', 'خطأ شائع')}</h2><p>${technicalText(variation.mistake)}</p>
 <h2>${t('Reference', 'المرجع')}</h2>
 <dl class="tokens">
 ${classes.length ? `<div><dt>CSS</dt><dd>${codeList(classes.map((k) => '.' + k))}</dd></div>` : ''}
 ${attrs.length ? `<div><dt>HTML</dt><dd>${codeList(attrs)}</dd></div>` : ''}
 ${c.variables ? `<div><dt>${t('Properties', 'الخصائص')}</dt><dd>${codeList(c.variables.split(/,\s*/))}</dd></div>` : ''}
 ${extra.api ? `<div><dt>JavaScript</dt><dd>${technicalText(extra.api)}</dd></div>` : ''}
 <div><dt>${t('CSS imports', 'ملفات التنسيق')}</dt><dd>${codeList(importsFor(classes, group, c.slug))}</dd></div>
 </dl>
 <p>${t('Examples use the full stylesheet and browser script. For a smaller build, import the CSS files listed above in order. Studio bundles the selected CSS groups with the full browser script.', 'تستخدم الأمثلة ملف التنسيق الكامل وسكربت المتصفح. لنسخة أصغر، استورد ملفات التنسيق بالترتيب الموضح أعلاه. يضمّ الاستوديو مجموعات التنسيق المختارة مع سكربت المتصفح الكامل.')}</p>
 <h2>${t('Related components', 'مكوّنات ذات صلة')}</h2>
 <p>${near.map((item) => `<a href="/components/${item.slug}/">${ar ? item.arName : item.name}</a>`).join(' · ')}</p>
 </div>`
}
