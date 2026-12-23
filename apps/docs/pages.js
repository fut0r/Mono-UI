import { scale, tokens } from '../../packages/core/src/index.js'
import { escape, snippet, iconButton } from './layout.js'
import { library } from './library.js'

const example = (html, css = '') => `<div class="example">
  <div class="rendered">${html}</div>${css ? snippet(css, 'CSS') : ''}${snippet(html)}
</div>`
const styles = {
  guide: `.guide-ar {
  --mono-font-arabic: "Tajawal", "Noto Sans Arabic", sans-serif;
}`,
  article: `.article {
  --mono-font-heading: "Roboto Slab", Georgia, serif;
  --mono-font-size: 1.125rem;
  --mono-line-height: 1.7;
  --mono-letter-spacing: 0.01em;
  --mono-title-weight: 600;
}`,
  poster: `.poster {
  --mono-display-1-size: clamp(1.5rem, 1rem + 3vw, 3rem);
  --mono-display-1-weight: 300;
  --mono-display-1-spacing: -0.02em;
  --mono-display-1-line-height: 1.25;
}`,
}

function usage() {
  return `<div class="prose">
    <h2>Start with the core</h2>
    <p><a href="/installation/">Install the CSS</a> and link Roboto. Add <code>.mono-type</code> to a container to set the base family, size, weight, spacing and line height. Text roles work on their own, too.</p>
    ${example(`<section class="mono-type">
  <h2 class="mono-title">Project settings</h2>
  <p class="mono-body">Choose who can edit this project.</p>
  <p class="mono-caption">Updated yesterday at 16:20</p>
</section>`)}
    <h2>Override a single section</h2>
    <p>Link <a href="/?family=roboto-slab">Roboto Slab</a> for the heading. Put the overrides on <code>:root</code> to apply them to the whole document, or on a parent to keep them local.</p>
    ${example(
      `<article class="mono-type article">
  <h2 class="mono-title">A walk through Cairo</h2>
  <p class="mono-body">Start at the museum and follow the river south.</p>
</article>`,
      styles.article,
    )}
    <h2>Responsive typography</h2>
    <p>Resize this window to see the heading scale. The lower and upper bounds use rem to respect the reader’s text size. Replace the clamp with a single rem value to disable fluid sizing.</p>
    ${example('<h2 class="mono-display-1 poster">Weekend departures</h2>', styles.poster)}
    <h2>Arabic and mixed scripts</h2>
    <p>Load Noto Sans Arabic alongside Roboto. Mark the language and direction explicitly. Mono UI allows more vertical space for Arabic and restores natural letter spacing. Use <code>bdi</code> to isolate a mixed-direction identifier.</p>
    ${example(`<section class="mono-type" lang="ar" dir="rtl">
  <h2 class="mono-title">تفاصيل الرحلة</h2>
  <p class="mono-body">تغادر الرحلة <bdi>MS 985</bdi> من القاهرة في الساعة ٨ صباحًا.</p>
  <p class="mono-body" lang="en" dir="ltr">Departure from Cairo at 8 am.</p>
</section>`)}
    <p>To switch a whole section to <a href="/?family=tajawal">Tajawal</a> or <a href="/?family=alexandria">Alexandria</a>, link the family and override the Arabic token on its parent.</p>
    ${example('<p class="mono-body guide-ar" lang="ar" dir="rtl">أوقات الزيارة من التاسعة صباحًا إلى الخامسة مساءً.</p>', styles.guide)}
    <h2>Take the theme into your project</h2>
    <p>Open a family in <a href="/studio/">Mono Studio</a>, edit the preview and download its CSS. Place <code>mono.theme.css</code> beside the <code>css</code> and <code>fonts</code> folders and link that file in your document. The theme includes the imports it needs. Save the Studio JSON separately to reopen your settings.</p>
    ${snippet('<link rel="stylesheet" href="mono.theme.css">')}
  </div>`
}

function scalePage() {
  return `<p class="intro">The size column shows the current computed size. Resize the window to see how the display and headline styles adapt.</p>
    <div class="scale-table">${scale
      .map(
        (role) =>
          `<div><div><code>.mono-${role.slug}</code><span class="metrics"></span></div>
        <span class="mono-${role.slug}" data-scale>${role.label}</span></div>`,
      )
      .join('')}</div>
    <div class="prose"><h2>Choose a role</h2><p>A visual role doesn’t change document structure. Keep headings in semantic order and apply the class that suits their context. Use a caption for secondary information and body text for instructions.</p>
    ${example('<h2 class="mono-headline">Delivery address</h2>')}
    <p><a href="/tokens/">Inspect the scale tokens</a> or <a href="/studio/">adjust the sizes in Studio</a>.</p></div>`
}

