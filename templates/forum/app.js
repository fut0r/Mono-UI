const topics = [
  {
    title: 'Can I patch a favorite denim jacket without a sewing machine?',
    group: 'Clothing',
    author: 'Nour',
    votes: 12,
    replies: ['Farah — Try a small running stitch. I use a patch cut from an old pair of jeans.'],
  },
  {
    title: 'How do you keep a bike chain clean in dusty weather?',
    group: 'Bicycles',
    author: 'Sami',
    votes: 8,
    replies: ['Mona — Wiping it after each ride has made a difference for me.'],
  },
  {
    title: 'Has anyone replaced a missing brass drawer pull?',
    group: 'Furniture',
    author: 'Dalia',
    votes: 5,
    replies: [],
  },
  {
    title: 'What kind of thread holds up on a canvas backpack?',
    group: 'Clothing',
    author: 'Ali',
    votes: 3,
    replies: [],
  },
]
const search = document.querySelector('#search')
const category = document.querySelector('#category')
const dialog = document.querySelector('#compose')
const list = document.querySelector('#topics')
const summary = document.querySelector('#summary')

function thread(topic) {
  const article = document.querySelector('#thread').content.firstElementChild.cloneNode(true)
  article.querySelector('h2').textContent = topic.title
  article.querySelector('.byline').textContent = `${topic.group} · ${topic.author}`
  const vote = article.querySelector('[data-vote]')
  const replies = article.querySelector('[data-replies]')
  const conversation = article.querySelector('.conversation')
  const input = article.querySelector('input')
  function update() {
    vote.textContent = `${topic.voted ? 'Voted' : 'Vote'} · ${topic.votes}`
    vote.setAttribute('aria-pressed', String(!!topic.voted))
    replies.textContent = `Replies · ${topic.replies.length}`
    article.querySelector('ul').replaceChildren(
      ...topic.replies.map((reply) => {
        const li = document.createElement('li')
        li.textContent = reply
        return li
      }),
    )
  }
  vote.onclick = () => {
    topic.votes += topic.voted ? -1 : 1
    topic.voted = !topic.voted
    update()
  }
  replies.onclick = () => {
    conversation.hidden = !conversation.hidden
    replies.setAttribute('aria-expanded', String(!conversation.hidden))
  }
  article.querySelector('form').onsubmit = (event) => {
    event.preventDefault()
    topic.replies.push('You — ' + input.value.trim())
    input.value = ''
    input.focus()
    update()
  }
  update()
  return article
}

function show() {
  const term = search.value.trim().toLowerCase()
  const matches = topics.filter(
    (topic) =>
      (!category.selectedIndex || topic.group === category.value) &&
      [topic.title, topic.author, ...topic.replies].join(' ').toLowerCase().includes(term),
  )
  summary.textContent = matches.length
    ? `Recent discussions · ${matches.length}`
    : 'No matches. Try a different workshop or term.'
  list.replaceChildren(...matches.map(thread))
}
category.onchange = search.oninput = show
document.querySelector('#new-topic').onclick = (event) => {
  event.currentTarget.focus()
  dialog.showModal()
}
document.querySelector('#cancel').onclick = () => dialog.close()
document.querySelector('#new-form').onsubmit = (event) => {
  event.preventDefault()
  topics.unshift({
    title: document.querySelector('#title').value.trim(),
    group: document.querySelector('#group').value,
    author: 'You',
    votes: 0,
    replies: [],
  })
  event.target.reset()
  dialog.close()
  category.selectedIndex = 0
  search.value = ''
  show()
}
show()
