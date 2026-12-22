import { Controller, enabled, idFor, move, target, rtl } from './base.js'

// Modal focus containment, inert background, stacking and the Escape key
// belong to the native dialog. A trigger can also use dialog.open() directly.
export class Dialog extends Controller {
  connect() {
    const dialog = this.el
    if (!dialog.matches('dialog')) throw new TypeError('Dialog requires a <dialog> element.')
    this.on(dialog, 'click', (event) => {
      const close = event.target.closest('[data-mono-close]')
      if (close?.closest('dialog') === dialog && enabled(close)) this.close(close.value)
      if (event.target === dialog && dialog.hasAttribute('data-mono-dismiss')) {
        const { left, right, top, bottom } = dialog.getBoundingClientRect()
        if (
          event.clientX < left ||
          event.clientX > right ||
          event.clientY < top ||
          event.clientY > bottom
        )
          this.close()
      }
    })
    this.on(dialog, 'close', () => {
      if (!dialog.open) this.restore()
      this.emit('close', { value: dialog.returnValue })
    })
  }
  open(opener = this.doc.activeElement) {
    if (this.life.signal.aborted || this.el.open || !this.emit('beforeopen', {}, true)) return
    this.opener = opener
    opener?.focus?.({ preventScroll: true })
    this.el.returnValue = ''
    this.el.showModal()
    this.emit('open')
  }
  restore() {
    const active = this.doc.activeElement
    if (this.opener?.isConnected && (!active || active === this.doc.body || this.el.contains(active)))
      this.opener.focus()
    this.opener = null
  }
  close(value = '') {
    if (this.el.open) this.el.close(value)
  }
  disconnect() {
    this.close()
    this.restore()
  }
}

export class CommandPalette extends Dialog {
  connect() {
    super.connect()
    const input = this.el.querySelector('input[type=search]')
    if (!input) return
    const commands = () =>
      [...this.el.querySelectorAll('[data-mono-command]')].filter(
        (node) => node.closest('dialog') === this.el,
      )
    // Restore only buttons hidden by our own search. The application may
    // have hidden commands that do not apply to the current selection.
    this.filtered = new Set()
    const filter = () => {
      const items = commands()
      this.clearFilter()
      const value = input.value.trim().toLocaleLowerCase()
      for (const item of items) {
        if (!item.hidden && !item.textContent.toLocaleLowerCase().includes(value)) {
          item.hidden = true
          this.filtered.add(item)
        }
      }
      const empty = this.el.querySelector('[data-mono-empty]')
      if (empty) empty.hidden = items.some((item) => !item.closest('[hidden],[inert]'))
    }
    this.on(input, 'input', filter)
    this.on(this.el, 'mono:open', (e) => {
      if (e.target !== this.el) return
      input.value = ''
      filter()
      input.focus()
    })
    this.on(this.el, 'keydown', (e) => {
      if (e.isComposing || e.keyCode === 229 || e.target.closest('dialog') !== this.el) return
      if (e.key === 'Escape' && e.target === input) {
        e.preventDefault()
        this.close()
        return
      }
      const items = commands().filter((item) => enabled(item) && !item.closest('[hidden],[inert]'))
      if (e.target === input && e.key === 'Enter') {
        e.preventDefault()
        items[0]?.click()
        return
      }
      if (e.target === input && !['ArrowDown', 'ArrowUp'].includes(e.key)) return
      if (e.target !== input && !items.includes(e.target)) return
      const next = move(items, e.target, e.key)
      if (next) {
        e.preventDefault()
        next.focus()
      }
    })
    this.on(this.el, 'click', (e) => {
      const command = e.target.closest('[data-mono-command]')
      if (
        enabled(command) &&
        !command.closest('[hidden],[inert]') &&
        command.closest('dialog') === this.el &&
        this.emit('command', { command: command.dataset.monoCommand }, true)
      )
        this.close(command.dataset.monoCommand)
    })
  }
  clearFilter() {
    for (const item of this.filtered) item.hidden = false
    this.filtered.clear()
  }
  disconnect() {
    if (this.filtered) this.clearFilter()
    super.disconnect()
  }
}

