# Mono UI · 1.0.2

[Documentation](https://mono-ui.arabdev.site/) · [العربية](https://mono-ui.arabdev.site/ar/) · [GitHub](https://github.com/fut0r/Mono-UI) · [npm](https://www.npmjs.com/package/@arabdev/mono-ui)

Framework-independent HTML components, layout, themes, icons and typography by ArabDev. The compiled ZIP includes standalone examples under `examples/components/`. The browser script `js/mono.min.js` initializes declarative controls automatically. In a bundler, import `init` from `@arabdev/mono-ui` and call `const cleanup = init(document)` after mounting controls. Call `cleanup()` before unmounting.

## Plain HTML

Extract the [1.0.2 ZIP](https://github.com/fut0r/Mono-UI/releases/download/v1.0.2/mono-ui-1.0.2.zip). Save this example beside its `css/`, `fonts/` and `js/` folders. The core CSS uses scoped classes, has no runtime dependencies and requests no fonts by itself. Link only the families you use.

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

## Install with npm

Install [Mono UI 1.0.2 from npm](https://www.npmjs.com/package/@arabdev/mono-ui/v/1.0.2).

```sh
npm install @arabdev/mono-ui@1.0.2
```

For offline installation, save the [1.0.2 tarball](https://github.com/fut0r/Mono-UI/releases/download/v1.0.2/arabdev-mono-ui-1.0.2.tgz) in your project and run

```sh
npm install ./arabdev-mono-ui-1.0.2.tgz
```

Use these imports with a bundler that handles CSS and WOFF2 files.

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

## Individual component styles

Starting with 1.0.2, all 74 [component guides](https://mono-ui.arabdev.site/components/) have matching CSS imports. For a button inside a card, replace the full `@arabdev/mono-ui/css` import with

```js
import '@arabdev/mono-ui/foundation'
import '@arabdev/mono-ui/components/button'
import '@arabdev/mono-ui/components/card'
```

Load the foundation once. Use the final segment of the guide URL after `components/`. A component includes its internal parts, so `@arabdev/mono-ui/components/searchable-select` includes the search input and list of options. Import each separate control you add, such as a button that opens a dialog. Add `@arabdev/mono-ui/layout` for the grid and layout helpers. The eight group imports, including `@arabdev/mono-ui/components/actions`, remain available.

For self-hosted pages, load `css/foundation.min.css`, then the matching stylesheets from `css/components/`, such as `button.min.css` and `card.min.css`. The compiled ZIP also includes readable CSS and source maps.

## Fonts and licenses

The on-disk file `fonts/catalog.json` lists family slugs, weights, script subsets and licenses. The package exports this file as `@arabdev/mono-ui/catalog.json`. Keep WOFF2 files beside their index.css. The example in `examples/index.html` works from disk. See `THIRD_PARTY_NOTICES.md` and the per-family licenses for attribution. Original Mono UI code is MIT licensed. Distribute third-party fonts and icons with their own notices.
