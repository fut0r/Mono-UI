import { createTheme, densities, families, init, themes, tokens } from '/js/mono.esm.js'
import { archive, download } from '/archive.js'

const root = document.querySelector('#customizer')
const arabic = document.documentElement.lang === 'ar'
const t = (en, ar) => (arabic ? ar : en)
const byId = (id) => root.querySelector('#theme-' + id)
const pretty = (data) => JSON.stringify(data, null, 2) + '\n'

const groups = {
  layout: t('Layout', 'التخطيط'),
  actions: t('Actions', 'الأزرار'),
  forms: t('Forms', 'النماذج'),
  navigation: t('Navigation', 'التنقل'),
  surfaces: t('Surfaces', 'الأسطح'),
  overlays: t('Overlays', 'النوافذ'),
  feedback: t('Feedback', 'التنبيهات'),
  data: t('Data display', 'عرض البيانات'),
  professional: t('Professional', 'أدوات متقدمة'),
  utilities: t('Utilities', 'الأدوات'),
}
const packs = {
  material: 'Material Icons Classic',
  blueprint: 'Blueprint Icons',
  glyphicons: 'Glyphicons Halflings',
}
const palette = {
  primary: t('Primary', 'الأساسي'),
  secondary: t('Secondary', 'الثانوي'),
  background: t('Background', 'الخلفية'),
  surface: t('Surface', 'السطح'),
  text: t('Text', 'النص'),
  muted: t('Muted text', 'النص الفرعي'),
  border: t('Border', 'الحدود'),
  hover: t('Hover', 'التمرير'),
  success: t('Success', 'النجاح'),
  info: t('Information', 'المعلومات'),
  warning: t('Warning', 'التحذير'),
  danger: t('Danger', 'الخطر'),
}
const fontOptions = Object.fromEntries(
  Object.keys(families)
    .filter((key) => key !== 'special-elite')
    .map((key) => [key, families[key].split('"')[1]]),
)
const choices = {
  theme: [
    t('Theme', 'المظهر'),
    {
      classic: 'Mono Classic',
      professional: 'Mono Professional',
      minimal: 'Mono Minimal',
      dark: 'Mono Dark',
      contrast: 'Mono High Contrast',
    },
  ],
  density: [
    t('Density', 'الكثافة'),
    {
      compact: t('Compact', 'مدمجة'),
      standard: t('Standard', 'عادية'),
      comfortable: t('Comfortable', 'واسعة'),
    },
  ],
  font: [t('Body font', 'خط النص'), fontOptions],
  arabic: [
    t('Arabic font', 'الخط العربي'),
    { 'noto-sans-arabic': 'Noto Sans Arabic', alexandria: 'Alexandria', tajawal: 'Tajawal' },
  ],
  button: [
    t('Button style', 'نمط الزر'),
    {
      raised: t('Raised', 'مرتفع'),
      solid: t('Solid', 'ممتلئ'),
      outlined: t('Outlined', 'محدد'),
      flat: t('Flat', 'مسطح'),
    },
  ],
  field: [
    t('Input style', 'نمط الحقل'),
    { outlined: t('Outlined', 'محدد'), underlined: t('Underlined', 'خط سفلي') },
  ],
}
const ranges = {
  size: [t('Body size', 'حجم الخط'), 12, 24, 1, 'px'],
  spacing: [t('Spacing', 'المسافات'), 4, 16, 1, 'px'],
  height: [t('Control height', 'ارتفاع عناصر التحكّم'), 28, 56, 1, 'px'],
  radius: [t('Corner radius', 'استدارة الزوايا'), 0, 16, 1, 'px'],
  buttonRadius: [t('Button radius', 'استدارة الأزرار'), 0, 16, 1, 'px'],
  width: [t('Border width', 'سمك الحدود'), 1, 4, 1, 'px'],
  elevation: [t('Card elevation', 'ارتفاع البطاقة'), 0, 5, 1, ''],
  motion: [t('Motion duration', 'مدة الحركة'), 0, 600, 10, 'ms'],
}
const initial = {
  version: 2,
  theme: 'classic',
  density: 'standard',
  font: 'roboto',
  arabic: 'noto-sans-arabic',
  button: 'raised',
  field: 'outlined',
  size: 16,
  spacing: 8,
  height: 36,
  radius: 3,
  buttonRadius: 3,
  width: 1,
  elevation: 1,
  motion: 180,
  ripple: true,
  colors: themeColors('classic'),
  groups: Object.keys(groups),
  icons: [],
}
function themeColors(name) {
  return Object.fromEntries(Object.keys(palette).map((key) => [key, themes[name]['--mono-' + key]]))
}
function select(name) {
  const [label, options] = choices[name]
  return `<label class="choice">${label}<select name="${name}">${Object.entries(options)
    .map(([value, title]) => `<option value="${value}">${title}</option>`)
    .join('')}</select></label>`
}
function range(name) {
  const [label, min, max, step] = ranges[name]
  return `<label class="range">${label}<span aria-hidden="true" dir="ltr"></span>
    <input type="range" name="${name}" min="${min}" max="${max}" step="${step}"></label>`
}
function checks(name, labels) {
  return Object.entries(labels)
    .map(
      ([key, label]) => `<label class="check">
    <input type="checkbox" name="${name}" value="${key}"><bdi>${label}</bdi></label>`,
    )
    .join('')
}
function colors() {
  return Object.entries(palette)
    .map(
      ([key, label]) => `<label class="swatch">
    <input type="color" name="${key}">${label}<span dir="ltr" aria-hidden="true"></span></label>`,
    )
    .join('')
}
root.innerHTML = `
<div class="theme-grid">
  <form id="theme-form" aria-label="${t('Theme settings', 'إعدادات المظهر')}">
    <div class="theme-bar">
      <h2>${t('Theme settings', 'إعدادات المظهر')}</h2>
      <button type="button" id="theme-reset">${t('Reset', 'إعادة الضبط')}</button>
    </div>
    ${select('theme')}${select('density')}
    <details open>
      <summary>${t('Color palette', 'لوحة الألوان')}</summary>
      <div class="palette">${colors()}</div>
    </details>
    <details>
      <summary>${t('Typography', 'الخطوط')}</summary>
      ${select('font')}${select('arabic')}${range('size')}
    </details>
    <details>
      <summary>${t('Spacing, borders and motion', 'المسافات والحدود والحركة')}</summary>
      ${['spacing', 'height', 'radius', 'width', 'elevation', 'motion'].map(range).join('')}
      <label class="check"><input type="checkbox" name="ripple">${t('Button ripple', 'تموّج الأزرار')}</label>
    </details>
    <details>
      <summary>${t('Component styles', 'أنماط المكوّنات')}</summary>
      ${select('button')}${range('buttonRadius')}${select('field')}
    </details>
    <details>
      <summary>${t('CSS and icon collections', 'ملفات CSS ومجموعات الأيقونات')}</summary>
      <p>${t('The foundation and complete JavaScript bundle are included in every ZIP. Select the optional styles and icons to include.', 'يتضمّن كل ملف مضغوط الأنماط الأساسية وحزمة جافاسكربت الكاملة. اختر الأنماط والأيقونات الإضافية.')}</p>
      <fieldset><legend>${t('Stylesheets', 'الأنماط')}</legend><div class="check-grid">${checks('groups', groups)}</div></fieldset>
      <fieldset><legend>${t('Icons', 'الأيقونات')}</legend>${checks('icons', packs)}</fieldset>
    </details>
  </form>
  <section class="theme-preview">
    <div class="preview-sticky">
      <div class="theme-bar">
        <h2>${t('Live preview', 'معاينة مباشرة')}</h2>
        <button type="button" id="theme-direction" aria-pressed="${arabic}">${t('Arabic preview', 'المعاينة بالعربية')}</button>
      </div>
      <div id="theme-sample"></div>
      <div class="contrast-panel">
        <h3>${t('Text contrast', 'تباين النص')}</h3>
        <dl id="theme-contrast"></dl>
        <p>${t('Aim for at least 4.5∶1 for normal text. Check other combinations and states in your application.', 'استهدف نسبة تباين لا تقل عن 4.5∶1 للنص العادي. افحص بقية الألوان والحالات في تطبيقك.')}</p>
      </div>
      <p id="theme-summary"></p>
    </div>
  </section>
</div>
<div class="theme-actions">
  <input id="theme-file" type="file" accept=".json,application/json" aria-label="${t('Theme file', 'ملف المظهر')}" hidden>
  <button id="theme-import">${t('Import JSON', 'استيراد JSON')}</button>
  <button id="theme-export">${t('Export JSON', 'تصدير JSON')}</button>
  <button id="theme-css">${t('Download CSS', 'تنزيل CSS')}</button>
  <button id="theme-bundle">${t('Download ZIP', 'تنزيل ZIP')}</button>
</div>
<p id="theme-status" role="status"></p>
<details class="theme-output">
  <summary>${t('Generated theme CSS', 'أنماط المظهر الناتجة')}</summary>
  <p>${t('Load mono.theme.css after mono.min.css. Keep the fonts and icons directories beside both files. The ZIP includes an HTML example, your settings and the token values. Reopen mono.config.json here to continue editing.', 'حمّل mono.theme.css بعد mono.min.css وضع مجلدَي الخطوط والأيقونات بجانبهما. يتضمّن الملف المضغوط مثالًا وإعداداتك وقيم التصميم. استورد ملف mono.config.json هنا لمتابعة التعديل.')}</p>
  <p>${t('Use the selected button and field classes in your markup. The theme stylesheet alone does not change existing variant classes.', 'استخدم أصناف الأزرار والحقول المختارة في صفحتك. لا يغيّر ملف المظهر أصناف المكوّنات الموجودة.')}</p>
  <pre dir="ltr" tabindex="0"><code></code></pre>
</details>`
const form = byId('form')
const fields = form.elements
const status = byId('status')
const file = byId('file')
const source = root.querySelector('.theme-output code')
let showArabic = arabic

