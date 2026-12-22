const get = (id) => document.getElementById(id)
const root = get('workbench')
const ar = document.documentElement.lang === 'ar'
const say = (en, arabic) => (ar ? arabic : en)
const choice = get('example-picker')
const frame = get('result')
const status = get('run-status')
const preview = get('stage')
const apply = get('apply-variation')
let request = 0
const panels = [...root.querySelectorAll('[data-panel]')]
const sheets = new Map()
let seed,
  active = 'html',
  editors = {},
  revision = 0,
  pending
function source(type) {
  return editors[type]?.state.doc.toString() ?? seed[type] ?? ''
}
function setStatus(text = '', error = false) {
  status.textContent = text
  status.toggleAttribute('data-error', error)
}
async function read(url) {
  if (!sheets.has(url))
    sheets.set(
      url,
      fetch(url)
        .then((r) => {
          if (!r.ok) throw Error('Missing ' + url)
          return r.text()
        })
        .catch((error) => {
          sheets.delete(url)
          throw error
        }),
    )
  return sheets.get(url)
}
const iconSets = (markup) =>
  ['material', 'blueprint', 'glyphicons'].filter((set) => markup.includes('mono-' + set + '-'))
function snapshot() {
  const html = source('html'),
    css = source('css'),
    js = source('js')
  return {
    html,
    css,
    js,
    density: get('preview-density').value,
    theme: get('preview-theme').value,
    rtl: get('preview-rtl').checked,
    icons: iconSets(html + js),
  }
}
// Diagnostics belong to the sandbox. Do not evaluate messages from the
// preview or transfer its exceptions into the documentation document.
function diagnostics() {
  const label = say('Preview error', 'خطأ في المعاينة')
  return `<script>
 (() => {
   const display = message => {
     const note = document.createElement('pre')
     note.setAttribute('role','alert')
     note.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid currentColor;padding:8px'
     note.textContent = '${label} · ' + String(message).slice(0, 800)
     document.body.prepend(note)
   }
   addEventListener('error', event => display(event.message), {once:true})
   addEventListener('unhandledrejection', event => display(event.reason), {once:true})
 })()
 </script>`
}
function documentSource({ html, css, js, rtl, theme, icons, density }, embedded) {
  const files = [
    'css/mono.min.css',
    'css/utilities.min.css',
    'fonts/roboto/index.css',
    'fonts/roboto-mono/index.css',
    'fonts/noto-sans-arabic/index.css',
    ...icons.map((n) => 'icons/' + n + '/index.css'),
  ]
  const styles = embedded
    ? `<style>${embedded.css}</style>`
    : files.map((f) => `<link rel="stylesheet" href="${f}">`).join('\n')
  const boot = embedded
    ? `<script>${embedded.runtime.replaceAll(/<\/script/gi, '<\\/script')}</script>`
    : '<script src="js/mono.min.js"></script>'
  const policy = embedded
    ? `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; frame-src 'none'; worker-src 'none'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'; object-src 'none'">`
    : ''
  return `<!doctype html>
<html lang="${rtl ? 'ar' : 'en'}" dir="${rtl ? 'rtl' : 'ltr'}" data-mono-theme="${theme}" data-mono-density="${density}">
<head>
<meta charset="utf-8">
${policy}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mono UI</title>
${styles}
<style>body{margin:0;padding:20px}${css.replaceAll(/<\/style/gi, '<\\/style')}</style>
</head>
<body class="mono-app">
${embedded ? diagnostics() : ''}
${html}
${boot}
<script>
addEventListener('DOMContentLoaded',()=>{
${js.replaceAll(/<\/script/gi, '<\\/script')}
})
</script>
</body>
</html>`
}
async function run() {
  if (!seed || root.hasAttribute('aria-busy')) return
  const current = ++revision
  const state = snapshot()
  const css = await Promise.all(
    [
      '/css/mono.min.css',
      '/css/utilities.min.css',
      '/sandbox-fonts.css',
      ...state.icons.map((set) => '/preview-' + set + '.css'),
    ].map(read),
  )
  const runtime = await read('/js/mono.min.js')
  if (current !== revision) return
  frame.srcdoc = documentSource(state, { css: css.join('\n'), runtime })
  frame.style.height = Math.min(720, Math.max(choice ? 370 : 175, seed.height || 240)) + 'px'
  setStatus(say('Preview updated', 'تم تحديث المعاينة'))
}
function switchPanel(type) {
  active = type
  for (const el of panels) el.hidden = el.dataset.panel !== type
  for (const el of root.querySelectorAll('button[data-language]'))
    el.setAttribute('aria-pressed', String(el.dataset.language === type))
  editors[type]?.requestMeasure()
  get('copy-source').disabled = !editors[type] && !seed?.[type]
}
async function startEditing() {
  const current = request
  pending ??= import('/editor.js').catch((error) => {
    pending = null
    throw error
  })
  const { edit } = await pending
  if (current !== request) return false
  for (const panel of panels) {
    const type = panel.dataset.panel
    if (editors[type]) continue
    panel.replaceChildren()
    editors[type] = edit(panel, type, seed[type] || '')
  }
  get('edit').hidden = true
  get('run').hidden = false
  root.classList.add('editing')
  switchPanel(active)
  return true
}
async function load(id) {
  const current = ++request
  revision++
  root.setAttribute('aria-busy', 'true')
  setStatus(say('Loading example…', 'جارٍ تحميل المثال…'))
  let original
  try {
    original = JSON.parse(await read('/demos/' + encodeURIComponent(id) + '.json'))
  } catch (error) {
    if (current !== request) return
    if (seed && choice) choice.value = seed.slug
    throw error
  } finally {
    if (current === request) root.removeAttribute('aria-busy')
  }
  if (current !== request) return
  if (ar && original.arabic) {
    const { html, js, highlightedHtml, highlightedJs } = original.arabic
    original.html = html
    original.js = js
    original.highlight.html = highlightedHtml
    original.highlight.js = highlightedJs
  }
  seed = original
  if (choice && (location.search || id !== choice.options[0].value))
    history.replaceState(null, '', '?example=' + id)
  apply.hidden = !seed.recipe
  apply.textContent = seed.recipe ? say(seed.recipe.en, seed.recipe.ar) : ''
  for (const editor of Object.values(editors)) editor.destroy()
  editors = {}
  get('preview-rtl').checked = !!seed.rtl || ar
  get('preview-theme').value = seed.theme || 'classic'
  get('preview-density').value = 'standard'
  get('preview-width').value = '100%'
  get('preview-stack').checked = false
  preview.style.width = '100%'
  for (const panel of panels) {
    if (!seed[panel.dataset.panel]) {
      const hint = document.createElement('p')
      hint.className = 'code-hint'
      hint.dir = ar ? 'rtl' : 'ltr'
      hint.textContent =
        panel.dataset.panel === 'css'
          ? say(
              'The library supplies the styles. Choose Edit to add CSS.',
              'يُنسَّق المثال بملفات المكتبة. اختر تعديل لإضافة CSS.',
            )
          : say(
              'This example needs no extra JavaScript. Choose Edit to add a listener.',
              'لا يحتاج المثال شيفرة JavaScript إضافية. اختر تعديل لإضافة معالج أحداث.',
            )
      panel.replaceChildren(hint)
      continue
    }
    const pre = document.createElement('pre')
    pre.tabIndex = 0
    const code = document.createElement('code')
    code.innerHTML = seed.highlight[panel.dataset.panel] // Build-time, escaped source only.
    pre.append(code)
    panel.replaceChildren(pre)
  }
  switchPanel('html')
  if (choice || root.classList.contains('editing')) await startEditing()
  if (current === request) await run()
}
const handle = (fn) => async (event) => {
  if (event && (!seed || root.hasAttribute('aria-busy')) && event.target !== choice) return
  try {
    await fn(event)
  } catch (error) {
    setStatus(say('Could not load the example or its assets.', 'تعذّر تحميل المثال أو ملفاته.'), true)
    console.error(error)
  }
}
for (const tab of root.querySelectorAll('button[data-language]'))
  tab.onclick = () => switchPanel(tab.dataset.language)