export class Opener extends Controller {
  connect() {
    const button = this.el
    button.setAttribute('aria-haspopup', 'dialog')
    button.setAttribute('aria-controls', button.dataset.monoOpen)
    this.on(button, 'click', () => {
      const node = target(button, 'monoOpen')
      if (!node?.matches('dialog') || !enabled(button)) return
      const Type = node.matches('.mono-command-palette') ? CommandPalette : Dialog
      new Type(node).open(button)
    })
  }
}

// Portals are unnecessary on browsers with popover support. Manual mode lets
// arrow keys, pointer dismissal and focus changes share the same close path.
const layers = new WeakMap()
const hints = new WeakMap()
export class Popover extends Controller {
  connect() {
    const el = this.el
    this.panel = target(el, 'monoPopover') || target(el, 'monoMenu') || target(el, 'monoContext')
    if (!this.panel) {
      // A later init() can bind this trigger once its lazy target exists.
      this.dispose()
      return
    }
    // Multiple context triggers can point to one panel. Mounting another
    // trigger while that panel is open must preserve the active controller.
    if (layers.get(this.doc)?.panel !== this.panel) this.panel.hidden = true
    el.setAttribute('aria-controls', idFor(this.panel))
    el.setAttribute('aria-expanded', 'false')
    this.on(el, 'click', () => (this.active ? this.close(true) : this.open()))
    this.on(this.panel, 'click', (e) => {
      if (
        this.active &&
        !e.target.closest('[role=menuitem]') &&
        enabled(e.target.closest('[data-mono-close]'))
      )
        this.close(true)
    })
  }
  open(point) {
    if (this.life.signal.aborted || !this.panel || this.active || !enabled(this.el)) return
    const panel = this.panel
    layers.get(this.doc)?.close()
    this.el.focus({ preventScroll: true })
    hints.get(this.doc)?.close()
    layers.set(this.doc, this)
    this.active = new this.win.AbortController()
    const listen = (node, name, handler, capture = false) =>
      this.on(node, name, handler, { capture, signal: this.active.signal })
    panel.hidden = false
    if (typeof panel.showPopover === 'function') {
      panel.setAttribute('popover', 'manual')
      panel.showPopover()
    }
    this.el.setAttribute('aria-expanded', 'true')
    const position = () => this.position(point)
    position()
    listen(this.win, 'resize', position)
    listen(this.doc, 'scroll', position, true)
    const dismiss = (event) => {
      const path = event.composedPath()
      if (!path.includes(panel) && !path.includes(this.el)) this.close()
    }
    listen(this.doc, 'pointerdown', dismiss, true)
    listen(this.doc, 'focusin', dismiss)
    listen(this.doc, 'keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !hints.has(this.doc)) {
        e.preventDefault()
        this.close(true)
      }
    })
    this.emit('open', { panel })
  }
  position(point) {
    const panel = this.panel
    const rect = this.el.getBoundingClientRect()
    const w = panel.offsetWidth
    const h = panel.offsetHeight
    const x = point?.clientX ?? (rtl(this.el) ? rect.right - w : rect.left)
    const y = point?.clientY ?? rect.bottom + 4
    const above = (point?.clientY ?? rect.top) - h - 4
    const fit = (value, limit) => Math.max(6, Math.min(limit - 6, value)) + 'px'
    panel.style.left = fit(x, this.win.innerWidth - w)
    panel.style.top = fit(
      y + h > this.win.innerHeight - 6 && above >= 6 ? above : y,
      this.win.innerHeight - h,
    )
  }
  close(restore = false) {
    if (!this.active) return
    this.active.abort()
    this.active = null
    layers.delete(this.doc)
    if (this.panel.hidePopover && this.panel.matches(':popover-open')) this.panel.hidePopover()
    this.panel.hidden = true
    this.el.setAttribute('aria-expanded', 'false')
    if (restore) this.el.focus({ preventScroll: true })
    this.emit('close', { panel: this.panel })
  }
  disconnect() {
    this.close()
  }
}

