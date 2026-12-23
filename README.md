<img src="apps/docs/mark.svg" width="64" height="64" alt="">

# Mono UI · 1.0.1

[Documentation](https://mono-ui.arabdev.site/) · [Arabic documentation](https://mono-ui.arabdev.site/ar/) · [Downloads](https://mono-ui.arabdev.site/downloads/)

Mono UI is an MIT-licensed HTML, CSS and JavaScript library by ArabDev. Build interfaces from scoped components, a responsive grid, theme tokens and optional icon and font collections. The stable release includes an English and Arabic documentation site, editable examples and a theme builder.

![Mono UI home page with an interactive project desk](tests/visual/home.png)

## Start locally

Use Node.js 22.12+ or 24. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the local guide](http://127.0.0.1:4173/), [Arabic documentation](http://127.0.0.1:4173/ar/), [components](http://127.0.0.1:4173/components/), [fonts](http://127.0.0.1:4173/typography/), [Playground](http://127.0.0.1:4173/playground/) or [Mono Studio](http://127.0.0.1:4173/studio/). The development command builds static files once. To pick up source edits, run `npm run build` again. Use `npm run preview` to serve an existing build.

## Install

Extract the compiled release ZIP. Use the following links from an HTML file beside `css/` and `fonts/`.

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

For npm, copy `release/arabdev-mono-ui-1.0.1.tgz` into the consuming project and run `npm install ./arabdev-mono-ui-1.0.1.tgz`. Use a bundler with CSS and font loaders for these imports.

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

## API and source

- The browser script exposes `MonoUI` and initializes controls on page load. ES modules expose `init`, `dispose` and individual controllers for dialogs, menus, tabs, trees, tables and more. See the [JavaScript guide](https://mono-ui.arabdev.site/api/) for lifecycle and events.
- `setTheme(element, theme, density)` scopes presets to a container. Choose classic, professional, minimal, dark or contrast and compact, standard or comfortable. `createTheme(overrides, selector)` validates the property names and values and returns CSS. A selector can be `:root`, a single class or an ID. Hand-author more complex CSS in an unlayered stylesheet.
- `packages/core/src/` generates `css/mono.css`, individual CSS groups, and optional utilities. Base text, 12 roles and 125 tokens including 19 component defaults use the `mono-` and `--mono-` namespaces. Reading aliases on the consuming element keeps overrides local. A declaration on a role overrides its inherited base. No global reset is applied.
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

To preserve published 1.0.0 links on the official site, run `node tools/retain-downloads.mjs <archived-release-directory>` after building. It checks the original three SHA-256 digests before adding the old files and their versioned checksums to `site/downloads/`. Use `npm run archive:site` to verify the static site archive.

The `@arabdev/mono-ui` package is distributed as a downloadable tarball. Public registry publication is a separate step. After deploying the static site, use `node tools/check-deployment.mjs` to verify HTTPS routes, headers, previews and SHA-256 matches against the local build. For manual publication, an authorized ArabDev maintainer can publish the verified release tarball with public access. For automated publication, add the real public repository URL to packages/core/package.json and configure an npm trusted publisher with the corresponding repository and `publish.yml` in the protected `npm` environment. Run the workflow against the verified version tag. Previews use the `next` tag. For Netlify, connect the repository with the included `netlify.toml`, configure the domain in the project, apply the provider’s DNS records and verify HTTPS, direct routes, 404 responses, headers and checksums before linking the hosted downloads.

MIT covers Mono UI’s original code and documentation. Fonts and icons retain their respective terms. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [reference decisions](DEVELOPMENT_REFERENCES.md).
