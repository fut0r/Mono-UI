try {
  if (localStorage.getItem('mono:theme') === 'dark') document.documentElement.dataset.theme = 'dark'
} catch {
  /* Storage can be disabled. */
}
if (location.pathname === '/' && new URLSearchParams(location.search).has('family'))
  location.replace('/typography/' + location.search)