export class Menu extends Popover {
  connect() {
    super.connect()
    if (!this.panel) return
    const trigger = this.el
    this.panel.setAttribute('role', 'menu')
    trigger.setAttribute('aria-haspopup', 'menu')
    this.on(trigger, 'keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp'].includes(e.key) && !(e.shiftKey && e.key === 'F10')) return
      e.preventDefault()
      this.open(undefined, e.key === 'ArrowUp')
    })
    if (trigger.hasAttribute('data-mono-context'))
      this.on(trigger, 'contextmenu', (e) => {
        e.preventDefault()
        this.close()
        this.open(e)
      })
    this.on(this.panel, 'click', (e) => {
      const item = e.target.closest('[role=menuitem]')
      if (this.active && this.items.includes(item)) {
        this.close(true)
        this.emit('select', { item })
      }
    })
    this.on(this.panel, 'keydown', (e) => {
      if (!this.active || e.isComposing || e.target.closest('[role=menu]') !== this.panel) return
      if (e.key === 'Tab') {
        this.close(true)
        return
      }
      const items = this.items
      const next = move(items, e.target, e.key)
      if (next) {
        e.preventDefault()
        next.focus()
      } else if (/^[\p{L}\d]$/u.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const start = items.indexOf(e.target) + 1
        const match = items
          .slice(start)
          .concat(items.slice(0, start))
          .find((item) =>
            item.textContent.trim().toLocaleLowerCase().startsWith(e.key.toLocaleLowerCase()),
          )
        if (match) {
          e.preventDefault()
          match.focus()
        }
      }
    })
  }
  get items() {
    return [...this.panel.querySelectorAll('[role=menuitem]')].filter(
      (item) =>
        enabled(item) &&
        item.closest('[role=menu]') === this.panel &&
        !item.closest('[hidden],[inert]'),
    )
  }
  open(point, last = false) {
    super.open(point)
    if (!this.active) return
    const items = this.items
    items.forEach((item) => (item.tabIndex = -1))
    items.at(last ? -1 : 0)?.focus()
  }
}

export class Tooltip extends Controller {
  connect() {
    const el = this.el
    const tip = this.doc.createElement('span')
    tip.className = 'mono-tooltip'
    tip.hidden = true
    tip.setAttribute('role', 'tooltip')
    el.after(tip)
    this.panel = tip
    this.original = el.getAttribute('aria-describedby')
    el.setAttribute('aria-describedby', [this.original, idFor(tip)].filter(Boolean).join(' '))
    tip.textContent = el.dataset.monoTooltip
    const leave = () => {
      this.cancel()
      this.timer = this.win.setTimeout(() => this.close(), 150)
    }
    this.on(el, 'focus', () => this.open())
    this.on(el, 'blur', () => this.close())
    this.on(el, 'pointerenter', () => {
      this.cancel()
      this.timer = this.win.setTimeout(() => this.open(), 400)
    })
    this.on(el, 'pointerleave', leave)
    this.on(tip, 'pointerenter', () => this.cancel())
    this.on(tip, 'pointerleave', leave)
  }
  cancel() {
    this.win.clearTimeout(this.timer)
  }
  open() {
    this.cancel()
    if (this.active || this.life.signal.aborted) return
    this.active = new this.win.AbortController()
    hints.get(this.doc)?.close()
    hints.set(this.doc, this)
    this.panel.textContent = this.el.dataset.monoTooltip
    this.panel.hidden = false
    if (this.panel.showPopover) {
      this.panel.setAttribute('popover', 'manual')
      this.panel.showPopover()
    }
    const reposition = () => Popover.prototype.position.call(this)
    reposition()
    const signal = this.active.signal
    this.on(
      this.doc,
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          this.close()
        }
      },
      { signal },
    )
    this.on(this.win, 'resize', reposition, { signal })
    this.on(this.doc, 'scroll', reposition, { signal, capture: true })
    this.emit('open')
  }
  close() {
    this.cancel()
    if (!this.active) return
    this.active.abort()
    this.active = null
    hints.delete(this.doc)
    if (this.panel.hidePopover && this.panel.matches(':popover-open')) this.panel.hidePopover()
    this.panel.hidden = true
    this.emit('close')
  }
  disconnect() {
    this.close()
    this.panel.remove()
    if (this.original === null) this.el.removeAttribute('aria-describedby')
    else this.el.setAttribute('aria-describedby', this.original)
  }
}
