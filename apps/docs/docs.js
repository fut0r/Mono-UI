const ar = document.documentElement.lang === 'ar'
const get = (id) => document.getElementById(id)
const theme = get('theme')
function updateTheme() {
  const dark = document.documentElement.dataset.theme === 'dark'
  theme.setAttribute('aria-pressed', String(dark))
  theme.title = ar
    ? dark
      ? 'المظهر الفاتح'
      : 'المظهر الداكن'
    : dark
      ? 'Switch to light theme'
      : 'Switch to dark theme'
}
theme.onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('mono:theme', next)
  } catch {}
  updateTheme()
}
updateTheme()
const drawer = get('mobile-nav')
const nav = get('navigation')
get('menu').onclick = () => {
  get('menu').focus({ preventScroll: true })
  drawer.append(nav)
  drawer.showModal()
  get('menu').setAttribute('aria-expanded', 'true')
  nav.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
}
drawer.onclose = () => {
  get('rail').append(nav)
  get('menu').setAttribute('aria-expanded', 'false')
}
matchMedia('(min-width: 961px)').onchange = (event) => {
  if (event.matches) drawer.close()
}
let timeout
function notify(message) {
  clearTimeout(timeout)
  get('status').textContent = message
  timeout = setTimeout(() => (get('status').textContent = ''), 2500)
}
document.addEventListener('click', async (event) => {
  const el = event.target
  if (el.matches('dialog')) {
    const rect = el.getBoundingClientRect()
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      el.close()
  }
  if (el.closest('[data-close]')) el.closest('dialog').close()
  const copy = el.closest('[data-copy]')
  if (copy) {
    const code = copy.closest('.snippet').querySelector('code')
    try {
      await navigator.clipboard.writeText(code.textContent)
      copy.setAttribute('aria-label', ar ? 'نُسخ' : 'Copied')
      copy.classList.add('copied')
      setTimeout(() => {
        copy.setAttribute('aria-label', ar ? 'نسخ الشيفرة' : 'Copy code')
        copy.classList.remove('copied')
      }, 1800)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(code)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      notify(
        ar
          ? 'حُدّدت الشيفرة. استخدم أمر النسخ على جهازك.'
          : 'Code selected. Use your device’s copy command.',
      )
    }
  }
  const mark = el.closest('[data-proof]')
  if (mark) {
    mark.focus({ preventScroll: true })
    const proof = await import('./proof.js')
    if (document.activeElement === mark && !document.querySelector('dialog[open]'))
      proof.inspect(mark.dataset.proof)
  }
})

const search = get('search-dialog')
const input = get('query')
let entries
function searchKey(value) {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[-_/]+/g, ' ')
    .trim()
    .toLowerCase()
}
function results() {
  const node = get('results')
  node.replaceChildren()
  const query = searchKey(input.value)
  const words = query.split(/\s+/)
  const scores = []
  for (const [label, href] of entries) {
    const title = searchKey(label)
    const location = searchKey(href)
    if (!words.every((word) => title.includes(word) || location.includes(word))) continue
    const score = !query
      ? 0
      : title === query
        ? 4
        : title.startsWith(query)
          ? 3
          : title.includes(query)
            ? 2
            : 1
    scores.push({ label, href, score })
  }
  for (const { label, href } of scores.sort((a, b) => b.score - a.score)) {
    const link = document.createElement('a')
    link.href = href
    const destination = document.createElement('bdi')
    destination.textContent = href.split('?')[0]
    destination.dir = 'ltr'
    link.append(label, destination)
    node.append(link)
  }
  const total = scores.length
  get('search-count').textContent = ar
    ? 'عدد النتائج ' + total
    : total === 1
      ? '1 result'
      : total + ' results'
  if (!total)
    node.textContent = ar
      ? 'جرّب اسم مكوّن آخر أو اسم عائلة خطوط.'
      : 'Try a component name, a font family or a shorter search.'
  node.scrollTop = 0
}
async function openSearch() {
  search.showModal()
  input.value = ''
  input.focus()
  try {
    entries ??= await fetch(ar ? '/search-ar.json' : '/search.json').then((r) => r.json())
    results()
  } catch {
    get('results').textContent = ar
      ? 'تعذّر البحث. استخدم روابط التصفح.'
      : 'Search is unavailable. Use the navigation links.'
  }
}
get('search-button').onclick = (event) => {
  event.currentTarget.focus({ preventScroll: true })
  openSearch()
}
input.oninput = () => {
  if (entries) results()
}
search.onkeydown = (e) => {
  if (e.isComposing) return
  const links = [...get('results').children]
  if (e.key === 'Enter' && e.target === input) links[0]?.click()
  if (['ArrowDown', 'ArrowUp'].includes(e.key) && links.length) {
    const idx = links.indexOf(e.target)
    e.preventDefault()
    if (idx < 0 && e.key === 'ArrowUp') links.at(-1).focus()
    else if (e.key === 'ArrowUp' && idx === 0) input.focus()
    else links[(idx + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus()
  }
}
document.addEventListener('keydown', (e) => {
  if (
    e.key !== '/' ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.repeat ||
    e.defaultPrevented ||
    e.target.isContentEditable ||
    e.target.closest('input,textarea,select,[role=textbox]') ||
    document.querySelector('dialog[open]')
  )
    return
  e.preventDefault()
  openSearch()
})
const filter = get('filter')
if (filter)
  filter.oninput = () => {
    const terms = document.querySelectorAll('.tokens>div')
    for (const term of terms)
      term.hidden = !term.textContent.toLowerCase().includes(filter.value.trim().toLowerCase())
    get('no-tokens').hidden = !!document.querySelector('.tokens>div:not([hidden])')
  }
const roles = [...document.querySelectorAll('[data-scale]')]
if (roles.length) {
  function measure() {
    for (const role of roles) {
      const style = getComputedStyle(role)
      const size = Number(parseFloat(style.fontSize).toFixed(1))
      const height = Number(parseFloat(style.lineHeight).toFixed(1))
      role.previousElementSibling.querySelector('.metrics').textContent =
        `${size}px / ${height}px · ${ar ? 'الوزن' : 'Weight'} ${style.fontWeight}`
    }
  }
  new ResizeObserver(measure).observe(document.documentElement)
  measure()
}

const catalogFilter = get('component-filter')
if (catalogFilter)
  catalogFilter.oninput = () => {
    const term = catalogFilter.value.trim().toLowerCase()
    for (const el of document.querySelectorAll('[data-component]'))
      el.hidden = !(el.dataset.component + ' ' + el.textContent).toLowerCase().includes(term)
    for (const section of document.querySelectorAll('.catalog-list section'))
      section.hidden = !section.querySelector('a:not([hidden])')
    get('component-empty').hidden = !!document.querySelector('.catalog-list section:not([hidden])')
  }
const thumbs = new ResizeObserver((entries) => {
  for (const entry of entries) entry.target.style.setProperty('--scale', entry.contentRect.width / 1280)
})
// Native lazy frames can still fetch whole sample applications several screens below the fold.
const previews =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue
            previews.unobserve(target)
            target.src = target.dataset.preview
          }
        },
        { rootMargin: '160px 0px' },
      )
    : null
for (const el of document.querySelectorAll('.site-thumb')) {
  thumbs.observe(el)
  const frame = el.querySelector('iframe[data-preview]')
  if (!frame) continue
  if (previews) previews.observe(frame)
  else frame.src = frame.dataset.preview
}
