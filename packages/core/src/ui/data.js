import { Controller, enabled, idFor, move, rtl } from './base.js'

export class DataTable extends Controller {
  connect() {
    const language = this.el.closest('[lang]')?.lang || undefined
    const options = { numeric: true, sensitivity: 'base' }
    try {
      this.collator = new Intl.Collator(language, options)
    } catch (error) {
      // A malformed language tag on a host page must not break all controls.
      if (!(error instanceof RangeError)) throw error
      this.collator = new Intl.Collator(undefined, options)
    }
    this.on(this.el, 'click', (e) => {
      const header = e.target.closest('th[data-mono-sort]')
      if (
        header?.closest('table') === this.el &&
        enabled(this.el) &&
        enabled(header) &&
        enabled(e.target.closest('button'))
      ) {
        this.sort(header.cellIndex, header.getAttribute('aria-sort') !== 'ascending')
      }
    })
  }
  sort(column, ascending = true) {
    if (this.life.signal.aborted || !Number.isInteger(column)) return
    const table = this.el
    const header = table.tHead?.rows[0]?.cells[column]
    if (!header || !header.hasAttribute('data-mono-sort')) return
    const value = (row) =>
      row.cells[column]?.dataset.monoValue ?? row.cells[column]?.textContent.trim() ?? ''
    const numeric = header.dataset.monoSort === 'number'
    const rowKey = (row) => {
      const key = value(row).trim()
      const number = numeric && key !== '' ? Number(key) : NaN
      return { key, row, number }
    }
    const compare = (a, b) => {
      // Keep empty cells last. Never mix string and number comparisons
      // within a column without a defined order for nonnumeric rows.
      if (!a.key || !b.key) return Number(!a.key) - Number(!b.key)
      const numbers = Number.isFinite(a.number) - Number.isFinite(b.number)
      if (numbers) return -numbers
      const order = Number.isFinite(a.number)
        ? a.number - b.number
        : this.collator.compare(a.key, b.key)
      return order * (ascending ? 1 : -1)
    }
    table.tHead.querySelectorAll('th[aria-sort]').forEach((el) => {
      if (el.closest('table') === table) el.removeAttribute('aria-sort')
    })
    header.setAttribute('aria-sort', ascending ? 'ascending' : 'descending')
    const focused = table.getRootNode().activeElement
    for (const body of table.tBodies) {
      const rows = Array.from(body.rows, rowKey).sort(compare)
      const fragment = table.ownerDocument.createDocumentFragment()
      for (const { row } of rows) fragment.append(row)
      body.append(fragment)
      if (body.contains(focused)) focused.focus({ preventScroll: true })
    }
    this.emit('sort', { column, ascending })
  }
}

export class Tree extends Controller {
  connect() {
    const el = this.el
    this.labels = new WeakMap()
    this.refresh()
    this.on(el, 'click', (event) => {
      const item = event.target.closest('[role=treeitem]')
      if (!this.items.includes(item)) return
      this.focus(item)
      this.activate(item)
    })
    this.on(el, 'keydown', (event) => {
      if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
      const item = event.target
      const items = this.items
      if (!items.includes(item)) return
      const branch = item.hasAttribute('aria-expanded')
      const expanded = item.getAttribute('aria-expanded') === 'true'
      const open = rtl(el) ? 'ArrowLeft' : 'ArrowRight'
      const close = rtl(el) ? 'ArrowRight' : 'ArrowLeft'
      // Trees stop at their ends. Menus and toolbars use wrapping movement.
      const atEnd =
        (event.key === 'ArrowUp' && item === items[0]) ||
        (event.key === 'ArrowDown' && item === items.at(-1))
      const next = atEnd ? item : move(items, item, event.key)
      if (next) this.focus(next)
      else if (event.key === open) {
        if (branch && !expanded) this.toggle(item, true)
        else if (branch) this.focus(items.find((i) => i !== item && item.contains(i)))
      } else if (event.key === close) {
        if (expanded) this.toggle(item, false)
        else this.focus(item.parentElement.closest('[role=treeitem]'))
      } else if (event.key === 'Enter' || event.key === ' ') this.activate(item)
      else if (/^[\p{L}\p{N}]$/u.test(event.key)) {
        const start = items.indexOf(item) + 1
        const key = event.key.toLocaleLowerCase()
        const previous = event.timeStamp - this.typedAt < 650 ? this.prefix : ''
        this.typedAt = event.timeStamp
        this.prefix = previous === key ? key : previous + key
        const order = items.slice(start).concat(items.slice(0, start))
        const label = (i) =>
          (
            i.getAttribute('aria-label') ||
            i.querySelector(':scope > span')?.textContent ||
            i.textContent
          )
            .trim()
            .toLocaleLowerCase()
        const match = order.find((i) => label(i).startsWith(this.prefix))
        if (!match) this.prefix = key
        this.focus(match || order.find((i) => label(i).startsWith(key)))
      } else return
      event.preventDefault()
    })
  }
  refresh() {
    if (this.life.signal.aborted) return
    const active = this.el.getRootNode().activeElement
    this.nodes.forEach((item) => {
      item.tabIndex = -1
      const label = item.querySelector(':scope > span')
      if (this.labels.get(item) === item.getAttribute('aria-labelledby'))
        item.removeAttribute('aria-labelledby')
      if (label && !item.hasAttribute('aria-label') && !item.hasAttribute('aria-labelledby')) {
        const id = idFor(label)
        this.labels.set(item, id)
        item.setAttribute('aria-labelledby', id)
      }
      if (!item.hasAttribute('aria-selected')) item.setAttribute('aria-selected', 'false')
      this.toggle(item, item.getAttribute('aria-expanded') === 'true')
    })
    const items = this.items
    const activeBranch = items.findLast((item) => item.contains(active))
    const first =
      activeBranch || items.find((item) => item.getAttribute('aria-selected') === 'true') || items[0]
    if (first) first.tabIndex = 0
    if (activeBranch && active !== activeBranch && active.matches('[role=treeitem]'))
      activeBranch.focus()
  }
  get nodes() {
    return [...this.el.querySelectorAll('[role=treeitem]')].filter(
      (item) => item.closest('[role=tree]') === this.el,
    )
  }
  get items() {
    return this.nodes.filter(
      (el) => enabled(el) && !el.closest('[role=group][hidden],[role=treeitem][hidden]'),
    )
  }
  focus(item) {
    if (!item || !this.items.includes(item)) return
    this.items.forEach((node) => (node.tabIndex = node === item ? 0 : -1))
    item.focus()
  }
  toggle(item, open) {
    const children = item.querySelector(':scope > [role=group]')
    if (!children) {
      item.removeAttribute('aria-expanded')
      return
    }
    children.hidden = !open
    item.setAttribute('aria-expanded', open)
  }
  activate(item) {
    this.toggle(item, item.getAttribute('aria-expanded') !== 'true')
    this.nodes.forEach((node) => node.setAttribute('aria-selected', node === item))
    this.emit('select', { item })
  }
}

