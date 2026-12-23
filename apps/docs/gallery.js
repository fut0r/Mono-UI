const get = (id) => document.getElementById(id)
const arabic = document.documentElement.lang.startsWith('ar')
const collection = document.querySelector('.collection')
const cards = [...collection.querySelectorAll('[data-font]')]
const defaults = cards.map((card) => card.querySelector('.specimen').textContent)
const names = [...get('weight').options].map((option) => option.text)
const chooser = get('order')
const script = get('script')
function filterCards() {
  let count = 0
  for (const card of cards) {
    card.hidden = !!script.value && !card.dataset.scripts.split(' ').includes(script.value)
    if (!card.hidden) count++
  }
  get('family-count').textContent = arabic
    ? count === 1
      ? 'عائلة واحدة'
      : count === 2
        ? 'عائلتان'
        : count + (count >= 3 && count <= 10 ? ' عائلات' : ' عائلة')
    : count + (count === 1 ? ' family' : ' families')
}
script.onchange = filterCards
const size = get('size')
const weight = get('weight')
const input = get('preview')
const fonts = new Map(
  cards.map(({ dataset }) => [
    dataset.font,
    {
      weights: dataset.weights.split(' ').map(Number),
      subsets: dataset.scripts.split(' '),
    },
  ]),
)
// Use the same sentence across a script so letter shapes can be compared directly.
const specimens = {
  arabic: ['ar', 'من القاهرة إلى الإسكندرية في الصباح.', /\p{Script=Arabic}/u],
  cyrillic: ['ru', 'Поезд прибывает утром.', /\p{Script=Cyrillic}/u],
  devanagari: ['hi', 'सुबह की पहली रेल।', /\p{Script=Devanagari}/u],
  greek: ['el', 'Το τρένο φτάνει το πρωί.', /\p{Script=Greek}/u],
  hebrew: ['he', 'הרכבת מגיעה בבוקר.', /\p{Script=Hebrew}/u],
  vietnamese: ['vi', 'Chuyến tàu sáng đến Hà Nội.', /[ăơưạ-ỹ]/iu],
  latin: ['en', 'The first train arrives at dawn.', /\p{Script=Latin}/u],
}
const language = (text) =>
  Object.values(specimens).find(([, , pattern]) => pattern.test(text))?.[0] ?? 'und'
const fallbackNotice = arabic
  ? 'بعض الحروف غير متوفرة في الخطّ المحدّد ويعرضها المتصفح بخط بديل.'
  : 'The selected family lacks some scripts in this sample. Your browser uses a fallback for them.'
function needsFallback(slug, text) {
  const subsets = fonts.get(slug).subsets
  return Object.entries(specimens).some(
    ([key, [, , pattern]]) => !subsets.includes(key) && pattern.test(text),
  )
}
function showFallback(parent, show) {
  const note = parent.querySelector('[data-fallback]')
  note.hidden = !show
  note.textContent = show ? fallbackNotice : ''
}

function load(slug) {
  const path = `/fonts/${slug}/index.css`
  if (document.querySelector(`link[href="${path}"]`)) return
  const sheet = document.createElement('link')
  sheet.rel = 'stylesheet'
  sheet.href = path
  sheet.onerror = () => {
    sheet.remove()
    const fallback = collection.querySelector(`[data-font="${slug}"] .sample-fallback`)
    fallback.hidden = false
    fallback.textContent = arabic ? 'تعذّر تحميل الخط' : 'Font unavailable'
  }
  document.head.append(sheet)
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries)
        if (isIntersecting) {
          load(target.dataset.font)
          observer.unobserve(target)
        }
    },
    { rootMargin: '60px' },
  )
  cards.forEach((card) => observer.observe(card))
} else cards.forEach((card) => load(card.dataset.font))

