import { transform } from 'lightningcss'

// Entry points follow the guide slugs. Include each widget's internal parts,
// including classes added by controllers. Independently composed controls
// (a button inside a card, for example) keep independent imports.
const button = ['btn', 'ink', 'spinner']
const field = ['field', 'help', 'error']
const input = [...field, 'input']
const select = [...field, 'select']
const dialog = ['dialog', 'dialog-title', 'dialog-actions']
const expansion = ['expansion', 'panel-body']
const parts = {
  button,
  'raised-button': button,
  'flat-button': button,
  'outlined-button': button,
  'solid-button': button,
  'minimal-button': button,
  'icon-button': button,
  'floating-action-button': button,
  'button-group': [...button, 'btn-group'],
  input,
  'text-field': input,
  textarea: [...field, 'textarea'],
  select,
  'searchable-select': [...select, 'input', 'combobox', 'options', 'no-options'],
  checkbox: ['check'],
  slider: ['range'],
  'input-group': [...input, 'select', 'input-group', 'addon'],
  'numeric-input': input,
  autocomplete: input,
  'date-picker': input,
  'time-picker': input,
  validation: [...input, 'textarea', 'select', 'check', 'radio', 'switch'],
  'app-bar': ['app-bar', 'app-bar-title'],
  navbar: ['navbar', 'nav'],
  sidebar: ['sidebar', 'nav'],
  drawer: ['drawer', 'nav'],
  tabs: ['tabs', 'tab-panel'],
  'bottom-navigation': ['bottom-nav'],
  'navigation-list': ['nav'],
  stepper: ['stepper', 'tab-panel'],
  card: ['card', 'card-header', 'card-title', 'card-body', 'card-actions'],
  panel: ['panel', 'panel-header', 'panel-title', 'panel-body'],
  accordion: ['accordion', ...expansion],
  'expansion-panel': expansion,
  dialog,
  dropdown: [...button, 'paper', 'check'],
  'context-menu': ['menu'],
  backdrop: [...dialog, 'backdrop'],
  'progress-bar': ['progress'],
  'circular-progress': ['circular'],
  'empty-state': ['empty'],
  'status-indicator': ['indicator'],
  'interactive-table': ['table'],
  'responsive-table': ['responsive-table', 'table'],
  'tree-view': ['tree'],
  'command-palette': [...dialog, 'command-palette', 'input'],
  'search-bar': ['search-bar', 'input'],
  'status-bar': ['status-bar', 'indicator'],
  'resizable-panel': ['resizable'],
}
const animations = {
  'mono-busy': ['mono-btn'],
  'mono-ripple': ['mono-ink'],
  'mono-spin': ['mono-spinner'],
  'mono-progress': ['mono-progress'],
  'mono-pulse': ['mono-skeleton'],
  'mono-reveal': ['mono-dialog', 'mono-menu', 'mono-popover'],
}

// In component styles, the first class owns the rule. Trim shared :is()
// lists at that position only. Preserve state selectors, descendant selectors,
// :not(), and :has() conditions even when they mention another control.
function selectRoot(selector, roots) {
  const root = selector.find((node) => node.type === 'class' || node.kind === 'is')
  if (!root) throw Error('Missing component root in ' + JSON.stringify(selector))
  if (root.type === 'class') {
    // The spinner's sizing inside a button belongs to the spinner.
    if (selector.at(-1).name === 'mono-spinner') return roots.has('mono-spinner')
    return roots.has(root.name)
  }
  root.selectors = root.selectors.filter((item) => selectRoot(item, roots))
  return root.selectors.length > 0
}

function extract(filename, css, roots) {
  const result = transform({
    filename,
    code: Buffer.from(css),
    visitor: {
      Selector(selector) {
        return selectRoot(selector, roots) ? selector : []
      },
      Rule: {
        keyframes(rule) {
          const name = rule.value.name.value
          if (!animations[name]) throw Error('Missing animation owner for ' + name)
          if (!animations[name].some((root) => roots.has(root))) return []
        },
      },
      RuleExit(rule) {
        if (rule.type === 'style' && !rule.value.selectors.length) return []
        if (
          (rule.type === 'media' || rule.type === 'layer-block') &&
          rule.value.rules.every((child) => child.type === 'ignored')
        )
          return []
      },
    },
  })
  if (result.warnings.length) throw Error(JSON.stringify(result.warnings))
  return result.code.toString()
}

export function componentStyles(components, sections) {
  const sheets = {}
  const cache = new Map()
  for (const { slug } of components) {
    const id = 'components/' + slug
    if (Object.hasOwn(sections, id) || Object.hasOwn(sheets, id)) throw Error('Duplicate entry ' + id)
    const classes = (parts[slug] || [slug]).map((name) => 'mono-' + name)
    const key = classes.join(' ')
    if (!cache.has(key)) {
      const roots = new Set(classes)
      const css = Object.values(sections)
        .filter((source) => classes.some((name) => source.includes('.' + name)))
        .join('\n')
      const sheet = extract(slug + '.css', css, roots)
      if (!sheet.trim()) throw Error('Empty component CSS for ' + slug)
      cache.set(key, sheet)
    }
    sheets[id] = cache.get(key)
  }
  return sheets
}
