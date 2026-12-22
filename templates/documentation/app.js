const topics = Array.from(document.querySelectorAll('main section'))
const results = document.querySelector('#results')
for (const section of topics) {
  const source = document.createElement('div')
  source.className = 'source'
  const code = document.createElement('pre')
  code.className = 'mono-code'
  code.textContent = section.querySelector('.sample').innerHTML
  const copy = document.createElement('button')
  copy.className = 'text-action'
  copy.textContent = 'Copy HTML'
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      copy.textContent = 'Copied'
    } catch {
      getSelection().selectAllChildren(code)
      copy.textContent = 'Selected. Use the copy command.'
    }
    setTimeout(() => {
      copy.textContent = 'Copy HTML'
    }, 2600)
  }
  source.append(code, copy)
  section.append(source)
}
document.querySelector('#query').oninput = (event) => {
  const query = event.target.value.trim().toLowerCase()
  let matches = 0
  for (const section of topics) {
    const hidden = !section.textContent.toLowerCase().includes(query)
    section.hidden = hidden
    document.querySelector(`nav a[href="#${section.id}"]`).hidden = hidden
    if (!hidden) matches++
  }
  results.textContent = query ? `${matches} matching ${matches === 1 ? 'topic' : 'topics'}` : ''
}
