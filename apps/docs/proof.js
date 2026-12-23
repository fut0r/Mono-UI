// Only fetched after an explicit interaction with the printer's marks.
export function inspect(mark) {
  if (!document.querySelector('link[href="/fonts/special-elite/index.css"]')) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = '/fonts/special-elite/index.css'
    document.head.append(link)
  }
  const dialog = document.createElement('dialog')
  dialog.className = 'proof-dialog'
  dialog.setAttribute('aria-labelledby', 'proof-title')
  dialog.lang = 'en'
  dialog.dir = 'ltr'
  if (mark === 'folio') {
    dialog.innerHTML =
      '<button type="button" data-close class="icon-btn" aria-label="Close note" autofocus>×</button><h2 id="proof-title">Errata / 404</h2><p>The page was never printed. Its registration mark survived. There is a matching one beside the large Aa in the type library.</p><a class="action" href="/typography/">Inspect the type library</a>'
    show(dialog)
    return
  }
  const first = mark === 'type'
  dialog.innerHTML = `<button type="button" data-close class="icon-btn" aria-label="Close note" autofocus>×</button>
    <h2 id="proof-title">${first ? 'Proof 13 / Missing sort' : 'ArabDev Press / Night shift'}</h2>
    ${
      first
        ? `<p>Twelve families made the catalog. One little letter rolled under the press.</p>
      <p>The typesetter left three words in the margin. Read their initials.</p>
      <p>Measure &nbsp; Offset &nbsp; Needle</p>
      <p>Take the three letters to the printer’s mark at the foot of the license ledger.</p>
      <a class="action" href="/licenses/#press">Open the ledger</a>`
        : `<p>The drawer is stuck. Enter the typesetter’s three letters to open it.</p>
      <form><label>Drawer code<input required maxlength="3" autocomplete="off" spellcheck="false"></label>
        <button class="action" type="submit">Open</button></form>
      <div role="status"></div>
      <a class="action" href="/typography/">Look by the letters in the library</a>`
    }`
  show(dialog)
  if (!first)
    dialog.querySelector('form').onsubmit = (e) => {
      e.preventDefault()
      const status = dialog.querySelector('[role="status"]')
      if (dialog.querySelector('input').value.trim().toUpperCase() !== 'MON') {
        status.textContent = 'Still stuck. Try the initials from Proof 13.'
        return
      }
      const message =
        'Proof 13 · Mono UI\n\nYou found the missing O.\n\nM O N O\n\nA little space inside a letter makes a whole word readable.\n— The night shift, ArabDev Press'
      status.textContent = message
      const download = document.createElement('a')
      download.className = 'action'
      download.download = 'mono-proof-13.txt'
      download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(message)
      download.textContent = 'Keep this proof'
      status.append(document.createElement('br'), download)
      e.target.hidden = true
      const next = document.createElement('a')
      next.className = 'action'
      next.href = '/press/001/'
      next.textContent = 'Read the loose leaf'
      status.append(next)
      download.focus()
    }
}

function show(dialog) {
  document.body.append(dialog)
  dialog.addEventListener('close', () => dialog.remove(), { once: true })
  dialog.showModal()
}
