const palette = {
  primary: '#3f51b5',
  'on-primary': '#ffffff',
  secondary: '#ad1457',
  background: '#fafafa',
  surface: '#ffffff',
  'surface-inset': '#f3f5f8',
  text: '#22262d',
  muted: '#59636e',
  border: '#c7ccd3',
  hover: '#eef0f6',
  success: '#26713a',
  warning: '#925400',
  danger: '#b32626',
  info: '#1264a3',
  neutral: '#546473',
}
const shadows = [
  'none',
  '0 1px 3px #0003, 0 1px 2px #0002',
  '0 2px 5px #0003, 0 1px 3px #0002',
  '0 4px 10px #0003, 0 2px 4px #0002',
  '0 8px 17px #0003, 0 4px 6px #0002',
  '0 16px 32px #0004, 0 6px 12px #0002',
]
const metrics = {
  spacing: '8px',
  radius: '3px',
  'control-height': '36px',
  'icon-size': '20px',
  'border-width': '1px',
  'motion-duration': '180ms',
  'ripple-opacity': '0.16',
  'disabled-opacity': '0.52',
  'z-menu': '1000',
  'z-dialog': '1200',
  'z-tooltip': '1400',
  'z-toast': '1500',
  'focus-width': '3px',
  'container-width': '1170px',
  gutter: '24px',
  'row-padding-scale': '1.5',
  ...Object.fromEntries(shadows.map((value, i) => ['elevation-' + i, value])),
}
export const breakpoints = Object.freeze({ sm: 600, md: 960, lg: 1280, xl: 1600 })
const named = (object) =>
  Object.freeze(Object.fromEntries(Object.entries(object).map(([k, v]) => ['--mono-' + k, v])))
export const systemTokens = named({ ...palette, ...metrics })
// Keep optional component defaults at their point of use. A rule on :root
// would resolve var() and calc() against the outer spacing and palette.
const componentDefaults = {
  'btn-color': 'initial',
  'btn-background': 'var(--mono-accent, var(--mono-primary))',
  'btn-radius': 'var(--mono-radius)',
  'btn-height': 'var(--mono-control-height)',
  'field-border': 'var(--mono-muted)',
  'field-background': 'var(--mono-surface)',
  'card-shadow': 'var(--mono-elevation-1)',
  'card-background': 'var(--mono-surface)',
  'card-padding': 'calc(var(--mono-spacing) * 2)',
  'table-header-background': 'var(--mono-surface-inset)',
  'table-padding':
    'calc(var(--mono-spacing) * var(--mono-row-padding-scale)) calc(var(--mono-spacing) * 2)',
  'tree-indent': 'calc(var(--mono-spacing) * 2)',
  'tree-row-height': 'var(--mono-control-height)',
  'menu-row-height': 'var(--mono-control-height)',
  'dialog-width': '440px',
  'popover-width': '300px',
  'avatar-size': '40px',
  'progress-height': '6px',
  scrim: '#00000080',
}
export const componentTokens = named(componentDefaults)
const preset = (overrides) =>
  named({ ...palette, radius: metrics.radius, 'border-width': '1px', ...overrides })
export const themes = Object.freeze({
  classic: preset({}),
  professional: preset({
    primary: '#155f91',
    secondary: '#126c60',
    text: '#1a3244',
    background: '#edf1f5',
    'surface-inset': '#e4eaf0',
    border: '#b1bcc5',
    hover: '#e7eff6',
    radius: '2px',
  }),
  minimal: preset({
    primary: '#344555',
    secondary: '#745726',
    text: '#181818',
    background: '#ffffff',
    'surface-inset': '#fafafa',
    border: '#d6d6d6',
    hover: '#f4f4f4',
    radius: '0px',
  }),
  dark: preset({
    primary: '#afbefd',
    'on-primary': '#12204b',
    secondary: '#ff97bb',
    background: '#191d24',
    surface: '#252b34',
    'surface-inset': '#1e242c',
    text: '#f0f2f7',
    muted: '#b9c1ce',
    border: '#576271',
    hover: '#343e4b',
    success: '#81d9a1',
    warning: '#ffd48c',
    danger: '#ff9999',
    info: '#82cdff',
    neutral: '#bcc8d6',
  }),
  contrast: preset({
    primary: '#ffeb00',
    'on-primary': '#000000',
    secondary: '#70ffff',
    background: '#000000',
    surface: '#000000',
    'surface-inset': '#000000',
    text: '#ffffff',
    muted: '#ffffff',
    border: '#ffffff',
    hover: '#222222',
    success: '#69ff99',
    warning: '#ffeb00',
    danger: '#ff9494',
    info: '#71d9ff',
    neutral: '#ffffff',
    radius: '0px',
    'border-width': '2px',
  }),
})
export const densities = Object.freeze({
  compact: named({
    spacing: '6px',
    'control-height': '30px',
    'icon-size': '16px',
    'row-padding-scale': '0.6',
  }),
  standard: named({
    spacing: '8px',
    'control-height': '36px',
    'icon-size': '20px',
    'row-padding-scale': '1.5',
  }),
  comfortable: named({
    spacing: '10px',
    'control-height': '44px',
    'icon-size': '24px',
    'row-padding-scale': '1.75',
  }),
})

export function validSystemValue(key, value) {
  const name = key.slice(7)
  if (Object.hasOwn(palette, name) || /(?:-color|-background|-border)$/.test(name))
    return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
  if (name === 'scrim') return /^#(?:[a-f0-9]{3,4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(value)
  if (name.endsWith('-opacity')) return /^(?:0|1|0?\.\d+)$/.test(value) && Number(value) <= 1
  if (name === 'row-padding-scale') return /^\d(?:\.\d+)?$/.test(value) && Number(value) <= 4
  if (name.startsWith('z-')) return /^\d{1,6}$/.test(value)
  if (name.startsWith('elevation-') || name === 'card-shadow')
    return (
      value === 'none' ||
      value
        .split(',')
        .every((shadow) =>
          /^(?:-?(?:0|\d{1,3}px) ){2,4}#(?:[a-f0-9]{3,4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(
            shadow.trim(),
          ),
        )
    )
  if (name === 'motion-duration') return /^\d{1,4}ms$/.test(value)
  const dimension = /^(?:0|(?:\d{1,4}(?:\.\d+)?)(?:px|rem|em))$/
  if (name.endsWith('-padding')) {
    const sides = value.split(/ +/)
    return sides.length <= 4 && sides.every((side) => dimension.test(side))
  }
  return dimension.test(value)
}

// Scope and restore attributes without resetting nested, independently themed views.
export function setTheme(element, theme, density) {
  if (
    !element?.setAttribute ||
    !Object.hasOwn(themes, theme) ||
    (density !== undefined && !Object.hasOwn(densities, density))
  )
    throw new TypeError('Unknown theme, density or target')
  const old = ['theme', 'density'].map((k) => element.getAttribute('data-mono-' + k))
  element.setAttribute('data-mono-theme', theme)
  if (density) element.setAttribute('data-mono-density', density)
  return () =>
    ['theme', 'density'].forEach((key, i) => {
      if (i && !density) return
      const name = 'data-mono-' + key
      if (old[i] === null) element.removeAttribute(name)
      else element.setAttribute(name, old[i])
    })
}
