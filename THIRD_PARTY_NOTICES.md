# Third-party notices

## Documentation icons

The documentation uses [Google Material Icons Classic](https://github.com/google/material-design-icons/tree/10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7/src) from Google, revision 10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7. The source SVG files are unmodified. The documentation builder adds currentColor, accessibility attributes and a CSS class when inlining each SVG. The [Apache 2.0 license](https://mono-ui.arabdev.site/icons/LICENSE) is in the source and at `/icons/LICENSE` on the documentation site. These icons are omitted from the core library.

## Mono Icons

The icon browser and optional distribution include Google Material Icons Classic v145 (1.017) and Palantir @blueprintjs/icons 6.17.0 (16px), both Apache-2.0. The original Glyphicons Halflings font by Jan Kovařík bundled with Bootstrap 3.4.1 is distributed under [Bootstrap’s MIT terms](https://glyphicons.com/old/license.html#old-halflings-bootstrap). Commercial Glyphicons assets are excluded. The font files retain their original bytes. Mono UI namespaces the CSS and exports SVG from Google glyph outlines and Blueprint paths. See packages/icons/NOTICE.md in the source and icons/NOTICE.md in the distribution for credits, sources and changes.

## Documentation tools

The optional documentation editor uses CodeMirror 6 and Lezer. The client ZIP exporter uses fflate. The documentation build bundles their code with esbuild and collects the license text, versions and npm sources of every bundled dependency at /editor-licenses.txt. These dependencies do not ship in the core runtime.

## Typefaces

The normal-style WOFF2 files are unmodified subsets served by the [Google Fonts CSS API](https://developers.google.com/fonts/docs/css2). Mono UI rewrites the stylesheet URLs for local hosting and adds attribution comments. Font versions and copyright statements come from the binaries. The source links below point to the Google Fonts revision used for each license and designer credit.

Keep the license file and attribution with each redistributed family. The licenses are in the individual font folders under `packages/fonts/` in source and `fonts/` in the compiled distribution. The accompanying `sources.json` records the CSS queries, Google Fonts release identifiers, download URLs and SHA-256 checksums. Lato also includes its upstream `FONTLOG.txt`.

| Family and source                                                                                                     | Font version | Designer                                       | License and file                         |
| --------------------------------------------------------------------------------------------------------------------- | ------------ | ---------------------------------------------- | ---------------------------------------- |
| [Roboto](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/roboto)                    | 3.015        | Christian Robertson, ParaType, Font Bureau     | SIL OFL 1.1 · `roboto/OFL.txt`           |
| [Roboto Condensed](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/robotocondensed) | 3.008        | Christian Robertson                            | SIL OFL 1.1 · `roboto-condensed/OFL.txt` |
| [Roboto Slab](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/apache/robotoslab)        | 2.002        | Christian Robertson                            | Apache 2.0 · `roboto-slab/LICENSE.txt`   |
| [Roboto Mono](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/robotomono)           | 3.001        | Christian Robertson                            | SIL OFL 1.1 · `roboto-mono/OFL.txt`      |
| [Open Sans](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/opensans)               | 3.003        | Steve Matteson                                 | SIL OFL 1.1 · `open-sans/OFL.txt`        |
| [Lato](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/lato)                        | 1.104        | Łukasz Dziedzic                                | SIL OFL 1.1 · `lato/OFL.txt`             |
| [Source Sans 3](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/sourcesans3)        | 3.052        | Paul D. Hunt                                   | SIL OFL 1.1 · `source-sans-3/OFL.txt`    |
| [Noto Sans](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/notosans)               | 2.015        | Google                                         | SIL OFL 1.1 · `noto-sans/OFL.txt`        |
| [Noto Sans Arabic](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/notosansarabic)  | 2.012        | Google                                         | SIL OFL 1.1 · `noto-sans-arabic/OFL.txt` |
| [Special Elite](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/apache/specialelite)    | 1.001        | Astigmatic                                     | Apache 2.0 · `special-elite/LICENSE.txt` |
| [Alexandria](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/alexandria)            | 5.100        | Mohamed Gaber, Julieta Ulanovsky               | SIL OFL 1.1 · `alexandria/OFL.txt`       |
| [Tajawal](https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/tajawal)                  | 1.700        | Boutros Fonts, Mourad Boutros, Soulaf Khalifeh | SIL OFL 1.1 · `tajawal/OFL.txt`          |

### Font copyright notices

- **Roboto** — Copyright 2011 The Roboto Project Authors (https://github.com/googlefonts/roboto-classic)
- **Roboto Condensed** — Copyright 2011 Google Inc. All Rights Reserved.
- **Roboto Slab** — Copyright 2018 The Roboto Slab Project Authors (https://github.com/googlefonts/robotoslab)
- **Roboto Mono** — Copyright 2015 The Roboto Mono Project Authors (https://github.com/googlefonts/robotomono)
- **Open Sans** — Copyright 2020 The Open Sans Project Authors (https://github.com/googlefonts/opensans)
- **Lato** — Copyright (c) 2010-2011 by tyPoland Lukasz Dziedzic with Reserved Font Name "Lato". Licensed under the SIL Open Font License, Version 1.1.
- **Source Sans 3** — © 2023 Adobe (http://www.adobe.com/), with Reserved Font Name ‘Source’
- **Noto Sans** — Copyright 2022 The Noto Project Authors (https://github.com/notofonts/latin-greek-cyrillic)
- **Noto Sans Arabic** — Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic)
- **Special Elite** — Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI). All rights reserved. Available under the Apache 2.0 licence. http://www.apache.org/licenses/LICENSE-2.0.html
- **Alexandria** — Copyright 2022 The Alexandria Project Authors (https://github.com/Gue3bara/Alexandria)
- **Tajawal** — (c) 2017 by Boutros International. All rights reserved.
