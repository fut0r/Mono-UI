const root = document.querySelector('#icon-browser')
const ar = document.documentElement.lang.startsWith('ar')
const t = (english, arabic) => (ar ? arabic : english)
const format = new Intl.NumberFormat(ar ? 'ar' : 'en')
const count = (value) => format.format(value)
const byId = (id) => root.querySelector('#ic-' + id)
const classNames = (set, name) => `mono-${set.slug} mono-${set.slug}-${name}`
const familyPath = (set) => `/icons/${set.slug}/`
const copyLabel = t('Copy HTML', 'نسخ HTML')
const closeLabel = t('Close', 'إغلاق')
const installLabel = t('Installation', 'التثبيت')
const resetLabel = t('Reset', 'إعادة ضبط')
const defaultSize = 24
const pageSize = 48
const panels = new Map()
const drawings = new Map()
const sheets = new Map()
const categories = {
  action: ['Actions', 'إجراءات'],
  alert: ['Alerts', 'تنبيهات'],
  av: ['Audio and video', 'صوت وفيديو'],
  communication: ['Communication', 'تواصل'],
  content: ['Content', 'محتوى'],
  device: ['Devices', 'أجهزة'],
  editor: ['Editing', 'تحرير'],
  file: ['Files', 'ملفات'],
  hardware: ['Hardware', 'عتاد'],
  home: ['Home', 'منزل'],
  image: ['Images', 'صور'],
  maps: ['Maps', 'خرائط'],
  navigation: ['Navigation', 'تنقّل'],
  notification: ['Notifications', 'إشعارات'],
  other: ['Other', 'أخرى'],
  places: ['Places', 'أماكن'],
  search: ['Search', 'بحث'],
  social: ['Social', 'تواصل اجتماعي'],
  toggle: ['Toggles', 'مفاتيح تبديل'],
  data: ['Data', 'بيانات'],
  interface: ['Interface', 'واجهة'],
  media: ['Media', 'وسائط'],
  table: ['Tables', 'جداول'],
  utilities: ['Utilities', 'أدوات'],
  security: ['Security', 'أمان'],
  commerce: ['Commerce', 'تجارة'],
  miscellaneous: ['Miscellaneous', 'متفرقات'],
}
// Search the original names and Palantir tags. A few bilingual synonyms
// make frequent actions easy to find using an Arabic keyboard.
const synonyms = {
  search: 'بحث ابحث',
  home: 'الرئيسية منزل بيت',
  settings: 'إعدادات ضبط',
  cog: 'إعدادات ضبط',
  menu: 'قائمة',
  add: 'إضافة جديد',
  plus: 'إضافة جديد',
  delete: 'حذف',
  trash: 'حذف',
  edit: 'تحرير تعديل',
  pencil: 'تعديل قلم',
  remove: 'إزالة حذف',
  close: 'إغلاق',
  user: 'مستخدم شخص',
  person: 'شخص مستخدم',
  download: 'تنزيل تحميل',
  upload: 'رفع',
  print: 'طباعة',
  email: 'بريد رسالة',
  envelope: 'بريد رسالة',
  folder: 'مجلد',
  star: 'نجمة',
  favorite: 'مفضلة قلب',
  heart: 'قلب مفضلة',
  notifications: 'إشعارات',
  lock: 'قفل',
  info: 'معلومات',
  warning: 'تحذير',
  file: 'ملف',
  check: 'صح تأكيد',
  calendar: 'تقويم',
  image: 'صورة',
  save: 'حفظ',
  arrow: 'سهم',
  phone: 'هاتف',
  play: 'تشغيل',
}
const featured = [
  'search',
  'home',
  'menu',
  'menu-hamburger',
  'settings',
  'cog',
  'favorite',
  'heart',
  'star',
  'person',
  'user',
  'notifications',
  'bell',
  'email',
  'envelope',
  'edit',
  'pencil',
  'add',
  'plus',
  'delete',
  'trash',
  'check',
  'ok',
  'close',
  'remove',
  'lock',
  'info',
  'folder',
  'calendar',
  'print',
  'download',
  'upload',
  'share',
  'send',
  'refresh',
  'help',
  'warning',
  'arrow_back',
  'arrow-left',
]
const order = new Map(featured.map((name, i) => [name, i]))
const rank = (name) => order.get(name) ?? (/^\d/.test(name) ? 1000 : 100)
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/[إأآ]/g, 'ا')
    .replace(/[\u064b-\u065f\u0640]/g, '')
    .trim()
