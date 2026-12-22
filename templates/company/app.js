const form = document.querySelector('#quote')
const paper = document.querySelector('#paper')
const ink = document.querySelector('#ink')
const qty = document.querySelector('#qty')
const total = document.querySelector('#total')
const price = new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' })

function calculate() {
  const sum = 300 + (Number(paper.value) + Number(ink.value)) * Number(qty.value)
  total.value = qty.validity.valid ? price.format(sum) : 'Enter a whole quantity between 20 and 2,000.'
}
form.oninput = calculate
form.onsubmit = (event) => {
  event.preventDefault()
  calculate()
  const lines = [
    'Plate & Press · Sample A3 estimate',
    paper.selectedOptions[0].text,
    ink.selectedOptions[0].text,
    `${qty.value} copies including setup`,
    total.value,
    'Demo only. No order was placed.',
  ]
  const link = document.createElement('a')
  link.download = 'print-estimate.txt'
  link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\n'))
  link.click()
}
calculate()
