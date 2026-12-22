import { Controller, idFor, move } from './base.js'

const searchKey = (text) =>
  text
    .trim()
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
const optionAvailable = (option) =>
  option &&
  !option.matches(':disabled,[aria-disabled=true]') &&
  !option.closest('optgroup[hidden],optgroup[aria-disabled=true],option[hidden]')
const descriptions = [
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'aria-invalid',
  'aria-errormessage',
]

// Keep the select as the named form control. Search text is only a filter,
// so an unfinished query never becomes a new value on submission.
export class SearchSelect extends Controller {
  connect() {
    const select = this.el
    if (!select.matches('select:not([multiple])'))
      throw new TypeError('SearchSelect expects a single select.')
    // Leave the author's hidden attribute available for conditional forms.
    // Conceal only the native UI while its replacement is mounted.
    this.display = select.style.display
    this.displayPriority = select.style.getPropertyPriority('display')
    this.wrap = this.doc.createElement('div')
    this.wrap.className = 'mono-combobox'
    const input = (this.input = this.doc.createElement('input'))
    input.type = 'text'
    input.className = 'mono-input'
    input.autocomplete = 'off'
    input.setAttribute('role', 'combobox')
    input.setAttribute('aria-expanded', 'false')
    input.setAttribute('aria-autocomplete', 'list')
    this.labels = Array.from(select.labels || [], (label) => [label, label.htmlFor])
    const list = (this.list = this.doc.createElement('div'))
    list.className = 'mono-options'
    list.hidden = true
    list.setAttribute('role', 'listbox')
    const empty = (this.empty = this.doc.createElement('span'))
    empty.className = 'mono-no-options'
    empty.setAttribute('role', 'status')
    this.wrap.append(input, list, empty)
    select.after(this.wrap)
    select.style.setProperty('display', 'none', 'important')
    for (const [label] of this.labels) label.htmlFor = idFor(input)
    input.setAttribute('aria-controls', idFor(list))
    this.on(input, 'click', () => {
      if (list.hidden) {
        input.select()
        this.open()
      }
    })
    this.on(input, 'input', (e) => {
      if (!e.isComposing) this.open(input.value)
    })
    this.on(input, 'compositionend', () => this.open(input.value))
    this.on(input, 'blur', () => this.close())
    this.on(input, 'keydown', (e) => {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.key === 'Escape' && !list.hidden) {
        e.preventDefault()
        this.close()
      } else if (e.key === 'Enter' && !list.hidden) {
        e.preventDefault()
        this.choose(this.current)
      } else if (
        ['ArrowDown', 'ArrowUp'].includes(e.key) ||
        (!list.hidden && ['Home', 'End'].includes(e.key))
      ) {
        e.preventDefault()
        if (list.hidden) this.open()
        this.highlight(move([...list.children], this.current, e.key))
      }
    })
    this.on(list, 'mousedown', (e) => e.preventDefault())
    this.on(list, 'click', (e) => this.choose(e.target.closest('[role=option]')))
    this.on(select, 'change', () => this.refresh())
    this.on(select, 'invalid', (e) => {
      e.preventDefault()
      if (select.hidden) return
      input.setAttribute('aria-invalid', 'true')
      input.focus()
      this.empty.textContent = select.validationMessage
    })
    if (select.form)
      this.on(select.form, 'reset', (event) =>
        queueMicrotask(() => {
          if (!event.defaultPrevented) this.refresh()
        }),
      )
    this.observer = new this.win.MutationObserver((changes) => {
      if (changes.every((change) => descriptions.includes(change.attributeName))) this.syncDescription()
      else this.refresh()
    })
    this.observer.observe(select, {
      attributes: true,
      attributeFilter: [
        'required',
        'disabled',
        'aria-disabled',
        'hidden',
        'tabindex',
        'selected',
        'label',
        'value',
        ...descriptions,
      ],
      childList: true,
      subtree: true,
      characterData: true,
    })
    this.refresh()
  }
  syncDescription() {
    for (const name of descriptions) {
      if (this.el.hasAttribute(name)) this.input.setAttribute(name, this.el.getAttribute(name))
      else this.input.removeAttribute(name)
    }
    const labelled =
      this.input.getAttribute('aria-labelledby') || this.labels.map(([label]) => idFor(label)).join(' ')
    this.list.removeAttribute(labelled ? 'aria-label' : 'aria-labelledby')
    if (labelled) this.list.setAttribute('aria-labelledby', labelled)
    else this.list.setAttribute('aria-label', this.input.getAttribute('aria-label') || 'Options')
  }
  refresh() {
    if (this.life.signal.aborted) return
    this.wrap.hidden = !!this.el.hidden
    this.input.tabIndex = this.el.tabIndex
    this.input.disabled = this.el.disabled || this.el.getAttribute('aria-disabled') === 'true'
    this.input.setAttribute('aria-required', this.el.required)
    this.syncDescription()
    this.close()
  }
  open(query = '') {
    if (this.el.hidden || this.input.matches(':disabled') || this.life.signal.aborted) return
    const options = this.doc.createDocumentFragment()
    const key = searchKey(query)
    for (const opt of this.el.options) {
      if (!optionAvailable(opt) || !searchKey(opt.label).includes(key)) continue
      const item = this.doc.createElement('div')
      item.setAttribute('role', 'option')
      item.setAttribute('aria-selected', opt.selected)
      item.textContent = opt.label
      item.dataset.index = opt.index
      options.append(item)
    }
    this.list.replaceChildren(options)
    this.list.hidden = false
    // Native popovers escape scroll clipping without moving the list out of
    // its theme or dialog. Older browsers keep the in-flow absolute fallback.
    if (this.list.showPopover && this.list.isConnected) {
      if (!this.popup) {
        this.popup = new this.win.AbortController()
        this.list.setAttribute('popover', 'manual')
        this.list.showPopover()
        const reposition = (event) => {
          if (event.target !== this.list) this.position()
        }
        const { signal } = this.popup
        this.on(this.win, 'resize', reposition, { signal })
        this.on(this.doc, 'scroll', reposition, { capture: true, signal })
      }
      this.position()
    }
    this.input.setAttribute('aria-expanded', 'true')
    this.empty.textContent = this.list.children.length ? '' : this.el.dataset.monoEmpty || 'No matches'
    this.highlight(
      this.list.querySelector('[aria-selected=true]') || (key && this.list.firstElementChild),
    )
  }
  position() {
    const bounds = this.input.getBoundingClientRect()
    const above = bounds.top - 8
    const below = this.win.innerHeight - bounds.bottom - 8
    const flip = below < Math.min(220, this.list.scrollHeight) && above > below
    const width = Math.min(bounds.width, this.win.innerWidth - 12)
    Object.assign(this.list.style, {
      width: width + 'px',
      left: Math.max(6, Math.min(bounds.left, this.win.innerWidth - width - 6)) + 'px',
      maxHeight: Math.max(0, Math.min(220, flip ? above : below)) + 'px',
      top: flip ? 'auto' : bounds.bottom + 2 + 'px',
      bottom: flip ? this.win.innerHeight - bounds.top + 2 + 'px' : 'auto',
    })
  }
  highlight(item) {
    if (this.current) this.current.removeAttribute('data-active')
    this.current = item
    if (item) {
      item.setAttribute('data-active', '')
      item.scrollIntoView({ block: 'nearest' })
      this.input.setAttribute('aria-activedescendant', idFor(item))
    } else this.input.removeAttribute('aria-activedescendant')
  }
  choose(item) {
    if (
      !item ||
      this.el.hidden ||
      !this.list.contains(item) ||
      this.input.matches(':disabled') ||
      this.life.signal.aborted
    )
      return
    const index = Number(item.dataset.index)
    if (!optionAvailable(this.el.options[index])) return
    this.el.selectedIndex = index
    this.input.focus({ preventScroll: true })
    this.close()
    for (const type of ['input', 'change'])
      this.el.dispatchEvent(new this.win.Event(type, { bubbles: true }))
  }
  close() {
    this.popup?.abort()
    this.popup = null
    if (this.list.hidePopover && this.list.matches(':popover-open')) this.list.hidePopover()
    this.highlight(null)
    this.input.setAttribute('aria-expanded', 'false')
    this.list.hidden = true
    this.input.value = this.el.selectedOptions[0]?.label || ''
    this.empty.textContent = ''
  }
  disconnect() {
    this.observer.disconnect()
    this.close()
    this.wrap.remove()
    this.el.style.setProperty('display', this.display, this.displayPriority)
    for (const [label, id] of this.labels) {
      if (id) label.htmlFor = id
      else label.removeAttribute('for')
    }
  }
}

export class Validation extends Controller {
  connect() {
    const form = this.el
    const clear = (control) => {
      const feedback = control.getRootNode().getElementById?.(control.dataset.monoError)
      if (feedback) feedback.textContent = ''
      control.removeAttribute('aria-invalid')
      return feedback
    }
    this.on(
      form,
      'invalid',
      (event) => {
        const field = event.target
        if (!field.dataset.monoError) return
        const feedback = clear(field)
        field.setAttribute('aria-invalid', 'true')
        if (feedback) feedback.textContent = field.validationMessage
      },
      { capture: true },
    )
    this.on(form, 'input', (event) => {
      const field = event.target
      if (!field.dataset.monoError || !field.hasAttribute('aria-invalid')) return
      if (field.validity.valid) clear(field)
      else field.checkValidity()
    })
    this.on(form, 'reset', () => form.querySelectorAll('[data-mono-error]').forEach(clear))
  }
}
