import { Controller, target, enabled } from './base.js'

export class Snackbar extends Controller {
  connect() {
    this.on(this.el, 'click', (event) => {
      if (enabled(event.target.closest('[data-mono-close]'))) this.close()
    })
    this.on(this.el, 'focusin', () => this.pause())
    this.on(this.el, 'pointerenter', () => this.pause())
    this.on(this.el, 'focusout', () => queueMicrotask(() => this.resume()))
    this.on(this.el, 'pointerleave', () => this.resume())
  }
  show(message, duration = Number(this.el.dataset.monoDuration ?? 6000)) {
    if (this.life.signal.aborted) return
    this.pause()
    const active = this.el.getRootNode().activeElement
    if (active && !this.el.contains(active)) this.opener = active
    if (message != null) {
      let slot = this.el.querySelector('[data-mono-message]')
      if (!slot && this.el.querySelector('[data-mono-close]')) {
        slot = this.doc.createElement('span')
        slot.dataset.monoMessage = ''
        this.el.prepend(slot)
      }
      if (slot) slot.textContent = message
      else this.el.textContent = message
    }
    this.el.hidden = false
    this.remaining = duration
    this.resume()
    this.emit('open')
  }
  pause() {
    if (this.timer) {
      this.win.clearTimeout(this.timer)
      this.remaining = Math.max(1, this.remaining - (Date.now() - this.start))
      this.timer = 0
    }
  }
  resume() {
    if (
      this.life.signal.aborted ||
      this.el.hidden ||
      this.timer ||
      !(this.remaining > 0) ||
      this.el.matches(':focus-within,:hover')
    )
      return
    this.start = Date.now()
    this.timer = this.win.setTimeout(() => this.close(), this.remaining)
  }
  close() {
    if (this.el.hidden) return
    this.pause()
    const restore = this.el.contains(this.el.getRootNode().activeElement)
    this.el.hidden = true
    if (restore && this.opener?.isConnected) this.opener.focus({ preventScroll: true })
    this.opener = null
    this.emit('close')
  }
  disconnect() {
    this.close()
  }
}

export class Notify extends Controller {
  connect() {
    this.on(this.el, 'click', () => {
      const el = target(this.el, 'monoNotify')
      if (el && enabled(this.el)) new Snackbar(el).show(this.el.dataset.monoMessage)
    })
  }
}
