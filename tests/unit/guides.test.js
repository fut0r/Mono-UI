import { readFileSync } from 'node:fs'
import { it, expect } from 'vitest'
import { components } from '../../packages/core/src/ui/catalog.js'
import { course } from '../../apps/docs/lessons.js'

const read = (name) => readFileSync('site/' + name, 'utf8')
const manifest = JSON.parse(readFileSync('dist/package.json'))
it('lists imports that cover the actual example classes in both languages', () => {
  for (const item of components) {
    const classes = [...item.html.matchAll(/class="([^"]+)"/g)]
      .flatMap((match) => match[1].split(' '))
      .filter((k) => k.startsWith('mono-'))
    for (const locale of ['', 'ar/']) {
      const page = read(locale + 'components/' + item.slug + '/index.html')
      const imports = [...page.matchAll(/@arabdev\/mono-ui\/([\w/-]+)<\/code>/g)].map(
        (match) => match[1],
      )
      expect(imports[0], item.slug).toBe('foundation')
      const css = imports
        .map((name) => {
          const path = name.startsWith('components/')
            ? manifest.exports['./components/*'].replace('*', name.slice(11))
            : manifest.exports['./' + name]
          return readFileSync('dist/' + path, 'utf8')
        })
        .join('\n')
      const selectors = new Set(css.match(/\.mono-[\w-]+/g))
      for (const cls of classes)
        expect(selectors.has('.' + cls), item.slug + ' needs ' + cls).toBe(true)
      expect(page.includes(locale ? 'تجريبي.' : 'Experimental.'), item.slug).toBe(
        item.status === 'experimental',
      )
    }
  }
})
it('the editor, displayed source and distributed examples use the same input', () => {
  for (const item of [...components, ...course(), ...course(true)]) {
    const seed = JSON.parse(read('demos/' + item.slug + '.json'))
    for (const kind of ['html', 'css', 'js']) {
      const shown = seed.highlight[kind]
        .replace(/<\/?span\b[^>]*>/g, '')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&amp;', '&')
      expect(shown, item.slug + ' ' + kind).toBe(item[kind] || '')
      expect(seed[kind]).toBe(shown)
    }
    if (item.category) expect(read('examples/components/' + item.slug + '.html')).toContain(item.html)
  }
})
