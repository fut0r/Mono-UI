# Mono UI development references

## Visual decisions

The brief assigns 60% of the influence to Material Design 1, 25% to Blueprint, 10% to Bootstrap and 5% to Material-UI 4. These proportions describe design priorities. The library implements its own rules.

| Reference reviewed | Decision |
| --- | --- |
| [Material 1 typography](https://m1.material.io/style/typography.html), [metrics](https://m1.material.io/layout/metrics-keylines.html), [color](https://m1.material.io/style/color.html) and [elevation](https://m1.material.io/material-design/elevation-shadows.html) | Roboto, indigo 500, restrained paper elevation, a 64px desktop bar and a 4px spacing grid. The reading role uses 1rem for documentation. |
| [Bidirectionality](https://m1.material.io/usability/bidirectionality.html), [tabs](https://m1.material.io/components/tabs.html), [text fields](https://m1.material.io/components/text-fields.html), [sliders](https://m1.material.io/components/sliders.html) and [buttons](https://m1.material.io/components/buttons.html) | Natural Arabic tracking, additional leading, semantic direction, labelled controls and short focus and hover feedback. The section links navigate to real pages. |
| [Material Design Lite 1.x typography](https://github.com/google/material-design-lite/blob/mdl-1.x/src/typography/_typography.scss) | Named display roles, scoped to classes so other content retains its own styles. |
| [Blueprint Core 6.25.1](https://www.npmjs.com/package/@blueprintjs/core/v/6.25.1), [releases](https://github.com/palantir/blueprint/releases), [input group](https://github.com/palantir/blueprint/blob/develop/packages/core/src/components/forms/_input-group.scss) and [variables](https://github.com/palantir/blueprint/blob/develop/packages/core/src/common/_variables.scss) | The npm registry's latest stable tag was 6.25.1 at implementation. Compact controls, aligned labels, precise borders and dark surfaces. Source links on develop are moving references. |
| [Bootstrap 3.4 CSS](https://getbootstrap.com/docs/3.4/css/) and [Material-UI 4 typography](https://v4.mui.com/customization/typography/) | Descriptive utility classes and installation examples inspired by Bootstrap 3.4.1. Root-relative sizes, fluid roles and local theme overrides inspired by Material-UI 4.12.4. |

## Fonts and notices

The [Google Fonts repository](https://github.com/google/fonts) provides the family metadata and licenses. The [CSS2 API](https://developers.google.com/fonts/docs/css2) supplies the final WOFF2 subsets and ranges. Files are served locally without conversion. Original bytes, including reserve-name language, accompany the assets. See [family-specific notices](THIRD_PARTY_NOTICES.md) and [source lock](packages/fonts/sources.json). Special Elite is reserved for a deliberate specimen or an optional note. The default UI stays in Roboto.

Both [Alexandria](https://github.com/google/fonts/blob/main/ofl/alexandria/OFL.txt) and [Tajawal](https://github.com/google/fonts/blob/main/ofl/tajawal/OFL.txt) use the SIL Open Font License 1.1. The CSS API supplies Tajawal as seven static weights. It maps its ExtraLight file to 200 despite an internal OS/2 value of 275. Lato Hairline similarly maps 250 to 100. Verification checks these exact exceptions.

The [Material Icons guide](https://developers.google.com/fonts/docs/material_icons) and [icon source](https://github.com/google/material-design-icons) inform inline SVG delivery on the docs site. The icons use Apache 2.0. Icon styles and assets are optional, separate imports.

## Engineering and accessibility

- [MDN font-display](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/font-display) and [unicode-range](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/unicode-range) inform the swap policy and script-specific loading. The gallery registers new faces as cards approach the viewport.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [ARIA dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [native modal dialogs](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) inform the focus, Escape, contrast and reflow checks. The documentation follows the [Google developer style guide](https://developers.google.com/style).
- [Lightning CSS](https://lightningcss.dev/docs.html) minifies the generated styles, [esbuild](https://esbuild.github.io/api/) bundles the optional ESM and global helper, and [npm pack](https://docs.npmjs.com/cli/v11/commands/npm-pack/) creates the local consumer tarball. Tool versions are pinned in package-lock.json.

## Components, layouts and interaction

- [Material buttons](https://m1.material.io/components/buttons.html), [cards](https://m1.material.io/components/cards.html), [dialogs](https://m1.material.io/components/dialogs.html), [drawers](https://m1.material.io/patterns/navigation-drawer.html), [responsive UI](https://m1.material.io/layout/responsive-ui.html) and [motion](https://m1.material.io/motion/material-motion.html) informed sizing, radii, elevation, the app bar and interaction timing.
- [Blueprint core](https://blueprintjs.com/docs/#core) 6.25.1 informed compact inputs, toolbars, panels, table controls and keyboard interaction. For source and license details on [Blueprint Icons](https://www.npmjs.com/package/@blueprintjs/icons/v/6.17.0), see [icon notices](packages/icons/NOTICE.md).
- Bootstrap 3.4.1 [getting started](https://getbootstrap.com/docs/3.4/getting-started/), [components](https://getbootstrap.com/docs/3.4/components/), [behavior](https://getbootstrap.com/docs/3.4/javascript/) and [custom builds](https://getbootstrap.com/docs/3.4/customize/) influenced markup and selective imports. [Halflings terms](https://glyphicons.com/old/license.html#old-halflings-bootstrap) apply to the original Bootstrap font.
- Material-UI 4.12.4 [themes](https://v4.mui.com/customization/theming/), [palette](https://v4.mui.com/customization/palette/), [spacing](https://v4.mui.com/customization/spacing/), [component overrides](https://v4.mui.com/customization/components/) and [templates](https://v4.mui.com/getting-started/templates/) informed Studio and example projects.
- [ARIA practices](https://www.w3.org/WAI/ARIA/apg/patterns/) for menus, trees, tabs, comboboxes, tooltips and splitters guided keyboard behavior. [Design Tokens Format](https://www.designtokens.org/tr/2025.10/format/) informed naming. Mono UI exports a flat map of CSS variables.

## Documentation and release

- [Diátaxis](https://diataxis.fr/), [Storybook](https://storybook.js.org/docs), [Web Awesome dialogs](https://webawesome.com/docs/components/dialog/), [Starlight overrides](https://starlight.astro.build/guides/overriding-components/) and [Astro MDX](https://docs.astro.build/en/guides/integrations-guide/mdx/) helped separate lessons, references and interactive examples. The static site uses a project-specific generator.
- MDN [sandboxed frames](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) and [content security policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy) inform the editor preview.
- [Playwright accessibility](https://playwright.dev/docs/accessibility-testing), [screenshot comparisons](https://playwright.dev/docs/test-snapshots), [Netlify headers](https://docs.netlify.com/manage/routing/headers/) and [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) inform verification and release workflows.
