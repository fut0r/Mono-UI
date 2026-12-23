const mark = document.querySelector('[data-proof="folio"]')
mark.addEventListener('click', async () => {
  mark.focus({ preventScroll: true })
  const { inspect } = await import('/proof.js')
  if (document.activeElement !== mark || document.querySelector('dialog[open]')) return
  inspect('folio')
  const note = document.querySelector('.proof-dialog')
  note.querySelector('[data-close]').addEventListener('click', () => note.close())
})