const pairs = [
  [
    'Editorial',
    'roboto-slab',
    'roboto',
    'The slab serif gives a headline structure. Roboto keeps the body light and easy to scan.',
    'The library after hours',
    'The last readers leave at eight. Upstairs, the archive team is just getting started.',
  ],
  [
    'Developer tools',
    'source-sans-3',
    'roboto-mono',
    'Keep the interface in Source Sans 3 and reserve fixed-width characters for commands and output.',
    'Start a local server',
    'python -m http.server 8000',
  ],
  [
    'Compact interfaces',
    'roboto-condensed',
    'open-sans',
    'Use the narrow face for short panel titles and give instructions more open letterforms.',
    'Notification preferences',
    'Send a summary of the day’s activity at 6 pm.',
  ],
  [
    'Arabic reading',
    'alexandria',
    'tajawal',
    'Use Alexandria for a distinct headline and Tajawal for the supporting text. Mark both elements as Arabic to preserve natural tracking.',
    'مدن على البحر',
    'من الإسكندرية إلى بيروت، تتبدّل ملامح الساحل ويبقى البحر رفيق الطريق.',
  ],
  [
    'Bilingual navigation',
    'noto-sans',
    'noto-sans-arabic',
    'Match the weight across scripts. Give Arabic marks room with the language-aware line height.',
    'Departures from Cairo',
    'الرحلات المغادرة من القاهرة',
  ],
]
function pairings(catalog) {
  const name = (slug) => catalog.find((font) => font.slug === slug).name
  return `<div class="prose"><p class="intro">Link both families and the optional <a href="/utilities/">utilities stylesheet</a> for each pairing.</p>${pairs
    .map(
      ([label, heading, body, advice, head, text]) =>
        `<h2>${label}</h2><p><a href="/?family=${heading}">${name(heading)}</a> + <a href="/?family=${body}">${name(body)}</a></p><p>${advice}</p>
    ${example(`<h3 class="mono-display-1 mono-font-${heading}"${heading === 'alexandria' ? ' lang="ar" dir="rtl"' : ''}>${head}</h3>
<p class="mono-body mono-font-${body}"${['noto-sans-arabic', 'tajawal'].includes(body) ? ' lang="ar" dir="rtl"' : ''}>${text}</p>`)}`,
    )
    .join('')}</div>`
}

