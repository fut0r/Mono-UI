import { init } from './ui/index.js'
export * from './main.js'
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', () => init(document), { once: true })
  else queueMicrotask(() => init(document))
}
