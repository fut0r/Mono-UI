const desk = document.querySelector('#home-example')
const rows = desk.querySelector('tbody')
const initial = rows.cloneNode(true)
const ar = document.documentElement.lang === 'ar'
const groups = desk.querySelectorAll('[data-view]')
const progress = desk.querySelector('progress')
const table = desk.querySelector('table')
let view = 'all'

function refresh() {
  const counts = { all: rows.rows.length, open: 0, done: 0 }
  for (const row of rows.rows) {
    const done = row.querySelector('input').checked
    const state = done ? 'done' : 'open'
    counts[state]++
    row.hidden = view !== 'all' && view !== state
    row.dataset.state = state
    row.querySelector('.desk-state').textContent = done
      ? ar
        ? 'مكتملة'
        : 'Done'
      : ar
        ? 'مفتوحة'
        : 'Open'
  }
  for (const group of groups) {
    group.setAttribute('aria-pressed', String(group.dataset.view === view))
    group.querySelector('bdi').textContent = counts[group.dataset.view]
  }
  desk.querySelector('#desk-empty').hidden = counts[view] > 0
  desk.querySelector('output').textContent = counts.done + ' / ' + counts.all
  progress.max = Math.max(1, counts.all)
  progress.value = counts.done
  const header = table.querySelector('[aria-sort]')
  if (header)
    new MonoUI.DataTable(table).sort(header.cellIndex, header.getAttribute('aria-sort') === 'ascending')
}

function add(label) {
  const row = initial.rows[0].cloneNode(true)
  row.querySelector('input').checked = false
  row.querySelector('span').textContent = label
  row.querySelector('bdi').textContent = ar ? 'أنا' : 'Me'
  row.querySelector('button').setAttribute('aria-label', (ar ? 'خيارات ' : 'Actions for ') + label)
  rows.append(row)
  MonoUI.init(row)
  if (view === 'done') view = 'all'
  refresh()
  desk.querySelector('.desk-sheet').scrollTop = row.offsetTop - row.offsetHeight
}
function update(row) {
  const active = document.activeElement
  refresh()
  if (row.hidden) desk.querySelector('[aria-pressed=true][data-view]').focus()
  else if (row.contains(active)) active.focus({ preventScroll: true })
}
for (const group of groups)
  group.onclick = () => {
    view = group.dataset.view
    refresh()
  }
rows.onchange = (e) => update(e.target.closest('tr'))
rows.oncontextmenu = (e) => {
  if (e.target.closest('button, input') || e.shiftKey) return
  const row = e.target.closest('tr')
  if (!row) return
  e.preventDefault()
  const trigger = row.querySelector('button')
  trigger.focus({ preventScroll: true })
  trigger.dispatchEvent(
    new MouseEvent('contextmenu', { clientX: e.clientX, clientY: e.clientY, cancelable: true }),
  )
}
rows.addEventListener('mono:select', (event) => {
  const row = event.target.closest('tr')
  const check = row.querySelector('input')
  switch (event.detail.item.dataset.action) {
    case 'toggle':
      check.checked = !check.checked
      update(row)
      break
    case 'duplicate':
      add(row.querySelector('span').textContent)
      break
    case 'remove':
      MonoUI.dispose(row)
      row.remove()
      refresh()
      desk.querySelector('[aria-pressed=true][data-view]').focus()
  }
})
desk.querySelector('#home-theme').onchange = (e) => (desk.dataset.monoTheme = e.target.value)
desk.querySelector('#home-density').onchange = (e) => (desk.dataset.monoDensity = e.target.value)
desk.querySelector('#restore-tasks').onclick = () => {
  MonoUI.dispose(rows)
  rows.replaceChildren(...initial.cloneNode(true).childNodes)
  MonoUI.init(rows)
  table.querySelector('[aria-sort]')?.removeAttribute('aria-sort')
  view = 'all'
  refresh()
  desk.querySelector('.desk-sheet').scrollTop = 0
}
desk.querySelector('form').onsubmit = (event) => {
  const field = event.target.elements.task
  add(field.value.trim())
  field.value = ''
}
refresh()

const mark = document.querySelector('#turn-mark')
const ribbon = mark.querySelector('.folded-mark')
const hands = document.querySelector('#hands')
const illustration = hands.querySelector('svg')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function animateHands(play) {
  if (play) illustration.unpauseAnimations()
  else illustration.pauseAnimations()
  hands.setAttribute('aria-pressed', String(play))
  hands.title = play
    ? ar
      ? 'إيقاف الحركة'
      : 'Pause animation'
    : ar
      ? 'تشغيل الحركة'
      : 'Play animation'
}
function applyMotion() {
  mark.classList.remove('lit')
  for (const animation of ribbon.getAnimations()) animation.cancel()
  animateHands(!reduced.matches)
  illustration.setCurrentTime(2)
}
applyMotion()
reduced.addEventListener('change', applyMotion)
hands.addEventListener('click', () => animateHands(illustration.animationsPaused()))
mark.addEventListener('click', () => {
  if (reduced.matches) {
    mark.classList.toggle('lit')
    return
  }
  if (ribbon.getAnimations().length) return
  ribbon.animate(
    [
      { transform: 'rotateX(0) rotateY(0)' },
      { transform: 'rotateX(-18deg) rotateY(-24deg)', offset: 0.16 },
      { transform: 'rotateX(14deg) rotateY(195deg)', offset: 0.56 },
      { transform: 'rotateX(-6deg) rotateY(370deg)', offset: 0.86 },
      { transform: 'rotateX(0) rotateY(360deg)' },
    ],
    { duration: 860, easing: 'ease-in-out' },
  )
})