function renderSize() {
  collection.style.setProperty('--size', size.value + 'px')
  get('size-label').value = size.value + 'px'
  size.setAttribute('aria-valuetext', size.value + (arabic ? ' بكسل' : ' pixels'))
  size.style.setProperty('--progress', ((size.value - size.min) / (size.max - size.min)) * 100 + '%')
}
function renderSamples() {
  cards.forEach((card, i) => {
    const sample = card.querySelector('.specimen')
    sample.textContent = input.value.trim()
      ? input.value
      : (specimens[script.value]?.[1] ?? defaults[i])
    sample.dir = 'auto'
    sample.lang = language(sample.textContent)
    const unsupported = needsFallback(card.dataset.font, sample.textContent)
    const fallback = card.querySelector('.sample-fallback')
    fallback.hidden = !unsupported
    fallback.textContent = unsupported ? (arabic ? 'تظهر بعض الحروف بخط بديل' : 'Uses a fallback') : ''
  })
}
script.addEventListener('change', renderSamples)
function renderWeights() {
  const target = Number(weight.value)
  for (const card of cards) {
    const choices = fonts.get(card.dataset.font)?.weights
    if (!choices) continue
    const actual = choices.reduce((a, b) => (Math.abs(a - target) <= Math.abs(b - target) ? a : b))
    card.querySelector('.specimen').style.fontWeight = actual
    card.querySelector('[data-weight]').textContent = names[actual / 100 - 1]
  }
}
function sortCards() {
  const sorted = cards.slice()
  if (chooser.value === 'name') sorted.sort((a, b) => a.dataset.font.localeCompare(b.dataset.font))
  if (chooser.value === 'weights')
    sorted.sort(
      (a, b) =>
        (fonts.get(b.dataset.font)?.weights.length ?? 0) -
        (fonts.get(a.dataset.font)?.weights.length ?? 0),
    )
  collection.append(...sorted)
}
function setView(list) {
  collection.classList.toggle('list', list)
  get('grid').setAttribute('aria-pressed', String(!list))
  get('list').setAttribute('aria-pressed', String(list))
}
size.oninput = renderSize
input.oninput = renderSamples
weight.onchange = renderWeights
chooser.onchange = sortCards
get('grid').onclick = () => setView(false)
get('list').onclick = () => setView(true)
get('reset').onclick = () => {
  input.value = ''
  size.value = '30'
  weight.value = '400'
  chooser.value = 'featured'
  script.value = ''
  filterCards()
  renderSamples()
  renderSize()
  renderWeights()
  sortCards()
  setView(false)
  resetPair()
}
renderSize()
function openFamily(slug) {
  const dialog = get('font-' + slug)
  if (!(dialog instanceof HTMLDialogElement)) return
  load(slug)
  const sample = collection.querySelector(`[data-font="${slug}"] .specimen`)
  showFallback(dialog, needsFallback(slug, sample.textContent))
  for (const row of dialog.querySelectorAll('.weight-list>div>div')) {
    row.textContent = sample.textContent
    row.dir = 'auto'
    row.lang = sample.lang || language(sample.textContent)
  }
  dialog.showModal()
  dialog.querySelector('.dialog-main').scrollTop = 0
}
for (const button of document.querySelectorAll('[data-open]'))
  button.onclick = () => {
    button.focus({ preventScroll: true })
    openFamily(button.dataset.open)
  }
const initial = new URLSearchParams(location.search).get('family')
if (cards.some((card) => card.dataset.font === initial)) openFamily(initial)
renderWeights()
if (chooser.value === 'weights') sortCards()

// Pair only local catalog entries. Serialize text nodes to keep edited text
// literal, including angle brackets in the snippet copied into a new page.
const pair = get('pair-editor')
const heading = get('pair-heading')
const body = get('pair-body')
const title = get('pair-title')
const copy = get('pair-copy')
const original = [title.textContent, copy.textContent]
function resetPair() {
  heading.value = arabic ? 'alexandria' : 'roboto-slab'
  body.value = arabic ? 'tajawal' : 'roboto'
  title.textContent = original[0]
  copy.textContent = original[1]
  updatePair()
}
function updatePair() {
  if (!pair.open) return
  const selected = new Set([heading.value, body.value])
  for (const slug of selected) load(slug)
  const css = [
    'css/mono.css',
    'css/utilities.css',
    ...Array.from(selected, (slug) => 'fonts/' + slug + '/index.css'),
  ]
  const lines = css.map((href) => `<link rel="stylesheet" href="${href}">`)
  showFallback(
    pair,
    needsFallback(heading.value, title.textContent) || needsFallback(body.value, copy.textContent),
  )
  for (const [preview, slug, role, tag] of [
    [title, heading.value, 'display-1', 'h2'],
    [copy, body.value, 'body', 'p'],
  ]) {
    preview.className = 'mono-' + role + ' mono-font-' + slug
    preview.lang = language(preview.textContent)
    const element = document.createElement(tag)
    element.className = preview.className
    element.lang = preview.lang
    element.dir = 'auto'
    element.textContent = preview.textContent
    if (/\s{2}|\n/.test(preview.textContent)) element.style.whiteSpace = 'pre-wrap'
    lines.push(element.outerHTML)
  }
  pair.querySelector('code').textContent = lines.join('\n')
}
pair.addEventListener('toggle', updatePair)
pair.addEventListener('input', updatePair)
resetPair()
