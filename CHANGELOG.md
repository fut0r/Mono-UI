# Changelog

- [1.0.2](https://github.com/fut0r/Mono-UI/releases/tag/v1.0.2) · Per-component styles for all 74 controls, fixes for searchable selects and trees, and eight runnable lesson projects.
- [1.0.1](https://github.com/fut0r/Mono-UI/releases/tag/v1.0.1) · Project desk, table variants, improved menus, theme configuration migration and the first stable npm release.
- [1.0.0](https://github.com/fut0r/Mono-UI/releases/tag/v1.0.0) · First stable HTML, CSS and JavaScript release with five themes, three densities and a bilingual documentation site.

## 1.0.2 · 22 December 2026

- Published [1.0.2 on npm](https://www.npmjs.com/package/@arabdev/mono-ui/v/1.0.2) on 23 December. Verified both CDNs and updated the English and Arabic install instructions.
- Added individual CSS entry points for 74 components. Existing group imports continue to work.
- Fixed visibility, focus order and restoration of searchable selects. Tree items keep their names when expanded. Updated keyboard guidance for nested menus.
- Added downloadable English and Arabic projects for plain HTML, React, Vue and Svelte, with build and deployment instructions.
- Redesigned the homepage with a rotating Mono mark, the interactive project desk under Live demo, a motion control for the raised hands and links to the MIT license, repository and tools.
- Separated the verified npm and CDN version from the newest local downloads. Added checks for npm, jsDelivr and UNPKG before changing published examples.

## 1.0.1 · 22 December 2026

- Added the bilingual project desk, striped tables, sticky headers, keyboard navigation improvements and separate icon downloads. Theme Studio reads v1 settings and exports v2.
- Improved English and Arabic installation guidance and template descriptions.
- Fixed the release source link in light and dark themes. Sandbox examples move focus when opened.
- Updated the package guide, token count, favicon and deployment checks.

## 1.0.1-rc.1

This local release candidate retains the published 1.0.0 downloads separately.

- The bilingual homepage uses sortable task rows, an action menu, density controls and a scoped theme.
- Professional controls have tighter spacing, clearer state indicators and configurable borders. New table modifiers support stripes, borders and sticky headers.
- Improved menu ownership, searchable options, nested commands, keyboard handling and scoped component tokens.
- Added bilingual component recipes, lesson checks, editor feedback, editable font pairs and modular icon downloads.
- Theme Studio reads v1 configurations and exports v2. Use the current Studio to import v2. Typography Studio retains its own v1 format.
- Added a favicon fallback and pinned formatting and static analysis tools. The default documentation origin is now the verified custom domain.

## 1.0.0 · 21 December 2026

First stable release of the HTML, CSS and JavaScript toolkit. Public classes, entry points, data attributes, events and tokens follow the [API policy](CONTRIBUTING.md).

- Added keyboard and touch sizing controls to resizable panels and improved focus in nested split panes. The tree view supports a single selection. The command palette handles text composition and hidden commands.
- Preserved accessible names during table sorting and added validation and zoom feedback. Each standalone example now has a named heading.
- Combined repeated ripple redraws within one animation frame. Activation events and pressed state still update synchronously.
- Fixed CSS source map paths. Stable ZIP builds use sorted entries and fixed timestamps. Installation checks validate the packaged assets and source maps.
- Download the archive or the package tarball from the documentation site. The registry release is separate.

## 1.0.0-rc.2

- MIT now covers the original Mono UI source and documentation.
- Added components, accessible interaction controllers, five themes, three density choices, responsive layout and utility styles.
- Added three optional icon collections, thirteen runnable application templates and a sandboxed editor.
- Added English and Arabic guides, twenty lessons, component references and custom builds in Studio.
- Moved the font library to /typography/. Existing links with a family query on the home page redirect there.
- Both packages and docs use a build generated from the same source. This is a local release candidate.

## 1.0.0-rc.1

The local typography preview introduced twelve font families, design tokens, CSS utilities and the typography editor.