export class SplitPane extends Controller {
  connect() {
    const handle = (this.handle = this.el.querySelector(':scope > [role=separator]'))
    if (
      !handle ||
      handle.previousElementSibling !== this.el.firstElementChild ||
      !handle.nextElementSibling
    ) {
      throw new TypeError('SplitPane requires a separator between two panes.')
    }
    const primary = this.el.firstElementChild
    handle.setAttribute('aria-controls', idFor(primary))
    handle.tabIndex = 0
    handle.setAttribute('aria-orientation', 'vertical')
    handle.setAttribute('aria-valuemin', '0')
    handle.setAttribute('aria-valuemax', '90')
    const initial = Number(handle.getAttribute('aria-valuenow') ?? 35)
    this.resize(Number.isFinite(initial) ? initial : 35, false)
    this.on(handle, 'keydown', (event) => {
      if (!enabled(handle) || event.isComposing || event.metaKey || event.altKey || event.ctrlKey)
        return
      const step = rtl(this.el) ? -5 : 5
      const positions = {
        ArrowRight: this.size + step,
        ArrowLeft: this.size - step,
        Home: 0,
        End: 90,
        Enter: this.size ? 0 : this.last || 35,
      }
      if (Object.hasOwn(positions, event.key)) {
        event.preventDefault()
        this.resize(positions[event.key])
      }
    })
    this.on(handle, 'pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary || !enabled(handle)) return
      handle.setPointerCapture(e.pointerId)
      this.drag = e.pointerId
      handle.focus()
    })
    this.on(handle, 'lostpointercapture', () => {
      this.drag = undefined
    })
    this.on(handle, 'pointermove', (e) => {
      if (e.pointerId !== this.drag || !handle.hasPointerCapture(e.pointerId)) return
      const box = this.el.getBoundingClientRect()
      const offset = rtl(this.el) ? box.right - e.clientX : e.clientX - box.left
      const free = this.el.clientWidth - handle.offsetWidth
      if (free > 0) this.resize(((offset - this.el.clientLeft - handle.offsetWidth / 2) / free) * 100)
    })
  }
  resize(value, notify = true) {
    if (this.life.signal.aborted || !Number.isFinite(value)) return
    if (this.size) this.last = this.size
    this.size = Math.round(Math.max(0, Math.min(90, value)))
    this.el.style.setProperty('--mono-pane-size', this.size + 'fr')
    this.el.style.setProperty('--mono-detail-size', 100 - this.size + 'fr')
    this.handle.setAttribute('aria-valuenow', this.size)
    this.handle.setAttribute('aria-valuetext', this.size + '%')
    const primary = this.el.firstElementChild
    if (this.size === 0 && primary.contains(this.el.getRootNode().activeElement)) this.handle.focus()
    primary.inert = this.size === 0
    if (notify) this.emit('resize', { size: this.size })
  }
  disconnect() {
    if (this.drag !== undefined && this.handle.hasPointerCapture(this.drag))
      this.handle.releasePointerCapture(this.drag)
  }
}
