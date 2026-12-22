import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { components } from '../../packages/core/src/ui/catalog.js'
import { course } from '../../apps/docs/lessons.js'
import { localizedDemo } from '../../apps/docs/localized-demo.js'
import { variationFor } from '../../apps/docs/variations.js'

const read = (path) => readFileSync('site/' + path, 'utf8')
const visibleCode = (markup) =>
  markup
    .replace(/<\/?span\b[^>]*>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')

describe('Component variations and teaching examples', () => {
  it('distributes the same editable variation as the bilingual guide and localizes its source', () => {
    for (const c of components) {
      const sample = JSON.parse(read('demos/' + c.slug + '.json'))
      const localized = localizedDemo(c)
      expect(sample.arabic.html, c.slug).toMatch(/\p{Script=Arabic}/u)
      expect(visibleCode(sample.arabic.highlightedHtml), c.slug).toBe(localized.html)
      expect(visibleCode(sample.arabic.highlightedJs), c.slug).toBe(localized.js)
      const identifiers = (s) =>
        s.match(/(?:class|id|for|role|name|aria-controls|data-mono-command)="[^"]+"/g)
      expect(identifiers(localized.html), c.slug).toEqual(identifiers(c.html))
      for (const ar of [false, true]) {
        const page = read((ar ? 'ar/' : '') + 'components/' + c.slug + '/index.html')
        const recipe = variationFor(c.slug, ar)
        expect(sample.recipe.css, c.slug).toBe(recipe.css)
        expect(page, c.slug).toContain(recipe.css)
        expect(page, c.slug).toContain(ar ? sample.recipe.ar : sample.recipe.en)
        expect(page, c.slug).toContain(ar ? 'خطأ شائع' : 'Common mistake')
      }
    }
  }, 15000)
  it('includes a distinct verification step in each lesson', () => {
    for (const ar of [false, true]) {
      const lessons = course(ar)
      expect(new Set(lessons.map((c) => c.checkpoint)).size).toBe(20)
      for (const [index, lesson] of lessons.entries()) {
        const page = read((ar ? 'ar/' : '') + 'learn/' + (index + 1) + '/index.html')
        expect(lesson.checkpoint.length).toBeGreaterThan(35)
        expect(page).toContain(lesson.checkpoint.replaceAll('<', '&lt;').replaceAll('>', '&gt;'))
      }
    }
  })
})