function readConfig() {
  const data = new FormData(form)
  const config = {
    version: initial.version,
    ripple: fields.ripple.checked,
    groups: data.getAll('groups'),
    icons: data.getAll('icons'),
    colors: {},
  }
  for (const name of Object.keys(choices)) config[name] = data.get(name)
  for (const name of Object.keys(ranges)) config[name] = Number(data.get(name))
  for (const key of Object.keys(palette)) config.colors[key] = data.get(key)
  return config
}
function valid(config) {
  function sameKeys(obj, reference) {
    return (
      obj &&
      typeof obj === 'object' &&
      !Array.isArray(obj) &&
      Object.keys(obj).length === Object.keys(reference).length &&
      Object.keys(reference).every((key) => Object.hasOwn(obj, key))
    )
  }
  function subset(list, allowed) {
    return (
      Array.isArray(list) &&
      list.length === new Set(list).size &&
      list.every((item) => typeof item === 'string' && Object.hasOwn(allowed, item))
    )
  }
  return (
    sameKeys(config, initial) &&
    config.version === initial.version &&
    typeof config.ripple === 'boolean' &&
    Object.entries(choices).every(
      ([name, [, items]]) => typeof config[name] === 'string' && Object.hasOwn(items, config[name]),
    ) &&
    Object.entries(ranges).every(
      ([name, [, min, max, step]]) =>
        Number.isInteger(config[name]) &&
        config[name] >= min &&
        config[name] <= max &&
        (config[name] - min) % step === 0,
    ) &&
    sameKeys(config.colors, palette) &&
    Object.values(config.colors).every(
      (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value),
    ) &&
    subset(config.groups, groups) &&
    subset(config.icons, packs)
  )
}
function migrate(config) {
  if (config?.version !== 1) return config
  // Legacy exports used the density's control height and a shared corner radius.
  if (
    Object.hasOwn(config, 'height') ||
    Object.hasOwn(config, 'buttonRadius') ||
    typeof config.density !== 'string' ||
    !Object.hasOwn(densities, config.density)
  )
    throw Error()
  return {
    ...config,
    version: initial.version,
    buttonRadius: config.radius,
    height: parseInt(densities[config.density]['--mono-control-height']),
  }
}
function apply(config) {
  for (const item of form.querySelectorAll('select,input')) {
    if (item.type === 'checkbox')
      item.checked = item.name === 'ripple' ? config.ripple : config[item.name].includes(item.value)
    else item.value = config.colors[item.name] ?? config[item.name]
  }
  update()
}

