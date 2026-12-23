const find = (selector) => document.querySelector(selector)
const inventory = [
  ['Bench vise', 'Assembling', 2],
  ['Chisel', 'Cabinet A', 5],
  ['Drill', 'Tool shelf', 1],
  ['Ear protection', 'Entry', 20],
  ['Gloves', 'Entry', 25],
  ['Hammer', 'Cabinet B', 3],
  ['Measuring tape', 'Cabinet A', 6],
  ['Plane', 'Cabinet B', 4],
  ['Square', 'Cabinet B', 3],
].map(([item, room, qty], index) => ({ id: 101 + index, item, room, qty }))
const table = find('tbody')
const search = find('#search')
const modal = find('#editor')
const confirmRemove = find('#confirm')
const pageSize = 5
let nextId = inventory.at(-1).id + 1
let page = 0
let key = 'id'
let ascending = true
let selected

function openEditor(record) {
  selected = record
  find('#heading').textContent = record ? 'Edit item ' + record.id : 'Add item'
  find('#item').value = record?.item ?? ''
  find('#room').value = record?.room ?? ''
  find('#qty').value = record?.qty ?? 1
  modal.showModal()
}
function remove(record) {
  selected = record
  find('#question').textContent = `Remove ${record.item} from ${record.room}?`
  confirmRemove.showModal()
}
function render() {
  const term = search.value.trim().toLowerCase()
  const rows = inventory.filter((record) =>
    Object.values(record).join(' ').toLowerCase().includes(term),
  )
  rows.sort((a, b) => {
    const delta = typeof a[key] === 'number' ? a[key] - b[key] : a[key].localeCompare(b[key])
    return ascending ? delta : -delta
  })
  page = Math.max(0, Math.min(page, Math.ceil(rows.length / pageSize) - 1))
  const start = page * pageSize
  table.replaceChildren()
  for (const record of rows.slice(start, start + pageSize)) {
    const row = table.insertRow()
    for (const field of ['id', 'item', 'room', 'qty']) row.insertCell().textContent = record[field]
    const actions = row.insertCell()
    for (const [label, action] of [
      ['Edit', openEditor],
      ['Remove', remove],
    ]) {
      const button = document.createElement('button')
      button.className = 'text-action'
      button.textContent = label
      button.setAttribute('aria-label', `${label} ${record.item}`)
      button.setAttribute('aria-haspopup', 'dialog')
      button.onclick = () => {
        button.focus()
        action(record)
      }
      actions.append(button)
    }
  }
  find('#prev').disabled = page === 0
  find('#next').disabled = start + pageSize >= rows.length
  find('#position').textContent = rows.length
    ? `${start + 1}–${start + table.rows.length} of ${rows.length} items`
    : 'No matching items'
  for (const button of document.querySelectorAll('[data-key]')) {
    const th = button.closest('th')
    if (button.dataset.key === key) th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending')
    else th.removeAttribute('aria-sort')
  }
}
for (const button of document.querySelectorAll('[data-key]')) {
  button.onclick = () => {
    ascending = key !== button.dataset.key || !ascending
    key = button.dataset.key
    page = 0
    render()
  }
}
find('#next').onclick = () => {
  page++
  render()
}
find('#prev').onclick = () => {
  page--
  render()
}
find('#add').onclick = () => openEditor()
find('#cancel').onclick = () => modal.close()
find('#remove').onclick = (event) => {
  event.preventDefault()
  inventory.splice(inventory.indexOf(selected), 1)
  find('#change').textContent = selected.item + ' removed.'
  confirmRemove.close()
  render()
  search.focus()
}
modal.querySelector('form').onsubmit = (event) => {
  event.preventDefault()
  const item = find('#item').value.trim()
  const data = { item, room: find('#room').value.trim(), qty: Number(find('#qty').value) }
  if (selected) Object.assign(selected, data)
  else {
    inventory.push({ id: nextId++, ...data })
    key = 'id'
    ascending = false
    search.value = ''
    page = 0
  }
  find('#change').textContent = item + ' saved.'
  modal.close()
  render()
  search.focus()
}
search.oninput = () => {
  page = 0
  find('#change').textContent = ''
  render()
}
find('#export').onclick = () => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(inventory, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'equipment.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
render()
