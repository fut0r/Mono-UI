# Mono UI

Framework-independent HTML components, layout, themes, icons and typography by ArabDev. The compiled ZIP includes standalone examples under `examples/components/`. The browser script `js/mono.min.js` initializes declarative controls automatically. In a bundler, import `init` from `@arabdev/mono-ui` and call `const cleanup = init(document)` after mounting controls. Call `cleanup()` before unmounting.

The system uses scoped classes. The core CSS has no runtime dependencies and requests no fonts by itself. Link only the families you use.

```html
<link rel="stylesheet" href="css/mono.css" />
<link rel="stylesheet" href="fonts/roboto/index.css" />
<link rel="stylesheet" href="fonts/noto-sans-arabic/index.css" />
<script src="js/mono.min.js" defer></script>
<article class="mono-app mono-type">
  <h1 class="mono-display-1">City guide</h1>
  <p class="mono-body" lang="ar" dir="rtl">دليل المدينة</p>
  <button class="mono-btn mono-raised" data-mono-press aria-pressed="false">Follow</button>
</article>
```

Download the [1.0.1 tarball](https://mono-ui.arabdev.site/downloads/arabdev-mono-ui-1.0.1.tgz) into your project. Run `npm install ./arabdev-mono-ui-1.0.1.tgz` there, then import the following entry points with a CSS-aware bundler.

```js
import '@arabdev/mono-ui/css'
import '@arabdev/mono-ui/fonts/roboto'
import '@arabdev/mono-ui/fonts/noto-sans-arabic'
import '@arabdev/mono-ui/utilities' // optional
import { createTheme, init } from '@arabdev/mono-ui'
const style = document.createElement('style')
style.textContent = createTheme({ '--mono-font-size': '1.125rem' }, '.reading')
document.head.append(style)
const cleanup = init(document) // Call cleanup() when the page is unmounted.
```

The on-disk file `fonts/catalog.json` lists family slugs, weights, script subsets and licenses. The package exports this file as `@arabdev/mono-ui/catalog.json`. Keep WOFF2 files beside their index.css. The example in `examples/index.html` works from disk. See `THIRD_PARTY_NOTICES.md` and the per-family licenses for attribution. Original Mono UI code is MIT licensed. Distribute third-party fonts and icons with their own notices.