function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((pair) => {
      const n = parseInt(pair, 16) / 255
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
    })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function showContrast(config) {
  const colors = config.colors
  const pairs = [
    [t('Text on surface', 'النص على السطح'), colors.text, colors.surface],
    [t('Muted text on surface', 'النص الفرعي على السطح'), colors.muted, colors.surface],
    [t('Text on background', 'النص على الخلفية'), colors.text, colors.background],
    [
      t('Text on primary', 'النص على اللون الأساسي'),
      properties(config)['--mono-on-primary'],
      colors.primary,
    ],
    [t('Primary on surface', 'اللون الأساسي على السطح'), colors.primary, colors.surface],
  ]
  byId('contrast').replaceChildren(
    ...pairs.map(([title, foreground, background]) => {
      const [a, b] = [foreground, background].map(luminance).sort((a, b) => b - a)
      const ratio = (a + 0.05) / (b + 0.05)
      const row = document.createElement('div')
      const name = document.createElement('dt')
      name.textContent = title
      const value = document.createElement('dd')
      value.textContent = ratio.toFixed(2) + '∶1'
      if (ratio < 4.5) {
        value.prepend(t('Low', 'منخفض') + ' · ')
        row.className = 'low-contrast'
      }
      row.append(name, value)
      return row
    }),
  )
}
function properties(config) {
  const { colors, theme, density, size, font, spacing, width, radius, motion, ripple } = config
  const overrides = { ...themes[theme], ...densities[density] }
  for (const [key, color] of Object.entries(colors)) overrides['--mono-' + key] = color
  return {
    ...overrides,
    '--mono-on-primary':
      colors.primary.toLowerCase() === themes[theme]['--mono-primary'].toLowerCase()
        ? themes[theme]['--mono-on-primary']
        : luminance(colors.primary) > 0.179
          ? '#000000'
          : '#ffffff',
    '--mono-font-family': families[font],
    '--mono-font-arabic': families[config.arabic],
    '--mono-font-size': size / 16 + 'rem',
    '--mono-spacing': spacing + 'px',
    '--mono-control-height': config.height + 'px',
    '--mono-btn-radius': config.buttonRadius + 'px',
    '--mono-border-width': width + 'px',
    '--mono-radius': radius + 'px',
    '--mono-motion-duration': motion + 'ms',
    '--mono-ripple-opacity': ripple && motion ? tokens['--mono-ripple-opacity'] : '0',
  }
}
const fonts = (config) => [...new Set([config.font, config.arabic])]
function themeCSS(config, preview = false) {
  const selector = preview ? '.theme-example' : ':root'
  const imports = preview
    ? []
    : [
        ...fonts(config).map((slug) => `@import "./fonts/${slug}/index.css";`),
        ...config.icons.map((slug) => `@import "./icons/${slug}/index.css";`),
      ]
  return `${imports.join('\n')}
${createTheme(properties(config), selector)}
${selector} {
  --mono-card-shadow: var(--mono-elevation-${config.elevation});
  color-scheme: ${['dark', 'contrast'].includes(config.theme) ? 'dark' : 'light'};
}

@media (prefers-reduced-motion: reduce) {
  ${selector} {
    --mono-motion-duration: 0ms;
    --mono-ripple-opacity: 0;
  }
}
`
}

