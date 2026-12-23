import { Controller, enabled, idFor, move, rtl, target } from './base.js'

export class Tabs extends Controller {
  connect() {
    const list = this.el
    this.on(list, 'click', (event) => {
      const item = event.target.closest('[role=tab]')
      if (this.items.includes(item)) this.select(item)
    })
    this.on(list, 'keydown', (event) => {
      if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
      const item = event.target.closest('[role=tab]')
      const horizontal = list.getAttribute('aria-orientation') !== 'vertical'
      const next = move(
        this.items.filter(enabled),
        item,
        event.key,
        horizontal,
        horizontal && rtl(list),
      )
      if (next && this.items.includes(item)) {
        event.preventDefault()
        this.select(next)
        next.focus()
      }
    })
    this.refresh()
  }
  get items() {
    return [...this.el.querySelectorAll('[role=tab]')].filter(
      (tab) => tab.closest('[role=tablist]') === this.el,
    )
  }
  refresh() {
    const items = this.items.filter(enabled)
    this.select(items.find((tab) => tab.getAttribute('aria-selected') === 'true') || items[0], false)
  }
  select(tab, notify = true) {
    const items = this.items
    if (typeof tab === 'number') tab = items[tab]
    if (!enabled(tab) || !items.includes(tab)) return
    const changed = tab.getAttribute('aria-selected') !== 'true'
    for (const item of items) {
      const selected = item === tab
      item.tabIndex = selected ? 0 : -1
      item.setAttribute('aria-selected', selected)
      const panel = item.getRootNode().getElementById?.(item.getAttribute('aria-controls'))
      if (panel) {
        panel.setAttribute('aria-labelledby', idFor(item))
        panel.hidden = !selected
      }
    }
    if (changed && notify) this.emit('change', { index: items.indexOf(tab), tab })
  }
}

export class Disclosure extends Controller {
  connect() {
    const button = this.el
    this.on(button, 'click', () => {
      const panel = target(button, 'monoToggle')
      if (!panel || !enabled(button)) return
      panel.hidden = !panel.hidden
      this.sync()
      this.emit('toggle', { expanded: !panel.hidden, panel })
    })
    this.sync()
  }
  sync() {
    const panel = target(this.el, 'monoToggle')
    if (panel) {
      this.el.setAttribute('aria-controls', panel.id)
      this.el.setAttribute('aria-expanded', !panel.hidden)
    }
  }
}

export class ToggleButton extends Controller {
  connect() {
    if (!this.el.hasAttribute('aria-pressed')) this.el.setAttribute('aria-pressed', 'false')
    this.on(this.el, 'click', () => {
      if (!enabled(this.el)) return
      const pressed = this.el.getAttribute('aria-pressed') !== 'true'
      this.el.setAttribute('aria-pressed', pressed)
      this.emit('change', { pressed })
    })
  }
}

export class Ripple extends Controller {
  connect() {
    const el = this.el
    this.on(
      el,
      'click',
      (event) => {
        if (!enabled(el)) {
          event.preventDefault()
          event.stopImmediatePropagation()
          return
        }
        if (
          el.closest('[data-mono-ripple="off"],[data-mono-motion="off"]') ||
          this.win.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
          return
        // Several activations can happen before the next paint. Update state
        // on every click, but measure and draw only the last visible ripple.
        this.clear()
        const point = event.detail ? { x: event.clientX, y: event.clientY } : null
        this.frame = this.win.requestAnimationFrame(() => this.draw(point))
      },
      { capture: true },
    )
  }
  draw(point) {
    const el = this.el
    if (!el.isConnected) return
    const rect = el.getBoundingClientRect()
    const size = Math.hypot(rect.width, rect.height) * 2
    const ink = this.doc.createElement('span')
    ink.className = 'mono-ink'
    ink.setAttribute('aria-hidden', 'true')
    const x = point ? point.x - rect.left : rect.width / 2
    const y = point ? point.y - rect.top : rect.height / 2
    Object.assign(ink.style, {
      width: size + 'px',
      height: size + 'px',
      left: x - size / 2 + 'px',
      top: y - size / 2 + 'px',
    })
    this.ink = ink
    el.append(ink)
    this.timer = this.win.setTimeout(() => this.clear(), 650)
  }
  clear() {
    if (this.frame !== undefined) this.win.cancelAnimationFrame(this.frame)
    this.frame = undefined
    this.win.clearTimeout(this.timer)
    this.ink?.remove()
    this.ink = null
  }
  disconnect() {
    this.clear()
  }
}