function install(release) {
  return `<div class="prose"><h2>Use plain HTML</h2>
    <p>Extract the <a download href="/downloads/${release}.zip">compiled ZIP</a> beside your page. Keep only the family folders you use, including their licenses. Paths in each stylesheet are relative to its WOFF2 files.</p>
    ${snippet(`<link rel="stylesheet" href="css/mono.css">
<link rel="stylesheet" href="fonts/roboto/index.css">
<link rel="stylesheet" href="fonts/noto-sans-arabic/index.css">`)}
    ${example(`<article class="mono-type">
  <h1 class="mono-display-1">City guide</h1>
  <p class="mono-body" lang="ar" dir="rtl">دليل المدينة</p>
</article>`)}
    <p><a href="/examples/">Open the complete HTML example</a>. The same file ships in the ZIP.</p>
    <h2>Use a single family</h2>
    <p>Select a download icon in the <a href="/typography/">font library</a> to get just one family. Extract the archive and link its <code>index.css</code>. The browser requests a subset when it encounters matching text. The core has no font imports or external requests.</p>
    ${snippet('<link rel="stylesheet" href="fonts/roboto/index.css">')}
    ${snippet('body { font-family: "Roboto", Arial, sans-serif; }', 'CSS')}
    <h2>Install the local npm package</h2>
    <p>Download the <a href="/downloads/arabdev-${release}.tgz" download>tarball</a> into your project. Install the downloaded file from the project directory.</p>
    ${snippet(`npm install ./arabdev-${release}.tgz`, 'Shell')}
    <p>With a bundler that handles CSS and WOFF2, import the core and each family you need. The tarball contains all twelve families. Imports determine which assets go into your build.</p>
    ${snippet(
      `import "@arabdev/mono-ui/css";
import "@arabdev/mono-ui/fonts/roboto";
import "@arabdev/mono-ui/fonts/noto-sans-arabic";
import "@arabdev/mono-ui/utilities"; // optional`,
      'JS',
    )}
    <h2>Font loading</h2>
    <p>Each face uses <code>font-display: swap</code> and a Unicode range. The browser can show a fallback while it loads the matching face. Keep your fallback stack close to the intended font, and preload only the subset you know the opening screen will use.</p></div>`
}

function tokenPage() {
  return `<div class="prose">
    <p>Override a base property or adjust a single role. The cascade layers run in order from <code>mono.tokens</code> to <code>mono.themes</code> to <code>mono.typography</code> to <code>mono.layout</code> to <code>mono.components</code> to <code>mono.utilities</code>. Ordinary unlayered CSS wins over these layers.</p>
    <h2>All design tokens</h2>
    <p>The defaults below come from <a href="/tokens.json" download>tokens.json</a>. Aliases resolve on each element, so they follow the closest scoped override.</p>
    <label class="filter">Filter tokens <input type="search" id="filter" placeholder="e.g. headline"></label>
    <dl class="tokens">${Object.entries(tokens)
      .map(([key, value]) => `<div><dt>${key}</dt><dd>${escape(value)}</dd></div>`)
      .join('')}</dl>
    <p id="no-tokens" hidden>No matching tokens.</p>
    <h2>Generate CSS from JavaScript</h2>
    <p>Import the ESM entry point or load <code>js/mono.js</code> for the <code>MonoUI</code> global. The helper returns CSS as text for a build or a local style element. It accepts known token keys, CSS values and a single class, ID or <code>:root</code> selector. Invalid entries throw a TypeError.</p>
    ${snippet(
      `import { createTheme, families } from "@arabdev/mono-ui";
const css = createTheme({
  "--mono-font-heading": families["roboto-slab"],
  "--mono-font-size": "1.125rem"
}, ".reading");
const style = document.createElement("style");
style.textContent = css;
document.head.append(style);`,
      'JS',
    )}
    <p>Include the core and Roboto Slab stylesheet, then apply <code>reading</code> and <code>mono-type</code> to the article. The <code>scale</code> and <code>tokens</code> exports contain the role definitions and default properties.</p></div>`
}

function utilityPage() {
  return `<div class="prose"><p>Include the utility stylesheet alongside the core to apply a single property without changing a role. Family classes select a stack. Link the matching font separately.</p>
    ${snippet(`<link rel="stylesheet" href="css/utilities.css">
<link rel="stylesheet" href="fonts/roboto-mono/index.css">`)}
    ${example(`<p class="mono-body mono-weight-700">Inventory</p>
<p class="mono-font-roboto-mono mono-text-end">A-0842</p>`)}
    <h2>Utility classes</h2>
    <dl class="tokens">${[
      ['.mono-font-{slug}', 'Use a slug from fonts/catalog.json, such as roboto-mono.'],
      [
        '.mono-weight-100 … .mono-weight-900',
        'Use steps of 100. Choose a supported weight in the family.',
      ],
      [
        '.mono-text-start, .mono-text-center, .mono-text-end',
        'Align relative to the reading direction.',
      ],
      ['.mono-uppercase, .mono-lowercase, .mono-normal-case', 'Change the case of cased scripts.'],
      ['.mono-tabular', 'Use tabular numerals if available.'],
      ['.mono-wrap, .mono-truncate', 'Allow long words to break or show an ellipsis on one line.'],
      ['.mono-sr-only', 'Visually hide accessible text until focused or active.'],
    ]
      .map(([term, definition]) => `<div><dt>${term}</dt><dd>${definition}</dd></div>`)
      .join('')}</dl></div>`
}

function licenses(catalog) {
  return `<div class="prose"><p>Keep the original notice and license file with every family you distribute. Mono UI bundles unmodified, upright WOFF2 subsets served by Google Fonts. The stylesheet paths point to the local copies.</p>
    <p><a href="/THIRD_PARTY_NOTICES.md">Third-party notices</a> · <a href="/fonts/sources.json">Sources and checksums</a> · <a href="/LICENSE">MIT license</a></p>
    ${catalog.map(({ name, slug, version, attribution, source, license, licenseFile }) => `<section class="license"><h2>${name} <small>${version}</small></h2><p>${escape(attribution)}</p><a href="/fonts/${slug}/${licenseFile}">${license}</a> · <a href="${source}">Source</a>${slug === 'lato' ? ' · <a href="/fonts/lato/FONTLOG.txt">Font log</a>' : ''}</section>`).join('')}
    <section class="license"><h2>Material Icons Classic</h2><p>Google · <a href="/icons/LICENSE">Apache 2.0</a> · <a href="https://github.com/google/material-design-icons">Source</a></p></section>
    <div class="imprint" id="press">ArabDev Press ${iconButton('print', 'Inspect printer’s mark', 'data-proof="press"')}</div></div>`
}

export { install, utilityPage, licenses, tokenPage, library, scalePage, pairings, pairs, usage, styles }