// Both the isolated preview and the downloaded example use this markup.
function example(config, rtl) {
  const msg = (en, ar) => (rtl ? ar : en)
  const has = (key) => config.groups.includes(key)
  const title = msg('A walk through Cairo', 'جولة في القاهرة')
  const buttons = has('actions')
    ? `<div class="sample-actions">
        <button type="button" class="mono-btn mono-${config.button} mono-primary" data-save>${msg('Save changes', 'حفظ التغييرات')}</button>
        <button type="button" class="mono-btn mono-flat mono-secondary" data-reset>${msg('Reset', 'إعادة الضبط')}</button>
      </div>`
    : ''
  return `<div class="theme-example mono-app" lang="${rtl ? 'ar' : 'en'}" dir="${rtl ? 'rtl' : 'ltr'}" data-mono-ripple="${config.ripple && config.motion ? 'on' : 'off'}">
  ${
    has('navigation')
      ? `<div class="mono-app-bar">
    ${config.icons.map((slug) => `<span class="mono-${slug} mono-${slug}-bookmark" aria-hidden="true"></span>`).join('')}
    <span class="mono-title">${msg('Reading list', 'قائمة القراءة')}</span>
  </div>`
      : ''
  }
  <div class="sample-content">
    <article class="${has('surfaces') ? 'mono-card' : ''}">
      <h3 class="mono-headline" data-title>${title}</h3>
      <p class="mono-body">${msg('Save this story to read on your next trip.', 'احفظ هذه القصة لقراءتها في رحلتك القادمة.')}</p>
      ${
        has('forms')
          ? `<label class="mono-field${config.field === 'underlined' ? ' mono-underlined' : ''}">
        ${msg('Story title', 'عنوان القصة')}
        <input class="mono-input" maxlength="72" value="${title}">
      </label>`
          : ''
      }
      ${buttons}
    </article>
    <div class="${has('feedback') ? 'mono-callout mono-info' : ''}" role="status" data-message>${msg('Changes stay in this preview.', 'تبقى التغييرات داخل هذه المعاينة.')}</div>
  </div>
</div>`
}
const sampleCSS = `
.theme-example { overflow-wrap:anywhere; }
.sample-content { display:grid; gap:calc(2 * var(--mono-spacing)); padding:calc(2 * var(--mono-spacing)); }
.sample-content article { display:grid; gap:calc(1.5 * var(--mono-spacing)); }
.sample-content h3, .sample-content p { margin:0; }
.sample-actions { display:flex; flex-wrap:wrap; align-items:center; gap:var(--mono-spacing); }
.sample-content [data-message] { font-size:.9rem; }
`
function bindExample(scope) {
  const find = (selector) => scope.querySelector(selector)
  const heading = find('[data-title]')
  const initial = heading.textContent
  const message = find('[data-message]')
  const input = find('input')
  const ar = scope.lang === 'ar'
  function save() {
    if (input && !input.value.trim()) {
      input.focus()
      message.textContent = ar ? 'أدخل عنوانًا للقصة.' : 'Enter a story title.'
      return
    }
    if (input) heading.textContent = input.value.trim()
    message.textContent = ar ? 'تم الحفظ في هذه المعاينة فقط.' : 'Saved in this preview only.'
  }
  if (input)
    input.onkeydown = (event) => {
      if (event.key === 'Enter' && !event.isComposing) save()
    }
  if (!find('[data-save]')) return
  find('[data-save]').onclick = save
  find('[data-reset]').onclick = () => {
    heading.textContent = initial
    if (input) input.value = initial
    message.textContent = ar ? 'تمت استعادة العنوان الأصلي.' : 'Original title restored.'
  }
}

