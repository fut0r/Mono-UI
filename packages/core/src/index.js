import { systemTokens, componentTokens, validSystemValue } from './system.js'
export { themes, densities, breakpoints, setTheme, componentTokens } from './system.js'
/** Family stacks are also usable in plain JS, e.g. element.style.fontFamily. */
const sans = '"Noto Sans Arabic", Arial, sans-serif'
const arabic = '"Noto Sans Arabic", "Roboto", Arial, sans-serif'
export const families = Object.freeze({
  roboto: `"Roboto", ${sans}`,
  'roboto-condensed': `"Roboto Condensed", "Arial Narrow", ${sans}`,
  'roboto-slab': '"Roboto Slab", "Noto Sans Arabic", Georgia, serif',
  'roboto-mono': '"Roboto Mono", ui-monospace, Consolas, "Noto Sans Arabic", monospace',
  'open-sans': `"Open Sans", ${sans}`,
  lato: `"Lato", ${sans}`,
  'source-sans-3': `"Source Sans 3", ${sans}`,
  'noto-sans': `"Noto Sans", ${sans}`,
  'noto-sans-arabic': arabic,
  'special-elite': '"Special Elite", "Courier New", "Noto Sans Arabic", monospace',
  alexandria: `"Alexandria", ${arabic}`,
  tajawal: `"Tajawal", ${arabic}`,
})

const text = 'var(--mono-font-family)'
const heading = 'var(--mono-font-heading)'
const bodySize = 'var(--mono-font-size)'
const base = {
  '--mono-font-family': families.roboto,
  '--mono-font-heading': text,
  '--mono-font-code': families['roboto-mono'],
  '--mono-font-arabic': families['noto-sans-arabic'],
  '--mono-font-size': '1rem',
  '--mono-font-weight': '400',
  '--mono-line-height': '1.5',
  '--mono-letter-spacing': 'normal',
  '--mono-arabic-line-height': '1.65',
}

// Keep the static and fluid scales in sync. Values in rem respect browser zoom
// and preferred text size without changing the host application's root size.
function role(slug, label, reference, weight, lineHeight, spacing, family, fluid) {
  const maxSize = reference === bodySize ? base['--mono-font-size'] : reference
  const size = fluid ? `clamp(${fluid}, ${maxSize})` : reference
  return Object.freeze({ slug, label, size, maxSize, weight, lineHeight, spacing, family })
}

export const scale = Object.freeze([
  role(
    'display-4',
    'Display 4',
    '7rem',
    '300',
    '1.125',
    '-0.04em',
    heading,
    '3.5rem, 2.25rem + 6.25vw',
  ),
  role(
    'display-3',
    'Display 3',
    '3.5rem',
    '400',
    '1.15',
    '-0.02em',
    heading,
    '2.25rem, 1.75rem + 2.5vw',
  ),
  role(
    'display-2',
    'Display 2',
    '2.8125rem',
    '400',
    '1.16',
    '-0.015em',
    heading,
    '2rem, 1.625rem + 1.625vw',
  ),
  role(
    'display-1',
    'Display 1',
    '2.125rem',
    '400',
    '1.2',
    '-0.01em',
    heading,
    '1.625rem, 1.375rem + 1vw',
  ),
  role(
    'headline',
    'Headline',
    '1.5rem',
    '400',
    '1.3334',
    'normal',
    heading,
    '1.25rem, 1.125rem + 0.5vw',
  ),
  role('title', 'Title', '1.25rem', '500', '1.4', '0.005em', heading),
  role('subheading', 'Subheading', '1rem', '400', '1.5', '0.01em', heading),
  role(
    'body',
    'Body',
    bodySize,
    'var(--mono-font-weight)',
    'var(--mono-line-height)',
    'var(--mono-letter-spacing)',
    text,
  ),
  role(
    'body-strong',
    'Body strong',
    bodySize,
    '500',
    'var(--mono-line-height)',
    'var(--mono-letter-spacing)',
    text,
  ),
  role('caption', 'Caption', '0.75rem', '400', '1.3334', '0.02em', text),
  role('button', 'Button', '0.875rem', '500', '1.5', '0.04em', text),
  role('code', 'Code', '0.875rem', '400', '1.5', 'normal', 'var(--mono-font-code)'),
])

