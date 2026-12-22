const events = document.querySelectorAll('article')
const format = new Intl.NumberFormat('ar-EG')
const notice = document.querySelector('#notice')
for (const item of events) {
  const button = item.querySelector('button')
  const title = item.querySelector('h3').textContent
  const available = Number(item.dataset.seats)
  let reserved = false
  function update() {
    item.querySelector('small').textContent =
      'المقاعد المتاحة ' + format.format(available - Number(reserved))
    button.textContent = reserved ? 'إلغاء الحجز' : 'احجز مقعدًا'
    button.setAttribute('aria-label', button.textContent + ' · ' + title)
    button.classList.toggle('mono-primary', !reserved)
    button.classList.toggle('mono-raised', !reserved)
    button.classList.toggle('mono-outlined', reserved)
  }
  button.onclick = () => {
    reserved = !reserved
    update()
    notice.textContent =
      (reserved ? 'تم حجز مقعد تجريبي في «' : 'تم إلغاء الحجز التجريبي في «') + title + '».'
  }
  update()
}
document.querySelector('#category').onchange = (event) => {
  notice.textContent = ''
  for (const item of events) {
    item.hidden =
      event.target.selectedIndex !== 0 && item.querySelector('span').textContent !== event.target.value
  }
}