// A shadow root keeps documentation form styles out of the component preview.
const shadow = byId('sample').attachShadow({ mode: 'open' })
shadow.innerHTML = `<link rel="stylesheet" href="/css/mono.css">
<style>${sampleCSS}</style><style id="overrides"></style><div id="demo"></div>`
const demo = shadow.getElementById('demo')
const overrides = shadow.getElementById('overrides')
let disposePreview, previousMarkup
function loadSheet(path, target = document.head) {
  if (target.querySelector(`link[href="${path}"]`)) return
  const link = document.createElement('link')
  link.href = path
  link.rel = 'stylesheet'
  target.append(link)
}
function update() {
  status.textContent = ''
  const config = readConfig()
  for (const [name, range] of Object.entries(ranges)) {
    const unit = range[4]
    const field = fields[name]
    field.previousElementSibling.textContent = field.value + unit
    field.setAttribute('aria-valuetext', field.value + unit)
    field.style.setProperty(
      '--progress',
      ((field.value - field.min) / (field.max - field.min)) * 100 + '%',
    )
  }
  for (const key of Object.keys(palette)) fields[key].nextElementSibling.textContent = fields[key].value
  for (const slug of fonts(config)) loadSheet('/fonts/' + slug + '/index.css')
  for (const slug of config.icons) {
    loadSheet('/icons/' + slug + '/index.css')
    loadSheet('/icons/' + slug + '/index.css', shadow)
  }
  const markup = example(config, showArabic)
  if (markup !== previousMarkup) {
    const oldSample = demo.firstElementChild
    const keepText = previousMarkup && oldSample?.lang === (showArabic ? 'ar' : 'en')
    const title = oldSample?.querySelector('[data-title]').textContent
    const draft = oldSample?.querySelector('input')?.value
    disposePreview?.()
    demo.innerHTML = markup
    const sample = demo.firstElementChild
    bindExample(sample)
    if (keepText) {
      sample.querySelector('[data-title]').textContent = title
      const input = sample.querySelector('input')
      if (input) input.value = draft ?? title
    }
    disposePreview = init(sample)
    previousMarkup = markup
  }
  overrides.textContent = themeCSS(config, true)
  source.textContent = themeCSS(config)
  showContrast(config)
  byId('summary').textContent =
    t('Optional styles', 'الأنماط الإضافية') +
    ' · ' +
    config.groups.length +
    ' / ' +
    Object.keys(groups).length +
    '   ·   ' +
    t('Icon packs', 'مجموعات الأيقونات') +
    ' · ' +
    config.icons.length
}

