const stages = [
  ['Checkout', ['Cloned reader/web', 'Checked out commit 0c42e1f']],
  ['Install', ['Resolved 44 packages', 'Restored package cache']],
  ['Verify', ['Ran 23 unit tests', 'All 23 passed', 'Warning · visual checks run in a separate job']],
  ['Bundle', ['Compiled theme.css', 'Wrote 4 files to the release directory']],
  ['Archive', ['Saved reader-web.zip', 'Build finished']],
]
const nav = document.querySelector('#stages')
const run = document.querySelector('#run')
const query = document.querySelector('#query')
const log = document.querySelector('#log')
let completed = stages.length
let selected = -1
for (let i = -1; i < stages.length; i++) {
  const button = document.createElement('button')
  button.append(i === -1 ? 'All stages' : stages[i][0], document.createElement('small'))
  button.onclick = () => {
    selected = i
    render()
  }
  nav.append(button)
}
function render() {
  for (const [index, button] of [...nav.children].entries()) {
    const i = index - 1
    button.setAttribute('aria-pressed', String(i === selected))
    button.lastElementChild.textContent =
      i === -1
        ? `${completed}/${stages.length}`
        : i < completed
          ? 'Passed'
          : i === completed
            ? 'Running'
            : 'Queued'
  }
  const term = query.value.trim().toLowerCase()
  log.replaceChildren()
  let number = 0
  stages.slice(0, completed).forEach(([name, lines], i) => {
    for (const line of lines) {
      number++
      const text = '[' + name + '] ' + line
      if ((selected !== -1 && selected !== i) || !text.toLowerCase().includes(term)) continue
      const li = document.createElement('li')
      li.value = number
      li.textContent = text
      if (line.startsWith('Warning')) li.dataset.alert = ''
      log.append(li)
    }
  })
  document.querySelector('#matches').textContent = log.children.length
    ? `Visible lines · ${log.children.length}`
    : 'No matching output yet.'
}
query.oninput = render
run.onclick = () => {
  run.disabled = true
  completed = 0
  selected = -1
  query.value = ''
  document.querySelector('#status').textContent = 'Replaying'
  render()
  const replay = setInterval(() => {
    completed++
    render()
    if (completed === stages.length) {
      clearInterval(replay)
      run.disabled = false
      document.querySelector('#status').textContent = 'Passed'
    }
  }, 550)
}
render()
