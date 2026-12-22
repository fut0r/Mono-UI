import { breakpoints, themes, densities, systemTokens } from './system.js'

const declarations = (vars) =>
  Object.entries(vars)
    .map(([k, v]) => `    ${k}: ${v};`)
    .join('\n')
export const themeCSS = Object.fromEntries(
  Object.entries(themes).map(([theme, props]) => [
    theme,
    `  [data-mono-theme="${theme}"] {
    color-scheme: ${['contrast', 'dark'].includes(theme) ? 'dark' : 'light'};
${declarations(props)}
  }`,
  ]),
)
export const layerOrder =
  '@layer mono.tokens, mono.themes, mono.typography, mono.layout, mono.components, mono.utilities;'
export const foundationCSS = `${layerOrder}
@layer mono.tokens {
  :root {
${declarations(systemTokens)}
  }
}
@layer mono.components {
  .mono-primary { --mono-accent:var(--mono-primary) }
  .mono-secondary { --mono-accent:var(--mono-secondary) }
  .mono-success { --mono-accent:var(--mono-success) }
  .mono-warning { --mono-accent:var(--mono-warning) }
  .mono-danger { --mono-accent:var(--mono-danger) }
  .mono-info { --mono-accent:var(--mono-info) }
}
@layer mono.themes {
${Object.values(themeCSS).join('\n')}
${Object.entries(densities)
  .map(
    ([d, vars]) => `  [data-mono-density="${d}"] {
${declarations(vars)}
  }`,
  )
  .join('\n')}
  [data-mono-ripple="off"] { --mono-ripple-opacity:0 }
  [data-mono-motion="off"] { --mono-motion-duration:0ms; --mono-ripple-opacity:0 }
  @media (prefers-reduced-motion:reduce) {
    :root, [data-mono-theme] { --mono-motion-duration:0ms; --mono-ripple-opacity:0 }
  }
  .mono-app {
    box-sizing:border-box;
    font:var(--mono-font-weight) var(--mono-font-size)/var(--mono-line-height) var(--mono-font-family);
    background:var(--mono-background);
    color:var(--mono-text);
    letter-spacing:var(--mono-letter-spacing);
    accent-color:var(--mono-primary);
  }
  .mono-app:lang(ar) {font-family:var(--mono-font-arabic);line-height:var(--mono-arabic-line-height);letter-spacing:normal}
  .mono-app :where(*,*::after,*::before) {box-sizing:border-box}
  .mono-app :where(button,select,input,textarea) {font:inherit;color:inherit}
  .mono-app :where(a) {color:var(--mono-primary)}
  :where(.mono-app :focus-visible,[class^="mono-"]:focus-visible,[class*=" mono-"]:focus-visible) {
    outline:var(--mono-focus-width) solid var(--mono-primary);
    outline-offset:3px
  }
  /* Component display rules must never expose a collapsed control in a
     standalone integration. Preserve the browser's until-found mechanism. */
  :where(.mono-app [hidden],[hidden][class^="mono-"],[hidden][class*=" mono-"]):not([hidden="until-found"]) {display:none!important}
  @media (forced-colors:active) {
    .mono-app :where(button,input,select,textarea) {border:1px solid ButtonText}
    .mono-app :focus-visible {outline-color:Highlight}
  }
}`

const range = (n) => Array.from({ length: n }, (_, i) => i + 1)
const columns = (prefix) =>
  range(12)
    .map((n) => `.mono-col-${prefix}${n}{grid-column:span ${n}}`)
    .join('\n')
export const layoutCSS = `@layer mono.layout {
  .mono-container,.mono-container-fluid {box-sizing:border-box;inline-size:100%;padding-inline:calc(var(--mono-gutter)/2);margin-inline:auto}
  .mono-container {max-inline-size:var(--mono-container-width)}
  .mono-row {display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:var(--mono-gutter)}
  .mono-row > * {grid-column:span 12;min-inline-size:0}
  ${columns('')}
  ${Object.entries(breakpoints)
    .map(([name, px]) => `@media(min-width:${px}px){${columns(name + '-')}}`)
    .join('\n')}
  .mono-stack,.mono-cluster,.mono-split {display:flex;gap:calc(var(--mono-spacing)*2)}
  :is(.mono-stack,.mono-cluster,.mono-split) > * {min-inline-size:0}
  .mono-stack {flex-direction:column}
  .mono-cluster,.mono-split {align-items:center;flex-wrap:wrap}
  .mono-split {justify-content:space-between}
  .mono-section {padding-block:calc(var(--mono-spacing)*4)}
  .mono-divider {border:0;border-block-start:var(--mono-border-width) solid var(--mono-border);margin-block:calc(var(--mono-spacing)*2)}
}`
const space = ['0', '0.5', '1', '2', '3', '4', '6']
const spacing = []
for (const [name, prop] of [
  ['m', 'margin'],
  ['p', 'padding'],
]) {
  for (const [axis, suffix] of Object.entries({
    '': '',
    x: '-inline',
    y: '-block',
    t: '-block-start',
    b: '-block-end',
    s: '-inline-start',
    e: '-inline-end',
  })) {
    space.forEach((multiple, i) =>
      spacing.push(`.mono-${name}${axis}-${i}{${prop}${suffix}:calc(var(--mono-spacing)*${multiple})}`),
    )
  }
}
const colorNames = ['primary', 'secondary', 'success', 'warning', 'danger', 'info', 'muted', 'neutral']
export const helpersCSS = `@layer mono.utilities {
  ${spacing.join('\n')}
  ${colorNames.map((n) => `.mono-text-${n}{color:var(--mono-${n})}.mono-bg-${n}{background:var(--mono-${n});color:var(--mono-on-primary)}`).join('\n')}
  ${range(6)
    .map((i) => `.mono-elevation-${i - 1}{box-shadow:var(--mono-elevation-${i - 1})}`)
    .join('\n')}
  ${['none', 'block', 'flex', 'inline', 'inline-flex', 'grid'].map((d) => `.mono-d-${d}{display:${d}}`).join('\n')}
  ${Object.entries(breakpoints)
    .map(
      ([k, px]) =>
        `@media(min-width:${px}px){.mono-hide-${k}{display:none}}@media(width < ${px}px){.mono-show-${k}{display:none}}`,
    )
    .join('\n')}
  .mono-items-center{align-items:center}.mono-justify-between{justify-content:space-between}.mono-justify-center{justify-content:center}
  .mono-grow{flex:1 1 auto}.mono-flex-wrap{flex-wrap:wrap}.mono-flex-column{flex-direction:column}
  .mono-w-full{inline-size:100%}.mono-h-full{block-size:100%}.mono-mx-auto{margin-inline:auto}
  .mono-overflow-auto{overflow:auto}.mono-overflow-hidden{overflow:hidden}
  .mono-invisible{visibility:hidden}.mono-rounded{border-radius:var(--mono-radius)}.mono-border{border:var(--mono-border-width) solid var(--mono-border)}
}`
