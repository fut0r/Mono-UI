import { createTheme, families, scale, tokens } from '/js/mono.esm.js'

const root = document.querySelector('#studio')
const arabic = document.documentElement.lang.startsWith('ar')
const t = (english, translation) => (arabic ? translation : english)
const defaults = {
  version: 1,
  body: 'roboto',
  heading: 'inherit',
  arabic: 'noto-sans-arabic',
  code: 'roboto-mono',
  size: parseFloat(tokens['--mono-font-size']) * 16,
  display: parseFloat(scale.find((role) => role.slug === 'display-1').maxSize) * 16,
  weight: Number(tokens['--mono-font-weight']),
  leading: Number(tokens['--mono-line-height']),
  tracking: parseFloat(tokens['--mono-letter-spacing']) || 0,
  responsive: true,
}

// Both the preview and the downloadable stylesheet use these public overrides.
function theme(config) {
  const overrides = {
    '--mono-font-family': families[config.body],
    '--mono-font-arabic': families[config.arabic] ?? 'sans-serif',
    '--mono-font-code': families[config.code] ?? 'monospace',
    '--mono-font-size': `${config.size / 16}rem`,
    '--mono-font-weight': config.weight,
    '--mono-line-height': config.leading,
    '--mono-letter-spacing': config.tracking === 0 ? 'normal' : `${config.tracking}em`,
  }
  if (config.heading !== 'inherit') overrides['--mono-font-heading'] = families[config.heading]
  if (!config.responsive) {
    for (const role of scale) {
      if (role.size.startsWith('clamp(')) overrides[`--mono-${role.slug}-size`] = role.maxSize
    }
  }
  if (config.display !== defaults.display) {
    // Shift the Display 1 ramp without changing its 400–1200px interval at a 16px root.
    const max = config.display / 16
    overrides['--mono-display-1-size'] = config.responsive
      ? `clamp(${max - 0.5}rem, ${max - 0.75}rem + 1vw, ${max}rem)`
      : `${max}rem`
  }
  const selected = [config.body, config.heading, config.arabic, config.code]
  const fonts = new Set(selected.filter((slug) => Object.hasOwn(families, slug)))
  const imports = ['css/mono.css', ...Array.from(fonts, (slug) => `fonts/${slug}/index.css`)]
  const css = imports.map((path) => `@import "./${path}";`).join('\n') + '\n\n' + createTheme(overrides)
  return { css, overrides, fonts }
}

// This example deliberately omits the text that the visitor edits in Studio.
// Keep their settings reusable across devices without saving any sample text.
const specimenPage = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Mono Studio · Typography</title>
  <link rel="stylesheet" href="mono.theme.css">
  <style>main{max-width:38rem;margin:8vh auto;padding-inline:1rem}</style>
</head>
<body>
  <main class="mono-type">
    <h1 class="mono-display-1">Cairo at first light</h1>
    <p class="mono-body">The first boats are crossing the Nile.</p>
    <section lang="ar" dir="rtl">
      <h2 class="mono-display-1">القاهرة مع أول ضوء</h2>
      <p class="mono-body">تعبر المراكب الأولى نهر النيل.</p>
    </section>
    <code class="mono-code">const city = "Cairo";</code>
  </main>
