const get = (id) => document.getElementById(id)
const workspace = document.querySelector('.workspace')
const wide = matchMedia('(min-width:841px)')
const windows = [...workspace.querySelectorAll('section')]
function move(panel, x, y) {
  const clamp = (n, limit) => Math.max(0, Math.min(n, limit))
  panel.style.left = clamp(x, workspace.clientWidth - panel.offsetWidth) + 'px'
  panel.style.top = clamp(y, workspace.clientHeight - panel.offsetHeight) + 'px'
}
for (const panel of windows) {
  const task = document.querySelector(`[aria-controls="${panel.id}"]`)
  const handle = panel.querySelector('.handle')
  function activate() {
    for (const item of windows) item.style.zIndex = item === panel ? '2' : '1'
  }
  panel.onfocusin = panel.onpointerdown = activate
  task.onclick = () => {
    panel.hidden = !panel.hidden
    task.setAttribute('aria-pressed', String(!panel.hidden))
    activate()
  }
  panel.querySelector('.hide').onclick = () => {
    task.click()
    task.focus()
  }
  let start
  handle.onpointerdown = (event) => {
    start = { x: event.clientX - panel.offsetLeft, y: event.clientY - panel.offsetTop }
    handle.setPointerCapture(event.pointerId)
  }
  handle.onpointermove = (event) => {
    if (start && handle.hasPointerCapture(event.pointerId))
      move(panel, event.clientX - start.x, event.clientY - start.y)
  }
  handle.onlostpointercapture = () => {
    start = null
  }
  handle.onkeydown = (event) => {
    const delta = { ArrowLeft: [-16, 0], ArrowUp: [0, -16], ArrowRight: [16, 0], ArrowDown: [0, 16] }[
      event.key
    ]
    if (!delta) return
    event.preventDefault()
    move(panel, panel.offsetLeft + delta[0], panel.offsetTop + delta[1])
  }
}
function arrange() {
  for (const panel of windows) {
    panel.style.left = panel.style.top = ''
    panel.querySelector('.handle').disabled = !wide.matches
  }
}
get('arrange').onclick = () => {
  for (const task of document.querySelectorAll('[aria-pressed=false]')) task.click()
  arrange()
}
window.onresize = arrange
arrange()

const note = document.querySelector('textarea')
note.oninput = () => {
  const words = note.value.trim().match(/\S+/g)?.length || 0
  get('count').textContent = words + (words === 1 ? ' word' : ' words')
}
note.oninput()
get('save').onclick = () => {
  const link = document.createElement('a')
  link.download = 'workroom.txt'
  link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(note.value)
  link.click()
}
const toggle = get('toggle')
let remaining, end, interval
function display() {
  const seconds = Math.ceil(remaining / 1000)
  get('clock').textContent = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
function stop(status) {
  clearInterval(interval)
  interval = null
  toggle.textContent = remaining ? 'Start' : 'Restart'
  get('status').textContent = status
  display()
}
function reset() {
  remaining = Number(get('duration').value) * 1000
  stop('Ready')
}
get('reset').onclick = get('duration').onchange = reset
toggle.onclick = () => {
  if (interval) {
    remaining = Math.max(0, end - Date.now())
    stop(remaining ? 'Paused' : 'Time is up')
    return
  }
  if (!remaining) reset()
  end = Date.now() + remaining
  toggle.textContent = 'Pause'
  get('status').textContent = 'Running'
  interval = setInterval(() => {
    remaining = Math.max(0, end - Date.now())
    if (!remaining) stop('Time is up')
    else display()
  }, 200)
}
reset()