form.onsubmit = (event) => event.preventDefault()
form.oninput = (event) => {
  if (event.target.name === 'theme') {
    const name = fields.theme.value
    for (const [key, value] of Object.entries(themeColors(name))) fields[key].value = value
    fields.radius.value = parseInt(themes[name]['--mono-radius'])
    fields.buttonRadius.value = fields.radius.value
    fields.width.value = parseInt(themes[name]['--mono-border-width'])
  }
  if (event.target.name === 'radius') fields.buttonRadius.value = fields.radius.value
  if (event.target.name === 'density') {
    fields.spacing.value = parseInt(densities[fields.density.value]['--mono-spacing'])
    fields.height.value = parseInt(densities[fields.density.value]['--mono-control-height'])
  }
  update()
}
byId('direction').onclick = (event) => {
  showArabic = !showArabic
  event.currentTarget.setAttribute('aria-pressed', String(showArabic))
  update()
}
byId('reset').onclick = () => {
  showArabic = arabic
  byId('direction').setAttribute('aria-pressed', String(showArabic))
  previousMarkup = null
  apply(initial)
  status.textContent = t('Default theme restored.', 'تمت استعادة المظهر الافتراضي.')
}
byId('import').onclick = () => file.click()
file.onchange = async () => {
  const upload = file.files[0]
  file.value = ''
  if (!upload) return
  try {
    if (upload.size > 16384) throw Error()
    const config = migrate(JSON.parse(await upload.text()))
    if (!valid(config)) throw Error()
    apply(config)
    status.textContent = t('Theme imported.', 'تم استيراد المظهر.')
  } catch {
    status.textContent = t(
      'Invalid theme. Choose a Mono Studio theme config under 16 KB.',
      'ملف المظهر غير صالح. اختر إعدادات مظهر من استوديو مونو بحجم أقل من ١٦ كيلوبايت.',
    )
  }
}
byId('export').onclick = () => download('mono.config.json', pretty(readConfig()), 'application/json')
byId('css').onclick = () => download('mono.theme.css', themeCSS(readConfig()), 'text/css')
byId('bundle').onclick = async (event) => {
  const trigger = event.currentTarget
  const config = readConfig()
  const rtl = showArabic
  trigger.disabled = true
  status.textContent = t('Preparing files…', 'جارٍ تجهيز الملفات…')
  try {
    const parts = [
      'foundation',
      ...config.groups.map((group) =>
        ['utilities', 'layout'].includes(group) ? group : 'components/' + group,
      ),
    ]
    const styles = await Promise.all(
      parts.map(async (name) => {
        const response = await fetch('/css/' + name + '.min.css')
        if (!response.ok) throw Error()
        return (await response.text()).replace(/\/\*# sourceMappingURL=.*?\*\//g, '')
      }),
    )
    const page = `<!doctype html>
<html lang="${rtl ? 'ar' : 'en'}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Mono Studio</title>
  <link rel="stylesheet" href="mono.min.css">
  <link rel="stylesheet" href="mono.theme.css">
  <style>body{margin:0;background:var(--mono-background)}.theme-example{max-width:42rem;margin:auto}${sampleCSS}</style>
</head>
<body>
<main>${example(config, rtl)}</main>
<script src="js/mono.min.js"></script>
<script src="example.js"></script>
</body>
</html>`
    await archive(
      'mono-custom',
      {
        'index.html': page,
        'example.js': `(${bindExample})(document.querySelector('.theme-example'))\n`,
        'mono.config.json': pretty(config),
        'mono.tokens.json': pretty({
          ...tokens,
          ...properties(config),
          '--mono-card-shadow': tokens['--mono-elevation-' + config.elevation],
        }),
        'mono.theme.css': themeCSS(config),
        'mono.min.css': styles.join('\n'),
      },
      ['js/mono.min.js', 'js/mono.min.js.map'],
      fonts(config),
      config.icons,
    )
    status.textContent = t('Extract the ZIP and open index.html.', 'فك ضغط الملف وافتح index.html.')
  } catch {
    status.textContent = t(
      'Could not load the selected assets. Retry the download.',
      'تعذّر تحميل الملفات المختارة. أعد المحاولة.',
    )
  } finally {
    trigger.disabled = false
  }
}
apply(initial)
