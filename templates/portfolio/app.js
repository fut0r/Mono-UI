const filters = document.querySelectorAll('[data-filter]')
const projects = document.querySelectorAll('article')
for (const filter of filters) {
  filter.onclick = () => {
    for (const button of filters) button.setAttribute('aria-pressed', String(filter === button))
    for (const article of projects) {
      article.hidden =
        filter.dataset.filter !== 'all' && filter.dataset.filter !== article.dataset.field
    }
  }
}
for (const project of projects) {
  const opener = project.querySelector('h2 button')
  opener.onclick = () => {
    opener.focus({ preventScroll: true })
    project.querySelector('dialog').showModal()
  }
}
