import { dispose } from './base.js'
import { Tabs, Disclosure, ToggleButton, Ripple } from './controls.js'
import { SearchSelect, Validation } from './forms.js'
import { Dialog, Tooltip, Menu, Popover, CommandPalette, Opener } from './overlays.js'
import { Snackbar, Notify } from './feedback.js'
import { DataTable, Tree, SplitPane } from './data.js'

export {
  dispose,
  Tabs,
  Dialog,
  Tooltip,
  Menu,
  Popover,
  CommandPalette,
  Snackbar,
  SearchSelect,
  DataTable,
  Tree,
  SplitPane,
}

const bindings = [
  ['button.mono-btn, a.mono-btn', Ripple],
  ['[data-mono-press]', ToggleButton],
  ['[data-mono-toggle]', Disclosure],
  ['[data-mono-open]', Opener],
  ['[data-mono-notify]', Notify],
  ['dialog.mono-command-palette', CommandPalette],
  ['dialog.mono-dialog:not(.mono-command-palette), dialog.mono-drawer', Dialog],
  ['[data-mono-menu], [data-mono-context]', Menu],
  ['[data-mono-popover]', Popover],
  ['[data-mono-tooltip]', Tooltip],
  ['.mono-tabs[role=tablist], .mono-stepper[role=tablist]', Tabs],
  ['select[data-mono-searchable]:not([multiple])', SearchSelect],
  ['form[data-mono-validate]', Validation],
  ['.mono-snackbar,.mono-toast', Snackbar],
  ['table[data-mono-table]', DataTable],
  ['.mono-tree[role=tree]', Tree],
  ['.mono-split-pane:has(> [role=separator])', SplitPane],
]

/** Mount a document, fragment, custom element shadow root or element subtree. */
export function init(root = document) {
  for (const [selector, Type] of bindings) {
    if (root.matches?.(selector)) new Type(root)
    root.querySelectorAll(selector).forEach((el) => new Type(el))
  }
  return () => dispose(root)
}
