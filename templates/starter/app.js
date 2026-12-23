const tasks = document.querySelector('#tasks')
const progress = document.querySelector('#progress')
const task = document.querySelector('#task')

function update() {
  progress.max = tasks.childElementCount
  progress.value = tasks.querySelectorAll(':checked').length
  document.querySelector('#count').textContent = `${progress.value} of ${progress.max} tasks complete`
}

document.querySelector('#theme').onchange = (event) => {
  document.documentElement.dataset.monoTheme = event.target.value
}
document.querySelector('form').onsubmit = (event) => {
  event.preventDefault()
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  const text = document.createElement('span')
  text.textContent = task.value.trim()
  label.append(input, text)
  tasks.append(label)
  task.value = ''
  task.focus()
  update()
}
tasks.onchange = update
update()
