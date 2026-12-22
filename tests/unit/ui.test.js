import { describe, it, expect } from 'vitest'
import { move } from '../../packages/core/src/ui/base.js'
import { arabic } from '../../packages/core/src/ui/arabic.js'
import { components } from '../../packages/core/src/ui/catalog.js'
import { Dialog, dispose, init, Tooltip } from '../../packages/core/src/ui/index.js'

describe('component metadata and runtime', () => {
  it('imports without browser globals and rejects malformed targets', () => {
    expect(typeof init).toBe('function')
    expect(typeof dispose).toBe('function')
    expect(() => new Dialog(null)).toThrow(TypeError)
    expect(() => new Tooltip({})).toThrow(TypeError)
  })
  it('wraps focus, mirrors horizontal travel and handles empty sets', () => {
    const nodes = [1, 2, 3]
    expect(move(nodes, 1, 'ArrowUp')).toBe(3)
    expect(move(nodes, 3, 'ArrowDown')).toBe(1)
    expect(move(nodes, 1, 'ArrowRight', true, true)).toBe(3)
    expect(move(nodes, 3, 'ArrowRight', true, true)).toBe(2)
    expect(move(nodes, 3, 'ArrowLeft', true, true)).toBe(1)
    expect(move(nodes, 2, 'ArrowLeft')).toBeUndefined()
    expect(move(nodes, 2, 'Home')).toBe(1)
    expect(move(nodes, 2, 'End')).toBe(3)
    expect(move([], null, 'ArrowDown')).toBeUndefined()
  })
  it('uses unique component routes and localized labels', () => {
    expect(new Set(components.map((c) => c.slug)).size).toBe(components.length)
    expect(new Set(components.map((c) => c.category)).size).toBe(8)
    for (const item of components) {
      expect(item.slug).toMatch(/^[a-z][a-z0-9-]+$/)
      for (const field of ['usage', 'keyboard', 'api']) {
        if (item[field]) expect(arabic[item.slug][field], item.slug).toMatch(/\p{Script=Arabic}/u)
      }
      expect(item.html, item.slug).toContain('mono-')
      expect(item.arName, item.slug).toMatch(/\p{Script=Arabic}/u)
      expect(item.arDescription, item.slug).toMatch(/\p{Script=Arabic}/u)
      expect(item.html, item.slug).not.toMatch(/<script|on(?:change|click|input)=|href="#"/)
      const ids = Array.from(item.html.matchAll(/\sid="([^"]+)"/g), (match) => match[1])
      expect(new Set(ids).size, item.slug).toBe(ids.length)
      for (const [, ref] of item.html.matchAll(
        /\s(?:data-mono-(?:open|popover|toggle|menu|notify|context|error)|for|aria-(?:controls|labelledby|describedby))="([^"]+)"/g,
      )) {
        for (const id of ref.split(' ')) expect(ids, item.slug).toContain(id)
      }
    }
  })
})
