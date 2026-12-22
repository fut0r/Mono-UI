import { zipSync, strToU8 } from 'fflate'
export function download(name, content, type = 'text/plain') {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export async function asset(path) {
  const result = await fetch('/' + path)
  if (!result.ok) throw new Error('Missing ' + path)
  return new Uint8Array(await result.arrayBuffer())
}
export async function archive(name, files, paths = [], fonts = [], icons = []) {
  const entries = {}
  for (const [path, source] of Object.entries(files))
    entries[path] = typeof source === 'string' ? strToU8(source) : source
  const required = new Set(['LICENSE', 'THIRD_PARTY_NOTICES.md', ...paths])
  if (fonts.length) {
    const data = await (await fetch('/fonts/sources.json')).json()
    for (const slug of new Set(fonts)) {
      required.add(`fonts/${slug}/index.css`)
      for (const file of Object.keys(data[slug].files)) required.add(`fonts/${slug}/${file}`)
    }
  }
  if (icons.length) {
    required.add('icons/NOTICE.md')
    for (const slug of icons)
      for (const file of ['index.css', 'icons.woff2', 'LICENSE.txt'])
        required.add(`icons/${slug}/${file}`)
  }
  await Promise.all(
    [...required].map(async (path) => {
      entries[path] = await asset(path)
    }),
  )
  download(name + '.zip', zipSync(entries, { level: 4 }), 'application/zip')
}
