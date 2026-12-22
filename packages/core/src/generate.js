import { systemTokens, componentTokens } from './system.js'
import { families, scale, tokens } from './index.js'

import { layerOrder as layers } from './framework.js'
const defaults = Object.entries(tokens)
  .filter(
    ([key, value]) =>
      !Object.hasOwn(systemTokens, key) &&
      !Object.hasOwn(componentTokens, key) &&
      !value.startsWith('var('),
  )
  .map(([key, value]) => `    ${key}: ${value};`)
  .join('\n')

// Resolving aliases on :root would bind them to the document theme too early.
// Build the fallback chain at the point of use so a nested scope can change
// the base family without having to redeclare every heading and body token.
function resolveToken(key) {
  const value = tokens[key]
  if (!value.startsWith('var(')) return `var(${key})`
  return `var(${key}, ${resolveToken(value.slice(4, -1))})`
}

function roleRule({ slug }) {
  const read = (suffix) => resolveToken(`--mono-${slug}-${suffix}`)
  // The neutral wrapper must never mask a role on the same element.
  const selector = slug === 'body' ? '.mono-body, :where(.mono-type)' : `.mono-${slug}`
  const arabic =
    slug === 'body' ? '.mono-body:lang(ar), :where(.mono-type):lang(ar)' : `${selector}:lang(ar)`
  const uppercase = slug === 'button' ? '\n    text-transform: uppercase;' : ''
  const arabicFont =
    slug === 'code' ? '' : `\n    font-family: var(--mono-${slug}-family, var(--mono-font-arabic));`
  return `  ${selector} {
    font-family: ${read('family')};
    font-size: ${read('size')};
    font-weight: ${read('weight')};
    line-height: ${read('line-height')};
    letter-spacing: ${read('spacing')};${uppercase}
  }

  ${arabic} {${arabicFont}
    letter-spacing: normal;
    line-height: max(var(--mono-arabic-line-height), ${read('line-height')});
  }`
}

export const typographyCSS = `${layers}

@layer mono.tokens {
  :root {
${defaults}
  }
}

@layer mono.typography {
  .mono-type {
    overflow-wrap: anywhere;
  }

  :where(.mono-type) :where([lang|="ar"]) {
    font-family: var(--mono-font-arabic);
    line-height: max(var(--mono-arabic-line-height), var(--mono-line-height));
    letter-spacing: normal;
  }

  :where(.mono-type:lang(ar), .mono-type [lang|="ar"]) :where([lang]:not(:lang(ar))) {
    font-family: var(--mono-font-family);
    line-height: var(--mono-line-height);
    letter-spacing: var(--mono-letter-spacing);
  }

${scale.map(roleRule).join('\n\n')}
}
`

const fontRules = Object.entries(families).map(
  ([slug, stack]) => `  .mono-font-${slug} { font-family: ${stack}; }`,
)
const weightRules = Array.from({ length: 9 }, (_, index) => {
  const weight = (index + 1) * 100
  return `  .mono-weight-${weight} { font-weight: ${weight}; }`
})

export const utilitiesCSS = `${layers}

@layer mono.utilities {
${fontRules.join('\n')}

${weightRules.join('\n')}

  .mono-text-start { text-align: start; }
  .mono-text-center { text-align: center; }
  .mono-text-end { text-align: end; }
  .mono-uppercase { text-transform: uppercase; }
  .mono-lowercase { text-transform: lowercase; }
  .mono-normal-case { text-transform: none; }
  .mono-tabular { font-variant-numeric: tabular-nums; }
  .mono-wrap { white-space: normal; overflow-wrap: anywhere; }
  .mono-truncate {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .mono-sr-only:not(:focus):not(:active) {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
`
