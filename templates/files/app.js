const find = (selector) => document.querySelector(selector)
const files = [
  {
    folder: 'Projects',
    name: 'Welcome',
    text: 'Open a file, make an edit and save your changes. Download a copy to keep it after you leave this page.',
  },
  {
    folder: 'Projects',
    name: 'Meeting notes',
    text: 'Ask the print shop about paper stock.\nChoose a cover color by Friday.',
  },
  { folder: 'Projects', name: 'Packing list', text: 'Two rolls of tape\nOne marker\nThirty envelopes' },
  {
    folder: 'Writing',
    name: 'First draft',
    text: 'Every afternoon the boat from the island brings fresh mint to the market.',
  },
]
const folderNames = ['Projects', 'Writing', 'Archive', 'Bin']
let folder = folderNames[0]
let selected
const dialog = find('dialog')
const fit = (file) => (folder === 'Bin' ? file.deleted : !file.deleted && file.folder === folder)
function button(label, action) {
  const node = document.createElement('button')
  node.className = 'text-action'
  node.textContent = label
  node.onclick = action
  return node
}
function render(message = '') {
  const inFolder = files.filter(fit)
  const folders = find('#folders')
  if (!folders.children.length) {
    for (const name of folderNames) {
      const choice = button(name, () => {
        folder = name
        render()
      })
      choice.append(document.createElement('small'))
      folders.append(choice)
    }
  }
  folderNames.forEach((name, i) => {
    const choice = folders.children[i]
    choice.setAttribute('aria-pressed', String(folder === name))
    choice.lastElementChild.textContent = files.filter((f) =>
      name === 'Bin' ? f.deleted : !f.deleted && f.folder === name,
    ).length
  })
  find('#location').textContent = folder
  find('#new').hidden = folder === 'Bin'
  find('#notice').textContent =
    message || (inFolder.length ? 'Select a file name to edit it.' : 'This folder is empty.')
  if (folder === 'Bin' && !message && inFolder.length)
    find('#notice').textContent = 'Restore a file to its original folder.'
  find('#list').replaceChildren(
    ...inFolder.map((file) => {
      const row = document.createElement('li')
      const name = file.name + '.txt'
      const size = document.createElement('small')
      size.textContent = new Blob([file.text]).size + ' bytes'
      const actions = document.createElement('div')
      actions.className = 'actions'
      if (file.deleted) {
        const original = document.createElement('span')
        original.textContent = name
        row.append(original)
        actions.append(
          button('Restore', () => {
            file.deleted = false
            render(name + ' restored to ' + file.folder + '.')
            folders.lastElementChild.focus()
          }),
        )
      } else {
        const edit = button(name, (event) => {
          event.currentTarget.focus()
          openEditor(file)
        })
        edit.setAttribute('aria-haspopup', 'dialog')
        row.append(edit)
        actions.append(
          button('Download', () => {
            const link = document.createElement('a')
            link.download = name
            link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(file.text)
            link.click()
          }),
          button('Move to bin', () => {
            file.deleted = true
            render(name + ' moved to bin.')
            find('#new').focus()
          }),
        )
      }
      row.append(size, actions)
      return row
    }),
  )
}
function openEditor(file) {
  selected = file
  find('#heading').textContent = file ? 'Edit file' : 'New text file'
  find('#name').value = file?.name ?? ''
  find('#contents').value = file?.text ?? ''
  find('#error').textContent = ''
  dialog.showModal()
}
find('#new').onclick = () => openEditor()
find('#cancel').onclick = () => dialog.close()
find('form').onsubmit = (event) => {
  event.preventDefault()
  const name = find('#name').value.trim()
  if (
    !name ||
    files.some(
      (file) =>
        file !== selected && file.folder === folder && file.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    find('#error').textContent = 'Pick a unique file name. Names in the bin are reserved.'
    find('#name').focus()
    return
  }
  const data = { folder, name, text: find('#contents').value }
  if (selected) Object.assign(selected, data)
  else files.push(data)
  dialog.close()
  render(name + '.txt saved.')
  find('#new').focus()
}
render()