function index([name, code, group, tags = '']) {
  const keywords = name
    .split(/[_-]/)
    .map((part) => synonyms[part] || '')
    .join(' ')
  return {
    name,
    code,
    group,
    terms: normalize(`${name} ${tags} ${keywords} U+${code.toString(16).padStart(4, '0')}`),
  }
}

async function resource(url, json = true) {
  const response = await fetch(url)
  if (!response.ok) throw Error(url)
  return json ? response.json() : response.text()
}
function register(set) {
  const href = familyPath(set) + 'index.css'
  if (sheets.has(href)) return sheets.get(href)
  if (document.querySelector(`link[href="${href}"]`)) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  const loaded = new Promise((resolve, reject) => {
    link.onload = resolve
    link.onerror = () => {
      sheets.delete(href)
      link.remove()
      reject(Error(href))
    }
  })
  sheets.set(href, loaded)
  document.head.append(link)
  return loaded
}

function browser(catalog) {
  root.innerHTML = `
    <fieldset class="ic-sets">
      <legend class="mono-sr-only">${t('Icon collection', 'مجموعة الأيقونات')}</legend>
      ${catalog
        .map(
          (
            set,
            i,
          ) => `<label><input type="radio" name="ic-set" value="${set.slug}" ${i ? '' : 'checked'}>
        <span lang="en">${set.name}</span> <small>${count(set.count)}</small></label>`,
        )
        .join('')}
    </fieldset>
    <div class="ic-controls">
      <label class="ic-find">${t('Search icons', 'بحث عن أيقونة')}
        <input type="search" id="ic-query" placeholder="${t('Name, class or U+ code', 'الاسم أو الفئة أو رمز U+')}" autocomplete="off" maxlength="100" dir="auto" aria-describedby="ic-keys">
      </label>
      <label>${t('Category', 'التصنيف')}<select id="ic-category"></select></label>
      <label><span>${t('Size', 'الحجم')} <output for="ic-size" id="ic-px"></output></span>
        <input id="ic-size" dir="ltr" type="range" min="12" max="64" value="${defaultSize}" step="1">
      </label>
      <label>${t('Color', 'اللون')}<input type="color" id="ic-color"></label>
      <button type="button" id="ic-reset">${resetLabel}</button>
    </div>
    <details class="ic-install">
      <summary>${installLabel} · <span id="ic-install-name" lang="en"></span></summary>
      <p>${t(
        'Extract the compiled ZIP beside your page. Keep the stylesheet, WOFF2 file and license together in the selected icon folder.',
        'فك ضغط الحزمة المجمّعة بجانب صفحتك. احتفظ بملف التنسيق وخط WOFF2 والترخيص معًا في مجلد المجموعة المختارة.',
      )}</p>
      <pre dir="ltr" id="ic-link"></pre>
      <p>${t(
        'With npm and a bundler that supports CSS, import the selected collection in your JavaScript entry file.',
        'إذا كنت تستخدم npm وأداة بناء تدعم CSS، فاستورد المجموعة المختارة في ملف JavaScript الرئيسي.',
      )}</p>
      <pre dir="ltr" id="ic-import"></pre>
      <p>${t(
        'Select an icon to copy its HTML. Keep decorative icons hidden from assistive technology. Give an icon-only button its own accessible name.',
        'اختر أيقونة لنسخ شفرتها. أخفِ الأيقونات الزخرفية عن التقنيات المساعدة. أعطِ الزر الذي يحتوي على أيقونة فقط اسمًا واضحًا لقارئات الشاشة.',
      )}</p>
      <button type="button" id="ic-pack">${t('Download collection ZIP', 'تنزيل المجموعة بصيغة ZIP')}</button>
      <a href="${ar ? '/ar' : ''}/downloads/">${t('Download Mono UI', 'تنزيل Mono UI')}</a>
      <a href="${ar ? '/ar' : ''}/installation/#npm">${t('Install with npm', 'التثبيت عبر npm')}</a>
      <a href="/icons/NOTICE.md">${t('Attribution and sources', 'حقوق النشر والمصادر')}</a>
      <p id="ic-pack-status" role="status"></p>
    </details>
    <div class="ic-summary">
      <p role="status" id="ic-count"></p>
      <div class="ic-pager">
        <button type="button" id="ic-previous">${t('Previous', 'السابق')}</button>
        <bdi id="ic-index"></bdi>
        <button type="button" id="ic-next">${t('Next', 'التالي')}</button>
      </div>
    </div>
    <p id="ic-keys">${t('Press ↓ from search to browse results. Use the arrow keys to move and Enter to inspect an icon.', 'اضغط ↓ في حقل البحث لتصفّح النتائج. تنقّل بالأسهم واضغط مفتاح الإدخال لعرض تفاصيل الأيقونة.')}</p>
    <div class="ic-grid" id="ic-grid" role="group" aria-describedby="ic-keys" aria-label="${t('Icon previews', 'معاينة الأيقونات')}"></div>
    <p id="ic-note" class="ic-note"></p>
    <p class="ic-credits"><span id="ic-credit" lang="en"></span>
      <a id="ic-license"></a> · <a id="ic-source">${t('Source', 'المصدر')}</a>
      <a href="https://glyphicons.com/old/license.html#old-halflings-bootstrap" id="ic-legacy" hidden>${t('Legacy Bootstrap terms', 'شروط Bootstrap القديمة')}</a>
    </p>
    <dialog id="ic-dialog" aria-labelledby="ic-title">
      <div class="ic-titlebar"><h2 id="ic-title" dir="ltr"></h2>
        <button type="button" id="ic-close" autofocus aria-label="${closeLabel}">×</button>
      </div>
      <div class="ic-dialog-content">
        <div class="ic-sample">
          <div class="ic-swatch" id="ic-swatch"></div>
          <div><p id="ic-info" lang="en"></p>
            <p id="ic-codepoint" dir="ltr"></p>
            <button type="button" id="ic-copy-name">${t('Copy identifier', 'نسخ المعرّف')}</button>
          </div>
        </div>
        <h3>HTML</h3>
        <pre dir="ltr" id="ic-html"></pre>
        <div class="ic-buttons">
          <button type="button" id="ic-copy-html">${copyLabel}</button>
          <button type="button" id="ic-download">${t('Download SVG', 'تنزيل SVG')}</button>
        </div>
        <p class="ic-note" id="ic-format"></p>
        <p id="ic-status" role="status"></p>
      </div>
    </dialog>`

  const query = byId('query')
  const category = byId('category')
  const size = byId('size')
  const color = byId('color')
  const grid = byId('grid')
  const dialog = byId('dialog')
  const status = byId('status')
  let set,
    rows = [],
    page = 0,
    selected,
    customColor = false,
    request = 0
  const themeColor = () => getComputedStyle(root).getPropertyValue('--ink').trim()
  color.value = themeColor()
  const observer = new MutationObserver(() => {
    if (!customColor) color.value = themeColor()
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  function paint() {
    root.style.setProperty('--mono-icon-color', customColor ? color.value : 'var(--ink)')
    root.style.setProperty('--mono-icon-size', size.value + 'px')
    size.style.setProperty('--progress', ((size.value - size.min) * 100) / (size.max - size.min) + '%')
    byId('px').value = size.value + 'px'
    size.setAttribute('aria-valuetext', size.value + 'px')
  }
  function icon(name) {
    const span = document.createElement('span')
    span.className = classNames(set, name)
    span.setAttribute('aria-hidden', 'true')
    return span
  }
  function display() {
    const typed = query.value.trim().toLowerCase().replace(/^\./, '')
    const prefix = 'mono-' + set.slug + '-'
    const phrase = normalize(typed.startsWith(prefix) ? typed.slice(prefix.length) : typed)
    const terms = phrase.split(/\s+/)
    const results = rows.filter(
      (row) =>
        (!category.value || category.value === row.group) &&
        terms.every((word) => row.terms.includes(word)),
    )
    const exact = results.findIndex((row) => normalize(row.name) === phrase)
    if (exact > 0) results.unshift(...results.splice(exact, 1))
    const pages = Math.ceil(results.length / pageSize)
    page = Math.max(0, Math.min(page, pages - 1))
    const shown = results.slice(page * pageSize, (page + 1) * pageSize)
    byId('count').textContent = shown.length
      ? t(`${count(results.length)} icons`, `عدد الأيقونات ${count(results.length)}`)
      : t('No matches. Try another name or category.', 'لا نتائج. جرّب اسمًا أو تصنيفًا آخر.')
    byId('previous').disabled = page === 0
    byId('next').disabled = page >= pages - 1
    byId('index').textContent = `${count(page + 1)} / ${count(pages)}`
    root.querySelector('.ic-pager').hidden = pages < 2
    grid.replaceChildren(
      ...shown.map((row, i) => {
        const tile = document.createElement('button')
        tile.type = 'button'
        tile.tabIndex = i === 0 ? 0 : -1
        tile.setAttribute('aria-haspopup', 'dialog')
        const name = document.createElement('bdi')
        name.lang = 'en'
        // Give long source identifiers natural line breaks without changing
        // the characters people copy or search for.
        for (const part of row.name.split(/(?<=[_-])/)) {
          if (name.firstChild) name.append(document.createElement('wbr'))
          name.append(part)
        }
        tile.append(icon(row.name), name)
        tile.onclick = () => {
          tile.focus({ preventScroll: true })
          open(row)
        }
        return tile
      }),
    )
  }
  // Keep a single tab stop in the results. Measure the rendered row instead
  // of duplicating CSS breakpoints or assuming the text direction.
  grid.onfocusin = (event) => {
    for (const tile of grid.children) tile.tabIndex = tile === event.target ? 0 : -1
  }
  grid.onkeydown = (event) => {
    if (
      !/^Arrow(Up|Down|Left|Right)$|^(Home|End)$/.test(event.key) ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey
    )
      return
    const tiles = [...grid.children]
    const current = tiles.indexOf(event.target)
    if (current < 0) return
    const secondRow = tiles.findIndex((tile) => tile.offsetTop !== tiles[0].offsetTop)
    const columns = secondRow < 0 ? tiles.length : secondRow
    const forward = getComputedStyle(grid).direction === 'rtl' ? -1 : 1
    const target = {
      ArrowDown: current + columns,
      ArrowUp: current - columns,
      ArrowLeft: current - forward,
      ArrowRight: current + forward,
      Home: 0,
      End: tiles.length - 1,
    }
    event.preventDefault()
    tiles[target[event.key]]?.focus()
  }
  query.onkeydown = (event) => {
    if (event.key === 'ArrowDown' && !event.isComposing && grid.firstElementChild) {
      event.preventDefault()
      grid.firstElementChild.focus()
    }
  }
  function resetPage() {
    page = 0
    display()
  }
  async function change(next) {
    const ticket = ++request
    set = next
    byId('pack-status').textContent = ''
    rows = []
    grid.replaceChildren()
    byId('count').textContent = t('Loading icons…', 'جارٍ تحميل الأيقونات…')
    root.querySelector('.ic-pager').hidden = true
    category.replaceChildren(new Option(t('All categories', 'كل التصنيفات'), ''))
    byId('install-name').textContent = set.name
    byId('link').textContent = `<link rel="stylesheet" href="icons/${set.slug}/index.css">`
    byId('import').textContent = `import "@arabdev/mono-ui/icons/${set.slug}";`
    byId('credit').textContent = `${set.credit} · ${set.version} · `
    byId('license').textContent = set.license
    byId('license').href = familyPath(set) + 'LICENSE.txt'
    byId('source').href = set.source
    byId('legacy').hidden = set.slug !== 'glyphicons'
    byId('note').textContent =
      set.slug === 'glyphicons'
        ? t(
            'These Halflings come from Bootstrap 3.4.1. This collection provides font icons only.',
            'أيقونات Halflings مأخوذة من Bootstrap 3.4.1، وتتوفر هذه المجموعة كخط أيقونات فقط.',
          )
        : t(
            'Select an icon to copy its name or markup, or download a drawing as SVG.',
            'اختر أيقونة لنسخ اسمها أو شفرتها أو تنزيل الرسم بصيغة SVG.',
          )
    try {
      if (!panels.has(set.slug))
        panels.set(
          set.slug,
          resource(familyPath(set) + 'names.json').then((data) =>
            data
              .map(index)
              .sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, 'en')),
          ),
        )
      const [items] = await Promise.all([panels.get(set.slug), register(set)])
      if (ticket !== request) return
      rows = items
      const groups = [...new Set(rows.map((row) => row.group))].map((group) => [
        t(...categories[group]),
        group,
      ])
      groups.sort(([a], [b]) => a.localeCompare(b, ar ? 'ar' : 'en'))
      for (const [label, id] of groups) category.add(new Option(label, id))
      resetPage()
    } catch {
      panels.delete(next.slug)
      if (ticket === request)
        byId('count').textContent = t(
          'Unable to load this set. Retry with Reset.',
          'تعذّر تحميل المجموعة. اضغط إعادة ضبط للمحاولة مجددًا.',
        )
    }
  }
  function open(row) {
    selected = row.name
    status.textContent = ''
    byId('title').textContent = selected
    byId('info').textContent = set.name
    byId('codepoint').textContent = 'U+' + row.code.toString(16).toUpperCase().padStart(4, '0')
    byId('swatch').replaceChildren(icon(selected))
    const style = `font-size: ${size.value}px;${customColor ? ' color: ' + color.value + ';' : ''}`
    const source = `<span class="${classNames(set, selected)}" style="${style}" aria-hidden="true"></span>`
    byId('html').textContent = byId('link').textContent + '\n' + source
    byId('download').hidden = !set.viewBox || selected === 'blank'
    byId('format').textContent =
      selected === 'blank'
        ? t(
            'Blueprint uses this empty icon for spacing.',
            'تستخدم Blueprint هذه الأيقونة الفارغة للتباعد.',
          )
        : !set.viewBox
          ? byId('note').textContent
          : t(
              'The SVG includes attribution and the Apache 2.0 license.',
              'يتضمن ملف SVG حقوق النشر وترخيص Apache 2.0.',
            )
    byId('copy-html').onclick = () => copy(source)
    byId('copy-name').onclick = () => copy(selected)
    dialog.showModal()
  }
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value)
      status.textContent = t('Copied to clipboard.', 'تم النسخ إلى الحافظة.')
    } catch {
      status.textContent = t('Use your device’s copy command.', 'استخدم أمر النسخ على جهازك.')
      const field = document.createElement('textarea')
      field.setAttribute('aria-label', t('Text to copy', 'النص المراد نسخه'))
      field.readOnly = true
      field.dir = 'ltr'
      status.append(field)
      field.value = value
      field.select()
    }
  }

  const download = byId('download')
  download.onclick = async () => {
    const entry = set
    const name = selected
    download.disabled = true
    try {
      if (!drawings.has(entry.slug))
        drawings.set(
          entry.slug,
          Promise.all([
            resource(familyPath(entry) + 'paths.json'),
            resource(familyPath(entry) + 'LICENSE.txt', false),
          ]),
        )
      const [paths, license] = await drawings.get(entry.slug)
      if (set !== entry || selected !== name || !dialog.open) return
      const svg = exportDrawing(
        entry,
        name,
        paths[name],
        license,
        size.value,
        customColor ? color.value : 'currentColor',
      )
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
      const link = document.createElement('a')
      link.download = `${entry.slug}-${name}.svg`
      link.href = url
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      status.textContent = t('SVG prepared.', 'تم تجهيز الملف.')
    } catch {
      drawings.delete(entry.slug)
      if (set === entry && selected === name)
        status.textContent = t(
          'The SVG could not be prepared. Try again.',
          'تعذّر تجهيز الملف. حاول مجددًا.',
        )
    } finally {
      download.disabled = false
    }
  }

  byId('pack').onclick = async (event) => {
    const trigger = event.currentTarget
    const entry = set
    const result = byId('pack-status')
    trigger.disabled = true
    result.textContent = t('Preparing files…', 'جارٍ تجهيز الملفات…')
    try {
      const { archive } = await import('/archive.js')
      const page = `<!doctype html>
<html lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${entry.name}</title>
<link rel="stylesheet" href="icons/${entry.slug}/index.css">
<h1><span class="${classNames(entry, 'search')}" aria-hidden="true"></span> ${entry.name}</h1>
<p>${entry.credit} · <a href="icons/${entry.slug}/LICENSE.txt">${entry.license}</a></p>
<a href="icons/${entry.slug}/names.json">${t('Icon identifiers', 'معرّفات الأيقونات')}</a>
</html>`
      await archive(
        'mono-icons-' + entry.slug,
        { 'index.html': page },
        ['icons/' + entry.slug + '/names.json'],
        [],
        [entry.slug],
      )
      if (entry === set)
        result.textContent = t('Extract the ZIP and open index.html.', 'فك ضغط الملف وافتح index.html.')
    } catch {
      if (entry === set)
        result.textContent = t(
          'Unable to download the collection. Try again.',
          'تعذّر تنزيل المجموعة. حاول مجددًا.',
        )
    } finally {
      trigger.disabled = false
    }
  }

  root.querySelector('.ic-sets').onchange = (event) =>
    change(catalog.find((item) => item.slug === event.target.value))
  byId('close').onclick = () => dialog.close()
  byId('previous').onclick = () => {
    page--
    display()
  }
  byId('next').onclick = () => {
    page++
    display()
  }
  byId('reset').onclick = () => {
    query.value = category.value = ''
    size.value = defaultSize
    customColor = false
    color.value = themeColor()
    paint()
    if (rows.length) resetPage()
    else change(set)
  }
  query.oninput = resetPage
  category.onchange = resetPage
  size.oninput = paint
  color.oninput = () => {
    customColor = true
    paint()
  }
  paint()
  change(catalog[0])
}

