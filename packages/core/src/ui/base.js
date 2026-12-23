// No DOM access on import. Each component owns its listeners, even when a
// server-rendered subtree is mounted twice or several plugins share an element.
const instances = new WeakMap()
let serial = 0

export function idFor(el) {
  if (!el.id) {
    let id
    do id = 'mono-' + ++serial
    while (el.getRootNode().getElementById?.(id))
    el.id = id
  }
  return el.id
}

export const target = (el, key) => el.getRootNode().getElementById?.(el.dataset[key])
export const enabled = (el) =>
  el && !el.matches(':disabled,[aria-disabled=true],[aria-busy=true],[hidden],[inert]')
export const rtl = (el) => el.ownerDocument.defaultView.getComputedStyle(el).direction === 'rtl'

export function move(items, current, key, horizontal = false, reverse = false) {
  if (!items.length) return
  const previous = horizontal ? 'ArrowLeft' : 'ArrowUp'
  const next = horizontal ? 'ArrowRight' : 'ArrowDown'
  if (key === 'Home') return items[0]
  if (key === 'End') return items.at(-1)
  if (key !== previous && key !== next) return
  const step = (key === next) !== reverse ? 1 : -1
  const index = items.indexOf(current)
  if (index < 0) return step === 1 ? items[0] : items.at(-1)
  return items[(index + step + items.length) % items.length]
}

export class Controller {
  constructor(el) {
    if (!el?.matches) throw new TypeError('Expected a component element.')
    const group = instances.get(el) || new Map()
    if (group.has(new.target)) return group.get(new.target)
    this.el = el
    this.doc = el.ownerDocument
    this.win = this.doc.defaultView
    this.life = new this.win.AbortController()
    group.set(new.target, this)
    instances.set(el, group)
    try {
      this.connect()
    } catch (error) {
      this.life.abort()
      group.delete(new.target)
      throw error
    }
  }
  on(node, name, handler, options = {}) {
    node.addEventListener(name, handler, { signal: this.life.signal, ...options })
  }
  emit(name, detail = {}, cancelable = false) {
    return this.el.dispatchEvent(
      new this.win.CustomEvent('mono:' + name, {
        bubbles: true,
        composed: true,
        cancelable,
        detail,
      }),
    )
  }
  dispose() {
    if (this.life.signal.aborted) return
    this.life.abort()
    instances.get(this.el)?.delete(this.constructor)
    this.disconnect?.()
  }
}

export function dispose(root = document) {
  const release = (el) => instances.get(el)?.forEach((instance) => instance.dispose())
  // Snapshot descendants before a component removes its generated controls.
  const descendants = root.querySelectorAll('*')
  release(root)
  descendants.forEach(release)
}
