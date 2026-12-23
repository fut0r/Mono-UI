const input = document.querySelector('#command')
const log = document.querySelector('#transcript')
const letter = document.querySelector('#letter')
const replies = new Map([
  [
    'help',
    'about · archive · credits · clear\nFile a proof with “file WORD LETTER”. Use one space between the two parts.',
  ],
  [
    'about',
    'The Mono Archive is a work of fiction set at the ArabDev Press. This terminal only reads the printed commands.',
  ],
  [
    'archive',
    'Count from one. Take the indicated character from each line above, in order. The last letter came from Proof 13.',
  ],
  [
    'credits',
    'Mono UI · ArabDev · Project founder Zyad Mohamed (fut0r).\nSpecial Elite by Astigmatic.',
  ],
])
function run(text) {
  const key = text.trim().toLowerCase().replace(/\s+/g, ' ')
  input.value = ''
  input.focus()
  if (!key) return
  if (key === 'clear') {
    log.replaceChildren()
    return
  }
  const line = document.createElement('p')
  const accepted = key === 'file pin o'
  line.textContent =
    '> ' +
    key +
    '\n' +
    (accepted
      ? 'Filed. The night edition is ready.'
      : (replies.get(key) ??
        (key.startsWith('file ')
          ? 'The impression is incomplete. Try archive.'
          : 'Unknown command. Try help.')))
  log.append(line)
  if (log.childElementCount > 30) log.firstElementChild.remove()
  log.scrollTop = log.scrollHeight
  if (accepted) {
    letter.hidden = false
    letter.focus()
  }
}
input.form.addEventListener('submit', (event) => {
  event.preventDefault()
  run(input.value)
})
for (const button of document.querySelectorAll('#commands button'))
  button.onclick = () => run(button.textContent)
document.querySelector('#export').onclick = () => {
  const sheet = Array.from(document.styleSheets).find((item) => item.href?.endsWith('/reader.css'))
  const rule = Array.from(sheet.cssRules).find(
    (item) => item.selectorText === '[data-mono-theme="archive"]',
  )
  const link = document.createElement('a')
  link.download = 'mono-night-edition.css'
  link.href = URL.createObjectURL(new Blob([rule.cssText + '\n'], { type: 'text/css' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