get('edit').onclick = handle(async () => {
  if (await startEditing()) editors[active].focus()
})
apply.onclick = handle(async () => {
  if (!seed.recipe || !(await startEditing())) return
  const editor = editors.css
  const css = source('css')
  if (!css.includes(seed.recipe.css)) {
    editor.dispatch({ changes: { from: css.length, insert: (css ? '\n\n' : '') + seed.recipe.css } })
  }
  switchPanel('css')
  editor.focus()
  await run()
})
root.addEventListener(
  'keydown',
  handle((event) => {
    if (
      event.key !== 'Enter' ||
      event.isComposing ||
      (!event.ctrlKey && !event.metaKey) ||
      !event.target.closest('.cm-content')
    )
      return
    event.preventDefault()
    return run()
  }),
)
get('run').onclick = handle(run)
get('reset-example').onclick = handle(() => load(seed.slug))
get('preview-theme').onchange =
  get('preview-density').onchange =
  get('preview-rtl').onchange =
    handle(run)
get('preview-width').onchange = (e) => {
  preview.style.width = e.target.value
}
get('copy-source').onclick = handle(async () => {
  if (!source(active)) return setStatus(say('This panel is empty.', 'هذه اللوحة فارغة.'))
  try {
    await navigator.clipboard.writeText(source(active))
    setStatus(say('Copied ' + active.toUpperCase(), 'نُسخ النص'))
  } catch {
    const editor = editors[active]
    if (editor) {
      editor.focus()
      editor.dispatch({ selection: { anchor: 0, head: editor.state.doc.length } })
    } else
      window.getSelection().selectAllChildren(root.querySelector('[data-panel="' + active + '"] code'))
    setStatus(say('Code selected. Use the copy command.', 'حُدّد النص. استخدم أمر النسخ.'))
  }
})
get('save-example').onclick = handle(async () => {
  const { archive } = await import('/archive.js')
  const state = snapshot()
  await archive(
    'mono-' + seed.slug,
    { 'index.html': documentSource(state) },
    [
      'css/mono.min.css',
      'css/utilities.min.css',
      'js/mono.min.js',
      'css/mono.min.css.map',
      'css/utilities.min.css.map',
      'js/mono.min.js.map',
    ],
    ['roboto', 'roboto-mono', 'noto-sans-arabic'],
    state.icons,
  )
  setStatus(say('Project saved', 'تم حفظ المشروع'))
})
if (choice) {
  const id = new URLSearchParams(location.search).get('example')
  if ([...choice.options].some((opt) => opt.value === id)) choice.value = id
  choice.onchange = handle(() => load(choice.value))
}
await handle(() => load(choice?.value || root.dataset.demo))()
