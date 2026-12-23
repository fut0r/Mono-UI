<img src="apps/docs/mark.svg" width="64" height="64" alt="">

# Mono UI · 1.0.2

[![GitHub Actions](https://github.com/fut0r/Mono-UI/actions/workflows/ci.yml/badge.svg)](https://github.com/fut0r/Mono-UI/actions/workflows/ci.yml)
[![npm Version](https://img.shields.io/npm/v/@arabdev/mono-ui?color=455A64)](https://www.npmjs.com/package/@arabdev/mono-ui)
[![MIT License](https://img.shields.io/badge/license-MIT-455A64)](LICENSE)
[![Documentation](https://img.shields.io/badge/docs-mono--ui.arabdev.site-455A64)](https://mono-ui.arabdev.site/overview/)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-455A64?logo=javascript&logoColor=white)](https://mono-ui.arabdev.site/api/)
[![Dependencies](https://img.shields.io/badge/runtime_dependencies-zero-455A64)](package.json)
[![RTL Support](https://img.shields.io/badge/direction-LTR%20%7C%20RTL-455A64)](https://mono-ui.arabdev.site/ar/)
[![npm Downloads](https://img.shields.io/npm/dm/@arabdev/mono-ui?color=455A64)](https://www.npmjs.com/package/@arabdev/mono-ui)
[![GitHub Stars](https://img.shields.io/github/stars/fut0r/Mono-UI?color=455A64)](https://github.com/fut0r/Mono-UI/stargazers)
[![Contributions](https://img.shields.io/badge/contributions-welcome-455A64)](CONTRIBUTING.md)

[Documentation](https://mono-ui.arabdev.site/) · [Arabic documentation](https://mono-ui.arabdev.site/ar/) · [Downloads](https://mono-ui.arabdev.site/downloads/) · [GitHub](https://github.com/fut0r/Mono-UI) · [npm](https://www.npmjs.com/package/@arabdev/mono-ui)

Mono UI is an MIT-licensed HTML, CSS and JavaScript library by ArabDev. Build interfaces from scoped components, a responsive grid, theme tokens and optional icon and font collections. The stable release includes an English and Arabic documentation site, editable examples and a theme builder.

Version 1.0.2 adds a CSS entry point for each of the 74 component guides. It also improves keyboard navigation in trees, keeps searchable selects in sync with native controls, and adds downloadable projects to the [lessons](https://mono-ui.arabdev.site/learn/).

![Mono UI home page](tests/visual/home.png)

## Start locally

Use Node.js 22.12+ or 24. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the local guide](http://127.0.0.1:4173/), [Arabic documentation](http://127.0.0.1:4173/ar/), [components](http://127.0.0.1:4173/components/), [fonts](http://127.0.0.1:4173/typography/), [Playground](http://127.0.0.1:4173/playground/) or [Mono Studio](http://127.0.0.1:4173/studio/). The development command builds static files once. To pick up source edits, run `npm run build` again. Use `npm run preview` to serve an existing build.

[What changed in each release](CHANGELOG.md) · [GitHub releases](https://github.com/fut0r/Mono-UI/releases)

## Install

Install [Mono UI 1.0.2 from npm](https://www.npmjs.com/package/@arabdev/mono-ui/v/1.0.2).

```sh
npm install @arabdev/mono-ui@1.0.2
```

For plain HTML, use either [jsDelivr](https://cdn.jsdelivr.net/npm/@arabdev/mono-ui@1.0.2/css/mono.min.css) or [UNPKG](https://unpkg.com/@arabdev/mono-ui@1.0.2/css/mono.min.css). Load the stylesheet and browser script from the same version.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@arabdev/mono-ui@1.0.2/css/mono.min.css" />
<script src="https://cdn.jsdelivr.net/npm/@arabdev/mono-ui@1.0.2/js/mono.min.js" defer></script>
```

### Offline installation

For **1.0.2**, save the [npm tarball](https://github.com/fut0r/Mono-UI/releases/download/v1.0.2/arabdev-mono-ui-1.0.2.tgz) in your application directory. If you built the project locally, copy it from `release/`. Install the archive directly.

```sh
npm install ./arabdev-mono-ui-1.0.2.tgz
```

### Self-hosted files

Extract the [1.0.2 compiled ZIP](https://github.com/fut0r/Mono-UI/releases/download/v1.0.2/mono-ui-1.0.2.zip). Use the following links from an HTML file beside `css/`, `fonts/` and `js/`.

```html
<link rel="stylesheet" href="css/mono.css" />
<link rel="stylesheet" href="fonts/roboto/index.css" />
<link rel="stylesheet" href="fonts/tajawal/index.css" />
<style>
  .guide {
    --mono-font-arabic: 'Tajawal', Arial, sans-serif;
  }
</style>
<script defer src="js/mono.min.js"></script>
<main class="mono-app mono-type guide" data-mono-theme="classic">
  <h1 class="mono-display-1">Train departures</h1>
  <p class="mono-body" lang="ar" dir="rtl">يغادر القطار في الثامنة صباحًا.</p>
  <button class="mono-btn mono-raised" data-mono-press aria-pressed="false">Follow</button>
</main>
```

For a single family, extract the corresponding `site/downloads/<slug>.zip` instead. It creates `fonts/<slug>/` with a stylesheet, local WOFF2 subsets and the original license. Each family works independently of Mono UI. Keep the files together.

### Module imports

Both versions support these imports in a bundler that handles CSS and WOFF2 files.

```js
import '@arabdev/mono-ui/css'
import '@arabdev/mono-ui/fonts/roboto'
import '@arabdev/mono-ui/fonts/alexandria'
import '@arabdev/mono-ui/utilities'
import { createTheme, families, init } from '@arabdev/mono-ui'

const style = document.createElement('style')
style.textContent = createTheme(
  {
    '--mono-font-arabic': families.alexandria,
    '--mono-title-size': '1.375rem',
    '--mono-line-height': 1.6,
  },
  '.guide',
)
document.head.append(style)
const cleanup = init(document) // Call cleanup() before unmounting.
```

The tarball includes all twelve families. Importing a family emits that family's files. The browser fetches the necessary weights and subsets using `unicode-range`. The CSS core and utility layer have no automatic font imports or mandatory runtime dependencies. The included example works directly from disk.

### Individual component styles in 1.0.2

For a page that only needs a button and a card, replace the `@arabdev/mono-ui/css` import with these three lines. Keep your font imports and JavaScript initialization.

```js
import '@arabdev/mono-ui/foundation'
import '@arabdev/mono-ui/components/button'
import '@arabdev/mono-ui/components/card'
```

Load the foundation once. Use the final segment of each [component guide](https://mono-ui.arabdev.site/components/) URL as the import name. For instance, `components/searchable-select` includes its field, search input and list of options. Import separate controls that you compose together, such as a button that opens a dialog. Add `@arabdev/mono-ui/layout` if your page uses the grid or layout helpers.

All eight group imports remain available under `@arabdev/mono-ui/components/` in 1.0.2. Choose from `actions`, `forms`, `navigation`, `surfaces`, `overlays`, `feedback`, `data` and `professional`. In the 1.0.2 ZIP, `css/components/` contains the individual and group stylesheets, minified files and source maps.

## API and source

- The browser script exposes `MonoUI` and initializes controls on page load. ES modules expose `init`, `dispose` and individual controllers for dialogs, menus, tabs, trees, tables and more. See the [JavaScript guide](https://mono-ui.arabdev.site/api/) for lifecycle and events.
- `setTheme(element, theme, density)` scopes presets to a container. Choose classic, professional, minimal, dark or contrast and compact, standard or comfortable. `createTheme(overrides, selector)` validates the property names and values and returns CSS. A selector can be `:root`, a single class or an ID. Hand-author more complex CSS in an unlayered stylesheet.
- `packages/core/src/` generates `css/mono.css`, component and group stylesheets, and optional utilities. Base text, 12 roles and 125 tokens including 19 component defaults use the `mono-` and `--mono-` namespaces. Reading aliases on the consuming element keeps overrides local. A declaration on a role overrides its inherited base. No global reset is applied.
- `packages/icons/` contains three optional collections. Import `@arabdev/mono-ui/icons/material`, `/icons/blueprint` or `/icons/glyphicons` under the same package name. Each collection has its own notice.
- `packages/fonts/catalog.json` lists exact names, slugs, weights, subsets and credits. `sources.json` records original download URLs and SHA-256 digests. Face names and supported weights refer to the CSS API. Styles are upright only.
- `apps/docs/` contains the HTML generator, controls, examples and Studio. Sample text stays in the browser. Studio imports and exports a validated settings object. Put its CSS file beside the extracted `css/` and `fonts/` directories. The theme imports its own dependencies.
- `examples/index.html` uses the production CSS and fonts. `tests/` covers the core, real package installs, examples and browsers.

## Build and checks

```sh
npx playwright install chromium firefox webkit
npm test
npm audit
```

`npm test` builds the release, runs Vitest, verifies the offline font lock, installs the tarball into an isolated offline consumer, bundles each family, checks the archives and runs Playwright. `npm run test:browser` reuses the local site on port 4173 when available. The Windows Chromium visual checks compare the library, Arabic dark mode, Studio and phone layouts against [reviewed screenshots](tests/visual/). Other platforms still run the reflow and interaction suites. The browser matrix covers current Playwright Chromium, Firefox and WebKit engines, adjustable text size, six viewport widths from 320 to 1920, bidi content, keyboard interaction and automated axe scans. These checks do not certify WCAG compliance or replace testing on physical phones and Safari.

See [Contributing](CONTRIBUTING.md) for the component checklist and design review process. With the preview running, use `node tools/measure.mjs` to measure interaction, layout and initialization costs. Emulated device and network results depend on the machine running the script. Run `npm run archive:site` after a successful build to produce a standalone static website ZIP.

The normal build uses the vendored fonts. To refresh the collection intentionally, review the pinned Google Fonts revision in `tools/fonts/update.py` and run `uv run tools/fonts/update.py`. Review all changed binaries, license files, catalog entries and attribution in [the notices](THIRD_PARTY_NOTICES.md). Run `node tools/fonts/verify.mjs` and the full test suite before packaging.

## Release status

`npm run build` regenerates only the output directories `dist/`, `site/` and `release/`. Keep local files outside them. The release contains a compiled ZIP, source ZIP, npm tarball, compressed sizes and SHA-256 checksums. Host `site/` at the domain root with directory indexes, WOFF2 MIME support and `404.html` for missing paths. The default documentation origin is `https://mono-ui.arabdev.site`. Override `MONO_UI_ORIGIN` only for another HTTPS origin. The sitemap, alternate links and social previews use that origin.

To preserve earlier downloads after building, run `node tools/retain-downloads.mjs <release-1.0.0-directory> <release-1.0.1-directory>`. Supply the original archive directories in that order. The script verifies SHA-256 digests before copying the old archives and their versioned checksum lists to `site/downloads/`. Use `npm run archive:site` to verify the static site archive.

Registry and CDN examples follow the verified version in `apps/docs/distribution.js`. Check the registry and both CDNs before changing that pin. To update the documentation without altering the release archives, run `npm run build:docs` on a matching local build, then `npm run archive:site -- --docs`. Use `node tools/check-deployment.mjs` to verify deployed HTTPS routes, headers, previews and file hashes against that build.

MIT covers Mono UI’s original code and documentation. Fonts and icons retain their respective terms. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [reference decisions](DEVELOPMENT_REFERENCES.md).
