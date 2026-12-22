const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const branches = document.querySelector('#branch')
const only = document.querySelector('#only')
const table = document.querySelector('tbody')
const notice = document.querySelector('#notice')
const money = new Intl.NumberFormat('en-EG', {
  style: 'currency',
  currency: 'EGP',
  maximumFractionDigits: 0,
})
const orders = [2, 1, 3, 5, 1, 2, 4, 1, 3, 2, 1, 1, 4, 3, 2, 1].map((items, i) => ({
  id: 1042 - i,
  branch: branches.options[(i % 3) + 1].text,
  day: [6, 6, 6, 5, 5, 4, 4, 4, 4, 3, 3, 2, 2, 1, 0, 0][i],
  items,
  value: 75 * items + i * 6,
  sent: i >= 5,
}))

function render() {
  const records = orders.filter((o) => !branches.selectedIndex || o.branch === branches.value)
  document.querySelector('#orders').textContent = records.length
  document.querySelector('#pending').textContent = records.filter((o) => !o.sent).length
  document.querySelector('#value').textContent = money.format(
    records.reduce((sum, o) => sum + o.value, 0),
  )
  document.querySelector('#chart').replaceChildren(
    ...days.map((day, i) => {
      const li = document.createElement('li')
      const bar = document.createElement('i')
      const count = records.filter((o) => o.day === i).length
      bar.style.setProperty('--height', count * 22 + 'px')
      li.append(String(count), bar, day)
      return li
    }),
  )
  table.replaceChildren()
  for (const order of records.filter((o) => !only.checked || !o.sent)) {
    const row = table.insertRow()
    for (const value of [order.id, order.branch, order.items, money.format(order.value)])
      row.insertCell().textContent = value
    const status = row.insertCell()
    if (order.sent) {
      status.dataset.sent = ''
      status.textContent = 'Dispatched'
    } else {
      const send = document.createElement('button')
      send.className = 'mono-btn mono-outlined'
      send.textContent = 'Dispatch'
      send.setAttribute('aria-label', 'Dispatch order ' + order.id)
      send.onclick = () => {
        order.sent = true
        notice.textContent = `Order ${order.id} marked as dispatched.`
        render()
        const next = table.querySelector('button')
        if (next) next.focus()
        else only.focus()
      }
      status.append(send)
    }
  }
  if (!table.rows.length) notice.textContent += ' No orders awaiting dispatch.'
}
branches.onchange = only.onchange = () => {
  notice.textContent = ''
  render()
}
render()
