const demo=document.getElementById('home-example')
const items=document.getElementById('task-items')
const original=items.cloneNode(true)
const field=demo.querySelector('[name=task]')
const meter=demo.querySelector('progress')
function refresh() {
  meter.max=items.children.length
  meter.value=items.querySelectorAll(':checked').length
  demo.querySelector('output').value=meter.value+' / '+meter.max
}
items.onchange=refresh
document.getElementById('home-theme').onchange=e=>demo.dataset.monoTheme=e.target.value
document.getElementById('restore-tasks').onclick=()=>{
  items.replaceChildren(...original.cloneNode(true).childNodes)
  refresh()
  items.scrollTop=0
}
demo.querySelector('form').onsubmit=()=>{
  const row=original.firstElementChild.cloneNode(true)
  row.querySelector('input').checked=false
  row.querySelector('span').textContent=field.value.trim()
  row.querySelector('span').dir='auto'
  row.querySelector('bdi').textContent='ME'
  items.append(row)
  field.value=''
  items.scrollTop=items.scrollHeight
  refresh()
}
refresh()