</body>
</html>`

function download(filename, text, type) {
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(new Blob([text], { type }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function studio(catalog) {
  root.innerHTML = `
    <div class="studio-workspace">
      <form id="studio-controls" aria-label="${t('Typography settings', 'إعدادات الخطوط')}">
        <div class="studio-bar">
          <h2>${t('Type settings', 'إعدادات الخطوط')}</h2>
          <button type="button" id="studio-reset">${t('Reset', 'إعادة ضبط')}</button>
        </div>
        <div class="studio-families">
          <label>${t('Body font', 'خط النص')}<select name="body"></select></label>
          <label>${t('Headings', 'العناوين')}<select name="heading" aria-describedby="studio-heading-hint"><option value="inherit">${t('Match body', 'مثل النص')}</option></select></label>
          <label>${t('Arabic', 'العربية')}<select name="arabic"><option value="system">${t('System sans', 'خط النظام')}</option></select></label>
          <label>${t('Code', 'الشفرة')}<select name="code"><option value="system">${t('System mono', 'خط نظام ثابت العرض')}</option></select></label>
          <p id="studio-heading-hint">${t('Arabic headings and paragraphs share the Arabic font.', 'تستخدم عناوين النص العربي وفقراته الخط العربي نفسه.')}</p>
        </div>
        <div class="studio-body">
          <label>${t('Body weight', 'وزن الخط')}<select name="weight" aria-describedby="studio-weight-hint"></select></label>
          <span id="studio-weight-hint" class="mono-sr-only">${t('Weights shared by the body and Arabic fonts.', 'الأوزان التي يدعمها كل من خط النص والخط العربي.')}</span>
          <label>${t('Body size', 'حجم النص')}<span aria-hidden="true"></span>
            <input id="studio-size" name="size" type="range" min="12" max="28" step="1">
          </label>
          <label>${t('Line height', 'ارتفاع السطر')}<span aria-hidden="true"></span>
            <input id="studio-leading" name="leading" type="range" min="1.2" max="2.2" step="0.05">
          </label>
          <label>${t('Letter spacing', 'تباعد الحروف')}<span aria-hidden="true" dir="ltr"></span>
            <input id="studio-tracking" name="tracking" type="range" min="-0.05" max="0.15" step="0.005">
          </label>
          <label>${t('Display 1 size', 'حجم عرض ١')}<span aria-hidden="true"></span>
            <input id="studio-display" name="display" type="range" min="28" max="44" step="1">
          </label>
        </div>
        <label class="studio-check">
          <input name="responsive" type="checkbox"> ${t('Scale display text with viewport', 'تغيير حجم العناوين حسب عرض الشاشة')}
        </label>
      </form>
      <div class="studio-preview">
        <div class="studio-bar">
          <h2>${t('Live preview', 'معاينة مباشرة')}</h2>
          <span>${t('Edit the text in place.', 'عدّل النص مباشرةً هنا.')}</span>
        </div>
        <div id="studio-sample" class="mono-type">
          <section lang="en" dir="ltr">
            <span class="sample-label" id="studio-latin"></span>
            <div class="mono-display-1" role="textbox" aria-label="English heading" aria-multiline="true" contenteditable="plaintext-only">Cairo at first light</div>
            <div class="mono-body" role="textbox" aria-label="English body" aria-multiline="true" contenteditable="plaintext-only">From the bridge, you can see the first boats crossing the Nile. A baker lifts the shutters on the corner and the smell of warm bread fills the street.</div>
          </section>
          <section lang="ar" dir="rtl">
            <span class="sample-label" id="studio-arabic"></span>
            <div class="mono-display-1" role="textbox" aria-label="العنوان" aria-multiline="true" contenteditable="plaintext-only">القاهرة مع أول ضوء</div>
            <div class="mono-body" role="textbox" aria-label="النص العربي" aria-multiline="true" contenteditable="plaintext-only">من فوق الجسر، ترى أولى المراكب تعبر النيل. يفتح الخبّاز دكّانه عند ناصية الشارع، وتملأ رائحة الخبز الساخن المكان.</div>
          </section>
          <div class="mono-code" lang="en" dir="ltr" role="textbox" aria-label="Code sample" aria-multiline="true" contenteditable="plaintext-only">const city = "Cairo";\nconst locale = "ar-EG";</div>
        </div>
      </div>
    </div>
    <div class="studio-actions">
      <input type="file" accept=".json,application/json" id="studio-file" aria-label="${t('Settings file', 'ملف الإعدادات')}" hidden>
      <button id="studio-import">${t('Import JSON', 'استيراد JSON')}</button>
      <button id="studio-export">${t('Export JSON', 'تصدير JSON')}</button>
      <button id="studio-copy">${t('Copy CSS', 'نسخ CSS')}</button>
      <button id="studio-download">${t('Download CSS', 'تنزيل CSS')}</button>
      <button id="studio-bundle">${t('Download ZIP', 'تنزيل ZIP')}</button>
    </div>
    <p id="studio-package-hint">${t('The ZIP contains an HTML example, the core styles, your settings and the selected font files with their licenses. Edited text stays in the browser.', 'يشمل ملف ZIP مثال HTML والأنماط الأساسية وإعداداتك وملفات الخطوط المختارة وتراخيصها. يبقى نصّ المعاينة المعدّل في المتصفح.')}</p>
    <div id="studio-status" role="status"></div>
    <details id="studio-result">
      <summary>${t('Generated CSS', 'شفرة CSS الناتجة')}</summary>
      ${
        arabic
          ? `
      <p>ضع <code dir="ltr">mono.theme.css</code> بجانب مجلدَي <code dir="ltr">css/</code> و<code dir="ltr">fonts/</code>
      من <a href="/ar/downloads/">الحزمة</a>. أضف <code dir="ltr">&lt;link rel="stylesheet" href="mono.theme.css"&gt;</code>
      إلى صفحتك وطبّق <code dir="ltr">class="mono-type"</code> على الحاوية.</p>
      <p>يعرض الاستوديو أوزان الخطوط المشتركة ويحوّل المقاسات إلى rem على أساس 16 بكسل.
      ينطبق الخط العربي على العناوين والنصوص الموسومة بـ <code dir="ltr">lang="ar"</code>.
      يستخدم العنوانان في المعاينة الفئة <code dir="ltr">mono-display-1</code>.
      صدّر ملف JSON لاستعادة الإعدادات لاحقًا. يبقى نص العينة في هذه الصفحة.</p>`
          : `
      <p>Save <code>mono.theme.css</code> alongside the <code>css/</code> and <code>fonts/</code>
      folders from the <a href="/downloads/">distribution</a>. Add <code>&lt;link rel="stylesheet" href="mono.theme.css"&gt;</code>
      to your page and apply <code>class="mono-type"</code> to a container.</p>
      <p>Studio lists body weights shared by both fonts and converts sizes to rem using a 16px base.
      The Arabic font applies to headings and body text marked <code>lang="ar"</code>.
      Both headings in the preview use <code>mono-display-1</code>.
      Export JSON to restore these settings later. Your sample text stays on this page.</p>`
      }
      <pre dir="ltr"><code></code></pre>
    </details>`
  const find = (selector) => root.querySelector(selector)
  const form = find('form')
  for (const range of form.querySelectorAll('input[type=range]')) range.dir = 'ltr'
  const fields = form.elements
  const sample = find('#studio-sample')
  const source = find('pre code')
  const status = find('#studio-status')
  const file = find('#studio-file')
  const original = new Map(
    Array.from(sample.querySelectorAll('[contenteditable]'), (el) => [el, el.textContent]),
  )
  const fontBySlug = new Map(catalog.map((font) => [font.slug, font]))
  const ranges = { size: 'px', display: 'px', leading: '', tracking: 'em' }
  for (const { slug, name, subsets } of catalog) {
    // A display face is available as an accent only. Keep the application's body legible.
    if (slug !== 'special-elite') fields.body.add(new Option(name, slug))
    fields.heading.add(new Option(name, slug))
    if (subsets.includes('arabic')) fields.arabic.add(new Option(name, slug))
    if (slug === defaults.code) fields.code.add(new Option(name, slug))
  }

  // Both body specimens share one weight token. Offer only weights available
  // in both families so the browser never has to simulate a missing face.
  function bodyWeights(body, arabic) {
    const { weights } = fontBySlug.get(body)
    const arabicWeights = fontBySlug.get(arabic)?.weights
    return arabicWeights ? weights.filter((weight) => arabicWeights.includes(weight)) : weights
  }

  function setWeights(body, arabic, preferred) {
    const weights = bodyWeights(body, arabic)
    fields.weight.replaceChildren(...weights.map((weight) => new Option(weight, weight)))
    fields.weight.value = weights.includes(preferred) ? preferred : defaults.weight
  }

  function settings() {
    const config = { version: defaults.version }
    for (const field of form.querySelectorAll('input, select')) {
      config[field.name] =
        field.type === 'checkbox'
          ? field.checked
          : typeof defaults[field.name] === 'number'
            ? Number(field.value)
            : field.value
    }
    return config
  }

  function refresh() {
    const config = settings()
    const { css, overrides, fonts } = theme(config)
    const label = (slug) => fontBySlug.get(slug)?.name ?? t('System sans', 'خط النظام')
    const head = config.heading === 'inherit' ? config.body : config.heading
    find('#studio-latin').textContent = [...new Set([head, config.body])].map(label).join(' / ')
    find('#studio-arabic').textContent = label(config.arabic)
    for (const slug of fonts) {
      const href = `/fonts/${slug}/index.css`
      if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) continue
      const sheet = document.createElement('link')
      sheet.rel = 'stylesheet'
      sheet.href = href
      sheet.onerror = () => {
        sheet.remove()
        status.textContent = t(
          'The font stylesheet could not load. The preview is using a fallback.',
          'تعذّر تحميل ملف تنسيق الخط. تستخدم المعاينة خطًا بديلًا.',
        )
      }
      document.head.append(sheet)
    }
    for (const [name, unit] of Object.entries(ranges)) {
      const value =
        config[name] + unit + (name === 'display' && config.responsive ? t(' max', ' كحدّ أقصى') : '')
      const field = fields[name]
      field.style.setProperty(
        '--progress',
        ((config[name] - field.min) / (field.max - field.min)) * 100 + '%',
      )
      field.setAttribute('aria-valuetext', value)
      field.previousElementSibling.textContent = value
    }
    status.textContent = ''
    sample.removeAttribute('style')
    for (const [key, value] of Object.entries(overrides)) sample.style.setProperty(key, value)
    source.textContent = css
  }

  function apply(config) {
    setWeights(config.body, config.arabic, config.weight)
    for (const field of form.querySelectorAll('input, select')) {
      if (field.type === 'checkbox') field.checked = config[field.name]
      else field.value = config[field.name]
    }
    refresh()
  }

  function validate(config) {
    if (
      config?.version !== defaults.version ||
      Object.keys(config).length !== Object.keys(defaults).length
    ) {
      throw new Error(
        t(
          'Choose a Mono Studio typography settings file (version 1).',
          'اختر ملف إعدادات خطوط استوديو مونو من الإصدار الأول.',
        ),
      )
    }
    for (const [key, expected] of Object.entries(defaults)) {
      const value = config[key]
      const field = fields[key]
      const invalid = () => {
        throw new Error(
          t(
            `Invalid ${key} in settings. Check the file and try again.`,
            `القيمة ${key} غير صالحة. تحقّق من الملف وحاول مجددًا.`,
          ),
        )
      }
      if (typeof value !== typeof expected) invalid()
      if (
        typeof value === 'string' &&
        !Array.from(field.options).some((option) => option.value === value)
      )
        invalid()
      if (key === 'weight' && !bodyWeights(config.body, config.arabic).includes(value)) invalid()
      if (key in ranges) {
        const steps = (value - field.min) / field.step
        if (value < +field.min || value > +field.max || Math.abs(steps - Math.round(steps)) > 1e-8)
          invalid()
      }
    }
  }

  form.addEventListener('input', (event) => {
    if (event.target === fields.body || event.target === fields.arabic) {
      setWeights(fields.body.value, fields.arabic.value, Number(fields.weight.value))
    }
    refresh()
  })
  find('#studio-reset').onclick = () => {
    for (const [field, text] of original) field.textContent = text
    apply(defaults)
    status.textContent = t(
      'Default settings and samples restored.',
      'استُعيدت الإعدادات والعينات الافتراضية.',
    )
  }
  find('#studio-import').onclick = () => file.click()
  file.onchange = async () => {
    const upload = file.files[0]
    if (!upload) return
    file.value = ''
    try {
      if (upload.size > 16384)
        throw new Error(
          t(
            'Choose a settings file no larger than 16 KB.',
            'اختر ملف إعدادات لا يزيد حجمه على 16 كيلوبايت.',
          ),
        )
      const config = JSON.parse(await upload.text())
      validate(config)
      apply(config)
      status.textContent = t('Typography settings imported.', 'استُوردت إعدادات الخطوط.')
    } catch (error) {
      status.textContent =
        error instanceof SyntaxError
          ? t('The file contains invalid JSON.', 'صيغة JSON في الملف غير صالحة.')
          : error.message
    }
  }
  find('#studio-export').onclick = () =>
    download('mono.config.json', JSON.stringify(settings(), null, 2), 'application/json')
  find('#studio-bundle').onclick = async (event) => {
    const trigger = event.currentTarget
    const config = settings()
    const { css, fonts, overrides } = theme(config)
    trigger.disabled = true
    status.textContent = t('Preparing files…', 'جارٍ تجهيز الملفات…')
    try {
      const { archive } = await import('/archive.js')
      await archive(
        'mono-typography',
        {
          'index.html': specimenPage,
          'mono.config.json': JSON.stringify(config, null, 2),
          'mono.theme.css': css,
          'mono.tokens.json': JSON.stringify(overrides, null, 2),
        },
        ['css/mono.css'],
        [...fonts],
      )
      status.textContent = t('Extract the ZIP and open index.html.', 'فك ضغط الملف وافتح index.html.')
    } catch {
      status.textContent = t(
        'A required file could not load. Try downloading again.',
        'تعذّر تحميل ملف مطلوب. حاول التنزيل مجدّدًا.',
      )
    } finally {
      trigger.disabled = false
    }
  }
  find('#studio-download').onclick = () => {
    download('mono.theme.css', source.textContent, 'text/css')
    status.textContent = t(
      'Save mono.theme.css next to the css/ and fonts/ folders. Expand Generated CSS for the link tag.',
      'ضع ملف mono.theme.css بجوار مجلدَي التنسيق والخطوط. افتح شفرة CSS الناتجة لعرض وسم الربط.',
    )
  }
  find('#studio-copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(source.textContent)
      status.textContent = t('CSS copied.', 'نُسخت شفرة CSS.')
    } catch {
      find('details').open = true
      window.getSelection().selectAllChildren(source)
      status.textContent = t(
        'CSS selected. Use the copy command on your device.',
        'حُدّدت شفرة CSS. استخدم أمر النسخ على جهازك.',
      )
    }
  }
  const slug = new URLSearchParams(location.search).get('font')
  const config = { ...defaults }
  if (fontBySlug.has(slug)) {
    if (slug === 'special-elite' || slug === 'roboto-slab') config.heading = slug
    else if (slug !== defaults.arabic && slug !== defaults.code) config.body = slug
    if (fontBySlug.get(slug).subsets.includes('arabic')) config.arabic = slug
  }
  apply(config)
}

try {
  const response = await fetch('/fonts/catalog.json')
  if (!response.ok) throw new Error('Font catalog unavailable')
  studio(await response.json())
} catch (error) {
  root.textContent = t(
    'Mono Studio could not load the typography settings. Reload this page to try again.',
    'تعذّر تحميل إعدادات الخطوط. أعد تحميل الصفحة للمحاولة مجددًا.',
  )
  throw error
}
