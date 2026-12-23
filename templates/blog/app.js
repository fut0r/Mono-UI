const size = document.querySelector('#size')
size.onchange = () => document.documentElement.style.setProperty('--reading', size.value)
for (const article of document.querySelectorAll('details')) {
  article.ontoggle = () => {
    article.querySelector('summary').textContent = article.open
      ? 'Collapse essay'
      : 'Read the rest of the essay'
  }
}
