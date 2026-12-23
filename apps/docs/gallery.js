const get = id => document.getElementById(id)
const arabic = document.documentElement.lang.startsWith('ar')
const collection = document.querySelector('.collection')
const cards = [...collection.querySelectorAll('[data-font]')]
const defaults = cards.map(card => card.querySelector('.specimen').textContent)
const names = [...get('weight').options].map(option => option.text)
const chooser = get('order')
const script = get('script')
function filterCards() {
  let count = 0
  for (const card of cards) {
    card.hidden = !!script.value && !card.dataset.scripts.split(' ').includes(script.value)
    if (!card.hidden) count++
  }
  get('family-count').textContent = arabic
    ? (count === 1 ? 'عائلة واحدة' : count === 2 ? 'عائلتان' : count + (count >= 3 && count <= 10 ? ' عائلات' : ' عائلة'))
    : count + (count === 1 ? ' family' : ' families')
}
script.onchange = filterCards
const size = get('size')
const weight = get('weight')
const input = get('preview')
const fonts = new Map()

function load(slug) {
  const path = `/fonts/${slug}/index.css`
  if (document.querySelector(`link[href="${path}"]`)) return
  const sheet = document.createElement('link')
  sheet.rel = 'stylesheet'
  sheet.href = path
  document.head.append(sheet)
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) if (isIntersecting) {
      load(target.dataset.font)
      observer.unobserve(target)
    }
  }, { rootMargin:'60px' })
  cards.forEach(card => observer.observe(card))
} else cards.forEach(card => load(card.dataset.font))

function renderSize() {
  collection.style.setProperty('--size', size.value + 'px')
  get('size-label').value = size.value + 'px'
  size.setAttribute('aria-valuetext', size.value + (arabic ? ' بكسل' : ' pixels'))
  size.style.setProperty('--progress', (size.value-size.min)/(size.max-size.min)*100 + '%')
}
function renderSamples() {
  cards.forEach((card,i) => {
    const sample = card.querySelector('.specimen')
    sample.textContent = input.value.trim() ? input.value : defaults[i]
    sample.dir = 'auto'
    sample.lang = /[\u0600-\u06ff]/.test(sample.textContent) ? 'ar' : 'en'
  })
}
function renderWeights() {
  const target = Number(weight.value)
  for (const card of cards) {
    const choices = fonts.get(card.dataset.font)?.weights
    if (!choices) continue
    const actual = choices.reduce((a,b) => Math.abs(a-target) <= Math.abs(b-target) ? a : b)
    card.querySelector('.specimen').style.fontWeight = actual
    card.querySelector('[data-weight]').textContent = names[actual/100-1]
  }
}
function sortCards() {
  const sorted = cards.slice()
  if (chooser.value === 'name') sorted.sort((a,b) => a.dataset.font.localeCompare(b.dataset.font))
  if (chooser.value === 'weights') sorted.sort((a,b) =>
    (fonts.get(b.dataset.font)?.weights.length ?? 0) - (fonts.get(a.dataset.font)?.weights.length ?? 0))
  collection.append(...sorted)
}
function setView(list) {
  collection.classList.toggle('list',list)
  get('grid').setAttribute('aria-pressed',String(!list))
  get('list').setAttribute('aria-pressed',String(list))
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
}
renderSize()
function openFamily(slug) {
  const dialog = get('font-' + slug)
  if (!(dialog instanceof HTMLDialogElement)) return
  load(slug)
  dialog.showModal()
  dialog.querySelector('.dialog-main').scrollTop = 0
}
for (const button of document.querySelectorAll('[data-open]')) button.onclick = () => {
  button.focus({preventScroll:true})
  openFamily(button.dataset.open)
}
const initial = new URLSearchParams(location.search).get('family')
if (cards.some(card => card.dataset.font === initial)) openFamily(initial)
const catalog = await fetch('/fonts/catalog.json').then(response => response.json())
catalog.forEach(font => fonts.set(font.slug,font))
renderWeights()
if (chooser.value === 'weights') sortCards()
