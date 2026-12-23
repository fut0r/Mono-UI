import { Controller, idFor, move } from './base.js'

// Keep the select as the named form control. Search text is only a filter,
// so an unfinished query never becomes a new value on submission.
export class SearchSelect extends Controller {
  connect() {
    const select = this.el
    if (!select.matches('select:not([multiple])')) throw new TypeError('SearchSelect expects a single select.')
    this.wasHidden = select.hidden
    this.wrap = this.doc.createElement('div')
    this.wrap.className = 'mono-combobox'
    const input = this.input = this.doc.createElement('input')
    input.type = 'text'
    input.className = 'mono-input'
    input.autocomplete = 'off'
    input.setAttribute('role','combobox')
    input.setAttribute('aria-expanded','false')
    input.setAttribute('aria-autocomplete','list')
    for (const name of ['aria-label','aria-labelledby','aria-describedby']) {
      if (select.hasAttribute(name)) input.setAttribute(name,select.getAttribute(name))
    }
    this.labels = Array.from(select.labels || [], label => [label,label.htmlFor])
    const list = this.list = this.doc.createElement('div')
    list.className = 'mono-options'
    list.hidden = true
    list.setAttribute('role','listbox')
    const empty = this.empty = this.doc.createElement('span')
    empty.className = 'mono-no-options'
    empty.setAttribute('role','status')
    this.wrap.append(input,list,empty)
    select.after(this.wrap)
    select.hidden = true
    for (const [label] of this.labels) label.htmlFor = idFor(input)
    if (this.labels.length) list.setAttribute('aria-labelledby', this.labels.map(([label]) => idFor(label)).join(' '))
    else if (input.hasAttribute('aria-labelledby')) list.setAttribute('aria-labelledby',input.getAttribute('aria-labelledby'))
    else list.setAttribute('aria-label',input.getAttribute('aria-label') || 'Options')
    input.setAttribute('aria-controls', idFor(list))
    this.on(input,'click',()=>{ if (list.hidden) { input.select(); this.open() } })
    this.on(input,'input',()=>this.open(input.value))
    this.on(input,'blur',()=>this.close())
    this.on(input,'keydown',e=>{
      if (e.isComposing) return
      if (e.key==='Escape' && !list.hidden) {
        e.preventDefault()
        this.close()
      } else if (e.key==='Enter' && !list.hidden) {
        e.preventDefault()
        this.choose(this.current)
      } else if (['ArrowDown','ArrowUp'].includes(e.key) || !list.hidden && ['Home','End'].includes(e.key)) {
        e.preventDefault()
        if (list.hidden) this.open()
        this.highlight(move([...list.children], this.current, e.key))
      }
    })
    this.on(list,'mousedown',e=>e.preventDefault())
    this.on(list,'click',e=>this.choose(e.target.closest('[role=option]')))
    this.on(select,'change',()=>this.refresh())
    this.on(select,'invalid',e=>{
      e.preventDefault()
      input.setAttribute('aria-invalid','true')
      input.focus()
      this.empty.textContent = select.validationMessage
    })
    if (select.form) this.on(select.form,'reset',()=>queueMicrotask(()=>this.refresh()))
    this.observer = new this.win.MutationObserver(()=>this.refresh())
    this.observer.observe(select, {attributes:true,attributeFilter:['required','disabled','selected','label','value'],childList:true,subtree:true,characterData:true})
    this.refresh()
  }
  refresh() {
    this.input.disabled = this.el.disabled
    this.input.setAttribute('aria-required',this.el.required)
    this.input.removeAttribute('aria-invalid')
    this.close()
  }
  open(query = '') {
    if (this.input.disabled || this.life.signal.aborted) return
    const options = this.doc.createDocumentFragment()
    for (const opt of this.el.options) {
      if (opt.matches(':disabled,[hidden]') || !opt.label.toLocaleLowerCase().includes(query.toLocaleLowerCase().trim())) continue
      const item = this.doc.createElement('div')
      item.setAttribute('role','option')
      item.setAttribute('aria-selected',opt.selected)
      item.textContent = opt.label
      item.dataset.index = opt.index
      options.append(item)
    }
    this.list.replaceChildren(options)
    this.list.hidden = false
    this.input.setAttribute('aria-expanded','true')
    this.empty.textContent = this.list.children.length ? '' : this.el.dataset.monoEmpty || 'No matches'
    this.highlight(this.list.querySelector('[aria-selected=true]') || (query && this.list.firstElementChild))
  }
  highlight(item) {
    if (this.current) this.current.removeAttribute('data-active')
    this.current = item
    if (item) {
      item.setAttribute('data-active','')
      item.scrollIntoView({block:'nearest'})
      this.input.setAttribute('aria-activedescendant',idFor(item))
    } else this.input.removeAttribute('aria-activedescendant')
  }
  choose(item) {
    if (!item) return
    this.el.selectedIndex = Number(item.dataset.index)
    this.input.focus({preventScroll:true})
    this.close()
    for (const type of ['input','change']) this.el.dispatchEvent(new this.win.Event(type,{bubbles:true}))
  }
  close() {
    this.highlight(null)
    this.input.setAttribute('aria-expanded','false')
    this.list.hidden = true
    this.input.value = this.el.selectedOptions[0]?.label || ''
    this.empty.textContent = ''
  }
  disconnect() {
    this.observer.disconnect()
    this.wrap.remove()
    this.el.hidden = this.wasHidden
    for (const [label,id] of this.labels) {
      if (id) label.htmlFor = id
      else label.removeAttribute('for')
    }
  }
}

export class Validation extends Controller {
  connect() {
    const form = this.el
    const clear = control => {
      const feedback = control.getRootNode().getElementById?.(control.dataset.monoError)
      if (feedback) feedback.textContent = ''
      control.removeAttribute('aria-invalid')
      return feedback
    }
    this.on(form,'invalid',event=>{
      const field = event.target
      if (!field.dataset.monoError) return
      const feedback = clear(field)
      field.setAttribute('aria-invalid','true')
      if (feedback) feedback.textContent = field.validationMessage
    }, {capture:true})
    this.on(form,'input',event=>{
      const field = event.target
      if (!field.dataset.monoError || !field.hasAttribute('aria-invalid')) return
      if (field.validity.valid) clear(field)
      else field.checkValidity()
    })
    this.on(form,'reset',()=>form.querySelectorAll('[data-mono-error]').forEach(clear))
  }
}