function exportDrawing(set, name, paths, license, size, fill) {
  const NS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', `0 0 ${set.viewBox} ${set.viewBox}`)
  svg.setAttribute('width', size)
  svg.setAttribute('height', size)
  svg.setAttribute('fill', fill)
  const title = document.createElementNS(NS, 'title')
  title.textContent = name
  const info = document.createElementNS(NS, 'metadata')
  const credit =
    set.slug === 'material'
      ? 'Copyright 2018 Google, Inc. All Rights Reserved.'
      : 'Copyright Palantir Technologies, Inc.'
  const source =
    set.slug === 'material' ? 'font outlines, vertical coordinates inverted' : '16px path data'
  info.textContent = `${set.name} · ${set.version}\n${credit}\n${set.source}\nConverted by Mono UI from ${source}.\nhttps://www.apache.org/licenses/LICENSE-2.0\n${license}`
  svg.append(title, info)
  for (const d of paths) {
    const path = document.createElementNS(NS, 'path')
    path.setAttribute('d', d)
    svg.append(path)
  }
  return new XMLSerializer().serializeToString(svg)
}

resource('/icons/catalog.json')
  .then(browser)
  .catch(() => {
    root.textContent = t(
      'The icon catalog could not load. Reload this page to try again.',
      'تعذّر تحميل دليل الأيقونات. أعد تحميل الصفحة للمحاولة مجددًا.',
    )
  })
