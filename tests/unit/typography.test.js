import { describe, expect, it } from 'vitest'
import { transform } from 'lightningcss'
import catalog from '../../packages/fonts/catalog.json'
import { createTheme, families, scale, tokens } from '../../packages/core/src/index.js'
import { typographyCSS, utilitiesCSS } from '../../packages/core/src/generate.js'

describe('type scale and CSS generation', () => {
  it('matches each self-hosted family to its optional utility', () => {
    expect(Object.keys(families)).toEqual(catalog.map((font) => font.slug))
    for (const { slug, name } of catalog) {
      expect(families[slug]).toMatch(new RegExp(`^"${name}", .+, (?:sans-serif|serif|monospace)$`))
      expect(utilitiesCSS).toContain(`.mono-font-${slug} { font-family: ${families[slug]}; }`)
      expect(typographyCSS).not.toContain(`.mono-font-${slug}`)
    }
    expect(tokens['--mono-font-family']).toEqual(families.roboto)
    expect(tokens['--mono-font-code']).toEqual(families['roboto-mono'])
    expect(tokens['--mono-font-arabic']).toEqual(families['noto-sans-arabic'])
    expect(typographyCSS).not.toContain('Special Elite')
  })

  it('keeps the scale, token data and generated declarations in sync', () => {
    expect(scale.map((r) => 16 * parseFloat(r.maxSize))).toEqual([
      112, 56, 45, 34, 24, 20, 16, 16, 16, 12, 14, 14,
    ])
    for (const { slug, family, size, weight, lineHeight, spacing, maxSize } of scale) {
      const attrs = { family, size, weight, 'line-height': lineHeight, spacing }
      const rule = typographyCSS.split(`.mono-${slug}`)[1].split('}')[0]
      for (const [attr, value] of Object.entries(attrs)) {
        const key = `--mono-${slug}-${attr}`
        expect(tokens[key]).toBe(value)
        expect(rule).toContain(`var(${key}`)
      }
      if (size.startsWith('clamp(')) expect(size.endsWith(`, ${maxSize})`)).toBe(true)
    }
    expect(scale.filter((r) => r.size.startsWith('clamp('))).toHaveLength(5)
  })

  it('offers both Arabic alternatives without changing the default stack', () => {
    for (const [slug, font] of [
      ['alexandria', 'Alexandria'],
      ['tajawal', 'Tajawal'],
    ]) {
      const stack = families[slug]
      expect(stack).toBe(`"${font}", "Noto Sans Arabic", "Roboto", Arial, sans-serif`)
      expect(createTheme({ '--mono-font-arabic': stack })).toContain(`--mono-font-arabic: ${stack};`)
      expect(typographyCSS).not.toContain(font)
    }
  })

  it('leaves aliases dynamic so local overrides take precedence', () => {
    expect(typographyCSS).not.toContain('--mono-title-family:')
    expect(typographyCSS).toContain(
      'var(--mono-title-family, var(--mono-font-heading, var(--mono-font-family)))',
    )
    expect(typographyCSS).toContain('var(--mono-body-size, var(--mono-font-size))')
    expect(typographyCSS).toContain('line-height: max(var(--mono-arabic-line-height)')
    expect(createTheme(JSON.parse(JSON.stringify(tokens)))).toContain('--mono-title-family: initial;')
  })

  it('compiles both stylesheets independently without importing fonts or affecting the document font size', () => {
    for (const code of [typographyCSS, utilitiesCSS]) {
      const parsed = transform({ filename: 'typography.css', code: Buffer.from(code), minify: true })
      expect(parsed.warnings).toEqual([])
      expect(parsed.code.toString()).not.toMatch(
        /@font-face|@import|url\(|\bhtml\s*\{|(?:^|\s)body\s*\{/,
      )
      expect(code).toContain(
        '@layer mono.tokens, mono.themes, mono.typography, mono.layout, mono.components, mono.utilities;',
      )
    }
  })
})

describe('createTheme', () => {
  it('serializes only the provided overrides into a scoped rule', () => {
    const values = {
      '--mono-font-family': families['source-sans-3'],
      '--mono-font-heading': '"Cairo", sans-serif',
      '--mono-title-weight': 535,
      '--mono-line-height': 1.65,
      '--mono-caption-spacing': '-.01em',
      '--mono-display-1-size': 'clamp(1.25rem, 1rem + 1.5vw, 2rem)',
    }
    for (const selector of [':root', '.article', '#heading-2']) {
      const css = createTheme(values, selector)
      expect(css.startsWith(selector + ' {')).toBe(true)
      for (const [key, value] of Object.entries(values)) expect(css).toContain(`${key}: ${value};`)
      expect(css).not.toContain('--mono-display-4-size')
    }
    for (const stack of Object.values(families)) {
      expect(createTheme({ '--mono-font-family': stack })).toContain(
        `:root {\n  --mono-font-family: ${stack};`,
      )
    }
  })

  it('rejects invalid and untrusted theme data', () => {
    for (const invalid of [
      null,
      [],
      'invalid',
      new Map(),
      { color: 'red' },
      { constructor: 'x' },
      JSON.parse('{"__proto__":{"--mono-font-family":"Roboto"}}'),
      { '--mono-font-size': 16 },
      { '--mono-font-size': '0rem' },
      { '--mono-font-weight': 1001 },
      { '--mono-font-weight': -1 },
      { '--mono-line-height': '24px' },
      { '--mono-line-height': Infinity },
      { '--mono-title-weight': ['400'] },
      { '--mono-title-spacing': '10%' },
      { '--mono-code-size': '1rem; color: red' },
      { '--mono-code-size': 'url(//example.com)' },
      { '--mono-font-family': '"X"; }body{ display: none; }' },
      { '--mono-font-family': '</style><script>' },
      { '--mono-font-family': 'inherit' },
      { '--mono-title-family': 'Arial, ,sans-serif' },
      { '--mono-body-size': 'var(--mono-body-size)' },
    ])
      expect(() => createTheme(invalid)).toThrow(TypeError)
    for (const selector of ['*', '#a, .b', '.x {} body', '.x > a', '.', 10, null]) {
      expect(() => createTheme({}, selector)).toThrow(TypeError)
    }
  })
})
