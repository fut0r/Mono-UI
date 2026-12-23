const form = document.querySelector('form')
const alias = document.querySelector('#alias')
const pin = document.querySelector('#pin')
const login = document.querySelector('#login')
const register = document.querySelector('#register')
const error = document.querySelector('#error')
const entry = document.querySelector('#entry')
const room = document.querySelector('#room')
const readers = new Set(['maple'])
let creating = false

function changeMode(create) {
  creating = create
  login.setAttribute('aria-pressed', String(!create))
  register.setAttribute('aria-pressed', String(create))
  document.querySelector('#heading').textContent = create ? 'Create a demo reader' : 'Welcome back'
  document.querySelector('#submit').textContent = create ? 'Register and open' : 'Sign in'
  error.textContent = ''
  pin.value = ''
  alias.focus()
}
login.onclick = () => changeMode(false)
register.onclick = () => changeMode(true)
form.onsubmit = (event) => {
  event.preventDefault()
  const name = alias.value.toLowerCase()
  if (pin.value !== '2486') {
    error.textContent = 'Use the public code 2486.'
    pin.focus()
  } else if (readers.has(name) === creating) {
    error.textContent = creating
      ? 'Alias in use. Choose another or sign in.'
      : 'Register this alias or try maple.'
    alias.focus()
  } else {
    readers.add(name)
    entry.hidden = true
    room.hidden = false
    room.querySelector('h2').textContent = `Hello, ${name}`
    room.querySelector('h2').focus()
    form.reset()
  }
}
document.querySelector('#leave').onclick = () => {
  room.hidden = true
  entry.hidden = false
  changeMode(false)
}
