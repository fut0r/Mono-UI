import { Controller, target, enabled } from './base.js'

export class Snackbar extends Controller {
  connect() {
    this.on(this.el,'click',event=>{
      if (event.target.closest('[data-mono-close]')) this.close()
    })
    this.on(this.el,'focusin',()=>this.pause())
    this.on(this.el,'pointerenter',()=>this.pause())
    this.on(this.el,'focusout',()=>queueMicrotask(()=>this.resume()))
    this.on(this.el,'pointerleave',()=>this.resume())
  }
  show(message, duration = Number(this.el.dataset.monoDuration ?? 6000)) {
    if (this.life.signal.aborted) return
    this.pause()
    if (message != null) (this.el.querySelector('[data-mono-message]') || this.el).textContent = message
    this.el.hidden = false
    this.remaining = duration
    this.resume()
    this.emit('open')
  }
  pause() {
    if (this.timer) {
      this.win.clearTimeout(this.timer)
      this.remaining = Math.max(1,this.remaining - (Date.now() - this.start))
      this.timer = 0
    }
  }
  resume() {
    if (this.life.signal.aborted || this.el.hidden || this.timer || !(this.remaining > 0) || this.el.matches(':focus-within,:hover')) return
    this.start = Date.now()
    this.timer = this.win.setTimeout(()=>this.close(),this.remaining)
  }
  close() {
    if (this.el.hidden) return
    this.pause()
    this.el.hidden = true
    this.emit('close')
  }
  disconnect() { this.close() }
}

export class Notify extends Controller {
  connect() {
    this.on(this.el,'click',()=>{
      const el = target(this.el,'monoNotify')
      if (el && enabled(this.el)) new Snackbar(el).show(this.el.dataset.monoMessage)
    })
  }
}