// Aliases are represented as CSS references so the same data works for JS,
// JSON exports and the generated style sheet.
export const tokens = Object.freeze({
  ...systemTokens,
  ...componentTokens,
  ...base,
  ...Object.fromEntries(
    scale.flatMap(({ slug, size, weight, lineHeight, spacing, family }) => [
      [`--mono-${slug}-family`, family],
      [`--mono-${slug}-size`, size],
      [`--mono-${slug}-weight`, weight],
      [`--mono-${slug}-line-height`, lineHeight],
      [`--mono-${slug}-spacing`, spacing],
    ]),
  ),
})

// A deliberately small grammar for importing data without a DOM or a CSS
// parser. More expressive CSS (media queries, custom selectors, etc.) can
// always be authored directly in a stylesheet.
const decimal = String.raw`(?:\d*\.)?\d+`
const unit = '(?:rem|em|px|ch|ex|vw|vh|vi|vmin|vmax|cqi)'
const length = `${decimal}(?:${unit}|%)`
const sizeValue = new RegExp(`^${length}$`)
const fluidSize = new RegExp(
  `^clamp\\( *${length} *, *${length}(?: +[+-] +${length})? *, *${length} *\\)$`,
)
const spacingValue = new RegExp(`^(?:normal|0|-?${decimal}${unit})$`)
const numberValue = new RegExp(`^${decimal}$`)
const familyName =
  /^(?:"[\p{L}\p{M}\d ._-]+"|'[\p{L}\p{M}\d ._-]+'|-?[\p{L}_][\p{L}\p{M}\d_-]*(?: +-?[\p{L}_][\p{L}\p{M}\d_-]*)*)$/u

function validValue(key, value) {
  if (tokens[key] === value) return true
  if (Object.hasOwn(systemTokens, key) || Object.hasOwn(componentTokens, key))
    return validSystemValue(key, value)
  if (key.endsWith('-size'))
    return (sizeValue.test(value) && parseFloat(value) > 0) || fluidSize.test(value)
  if (key.endsWith('-spacing')) return spacingValue.test(value)
  if (key.endsWith('-line-height')) return numberValue.test(value) && Number(value) > 0
  if (key.endsWith('-weight')) {
    return (
      value === 'normal' ||
      value === 'bold' ||
      (numberValue.test(value) && Number(value) >= 1 && Number(value) <= 1000)
    )
  }
  return value
    .split(',')
    .every(
      (name) =>
        familyName.test(name.trim()) &&
        !/^(inherit|initial|unset|revert|revert-layer)$/i.test(name.trim()),
    )
}

/**
 * Serialize a set of overrides into one unlayered CSS rule, without changing
 * document state. A partial theme leaves the other roles and fluid sizes intact.
 */
export function createTheme(overrides, selector = ':root') {
  if (typeof selector !== 'string' || !/^(?::root|[.#][a-zA-Z_][\w-]*)$/.test(selector)) {
    throw new TypeError('Use :root, one class or one ID as the theme selector.')
  }
  if (Object.prototype.toString.call(overrides) !== '[object Object]') {
    throw new TypeError('Expected a map of Mono UI properties.')
  }
  const declarations = Object.entries(overrides).map(([key, input]) => {
    if (!Object.hasOwn(tokens, key)) throw new TypeError(`Unknown Mono UI token: ${key}`)
    const value = typeof input === 'string' ? input.trim() : Number.isFinite(input) ? String(input) : ''
    if (!value || value.length > 512 || !validValue(key, value)) {
      throw new TypeError(`Invalid value for ${key}`)
    }
    // Reset built-in aliases to their dynamic fallback, even when a complete
    // token snapshot is imported into a nested theme.
    const cssValue = /^(var|calc)\(/.test(value) ? 'initial' : value
    return `  ${key}: ${cssValue};`
  })
  return `${selector} {\n${declarations.join('\n')}\n}\n`
}
