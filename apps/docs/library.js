import { icon, iconButton, snippet, escape, download } from './layout.js'
import { families } from '../../packages/core/src/index.js'

const info = {
  alexandria: [
    'Arabic & Latin',
    'Use this geometric family for Arabic headings and bilingual navigation.',
    'على شاطئ الإسكندرية تبدأ الحكاية.',
  ],
  tajawal: [
    'Arabic & Latin',
    'Use Tajawal for Arabic application text and bilingual reading layouts.',
    'صباح الخير من القاهرة إلى بيروت.',
  ],
  roboto: [
    'Sans serif',
    'Default UI typeface for controls, navigation and body copy.',
    'The quick brown fox jumps over the lazy dog.',
  ],
  'roboto-condensed': [
    'Sans serif',
    'Use in compact toolbars, schedules and dense data tables.',
    'Pack my box with five dozen liquor jugs.',
  ],
  'roboto-slab': [
    'Slab serif',
    'Set article titles and editorial headlines in this sturdy serif.',
    'Sphinx of black quartz, judge my vow.',
  ],
  'roboto-mono': [
    'Monospace',
    'Align code, terminal output and technical readouts.',
    'const mono = {\n  version: "1.0"\n};',
  ],
  'open-sans': [
    'Sans serif',
    'Use for general-purpose websites and long-form reading.',
    'How vexingly quick daft zebras jump!',
  ],
  lato: [
    'Sans serif',
    'Use its rounded details to soften application interfaces.',
    'Five quacking zephyrs jolt my wax bed.',
  ],
  'source-sans-3': [
    'Sans serif',
    'The successor to Source Sans Pro works well in documentation and professional interfaces.',
    'Amazingly few discotheques provide jukeboxes.',
  ],
  'noto-sans': [
    'Sans serif',
    'Combine Latin, Greek and Cyrillic in multilingual content.',
    'Hello, κόσμε. Привет, мир!',
  ],
  'noto-sans-arabic': [
    'Arabic',
    'Use for Arabic text, Arabic numerals and right-to-left interfaces.',
    'الخط الجميل يزيد المعنى وضوحًا.',
  ],
  'special-elite': [
    'Display',
    'Reserve this typewriter face for an occasional short note.',
    'A quiet click. A single sheet of paper.',
  ],
}
const weightNames = [
  'Thin',
  'Extra light',
  'Light',
  'Regular',
  'Medium',
  'Semi bold',
  'Bold',
  'Extra bold',
  'Black',
]
const arabic = (slug) =>
  ['noto-sans-arabic', 'alexandria', 'tajawal'].includes(slug) ? 'lang="ar" dir="rtl"' : 'dir="auto"'
function card(font) {
  const { slug, name, weights } = font
  const [type, , sample] = info[slug]
  return `<article class="font-card" data-font="${slug}" data-scripts="${font.subsets.join(' ')}" data-weights="${weights.join(' ')}">
    <div class="card-head">
      <div><h2><button type="button" data-open="${slug}" aria-haspopup="dialog">${name}</button></h2>
      <span class="meta">${type} <span>·</span> ${font.variable ? `${weights[0]}–${weights.at(-1)} variable` : `${weights.length} weight${weights.length === 1 ? '' : 's'}`}</span></div>
      <a class="icon-btn" href="/downloads/${slug}.zip" aria-label="Download ${name}" title="Download ${name} (ZIP)" download>${icon('file_download')}</a>
    </div>
    <p class="specimen mono-font-${slug}" ${arabic(slug)}>${escape(sample)}</p>
    <div class="card-foot"><span data-weight>Regular 400</span><span class="sample-fallback" hidden></span><span>${icon('arrow_forward')}</span></div>
  </article>`
}
function details(font) {
  const { slug, name, weights, variable, subsets, designer, license, licenseFile, source } = font
  const [, purpose, sample] = info[slug]
  const head = `<link rel="stylesheet" href="fonts/${slug}/index.css">`
  const styles = `.sample {\n  font-family: ${families[slug]};\n  font-weight: 400;\n}`
  const text = `<p class="sample" ${arabic(slug)}>${escape(sample)}</p>`
  return `<dialog id="font-${slug}" class="font-dialog" aria-labelledby="label-${slug}">
    <div class="dialog-head">
     <h2 id="label-${slug}">${name}</h2>
     ${iconButton('close', 'Close family', 'data-close autofocus')}
    </div>
    <div class="dialog-main">
      <p>${purpose}</p>
      <p class="credit">Designed by ${escape(designer)}</p>
      <div class="actions"><a class="action raised" href="/studio/?font=${slug}">${icon('tune')}Open in Studio</a>${download(slug)}</div>
      <h3>${variable ? `Variable weight · ${weights[0]}–${weights.at(-1)}` : 'Available weights'}</h3>
      <p class="dim">${variable ? 'Use any value within the range. The samples show steps of 100.' : 'Choose one of the weights below.'} Upright only.</p>
      <p data-fallback hidden></p>
      <div class="weight-list">${weights
        .map(
          (w) => `<div><span>${weightNames[w / 100 - 1]} ${w}</span>
        <div class="mono-font-${slug}" style="font-weight:${w}" ${arabic(slug)}>${subsets.includes('arabic') ? 'صباح الخير ١٢٣' : 'Morning train 123'}</div></div>`,
        )
        .join('')}</div>
      <h3>Character sets</h3>
      ${subsets.includes('arabic') ? `<p class="mono-font-${slug}" lang="en" dir="ltr">Cairo to Alexandria · 123</p><p class="mono-font-${slug}" lang="ar" dir="rtl">من القاهرة إلى الإسكندرية · ١٢٣</p>` : ''}
      <p>${subsets.map((s) => s.replace('-ext', ' extended')).join(', ')}.</p>
      <h3>Self-host ${name}</h3>
      <p>Unzip this family at your site root. Include the stylesheet in your page head and apply the class below.</p>
      ${snippet(head)}
      ${snippet(styles, 'CSS')}
      ${snippet(text)}
      <div class="rendered"><p style="font-family:${families[slug].replaceAll('"', '&quot;')};font-weight:400" ${arabic(slug)}>${escape(sample)}</p></div>
      <h3>Bundler import</h3>
      <p><a href="/installation/#npm">Install Mono UI with npm</a> before using this import.</p>
      ${snippet(`import "@arabdev/mono-ui/fonts/${slug}";`, 'JS')}
      <p><a href="${source}">Original source</a> · <a href="/fonts/${slug}/${licenseFile}">${license}</a></p>
    </div>
  </dialog>`
}
export function library(catalog) {
  return `<div class="controls" role="group" aria-label="Font previews">
    <label class="preview-field">${icon('create')}<input id="preview" aria-label="Preview text" placeholder="Type something to preview…" maxlength="240" dir="auto" autocomplete="off"></label>
    <label class="weight-control"><select id="weight" aria-label="Preview weight">
    ${weightNames.map((name, i) => `<option value="${(i + 1) * 100}" ${i === 3 ? 'selected' : ''}>${name} ${(i + 1) * 100}</option>`).join('')}
    </select>${icon('expand_more')}</label>
    <label class="size-control"><output for="size" id="size-label">30px</output><input type="range" id="size" min="12" max="72" value="30" aria-label="Preview size"></label>
    <div class="view-controls">
      ${iconButton('view_module', 'Grid view', 'id="grid" aria-pressed="true"')}
      ${iconButton('view_list', 'List view', 'id="list" aria-pressed="false"')}
      ${iconButton('refresh', 'Reset previews', 'id="reset"')}
    </div>
  </div>
  <div class="library-head"><span id="family-count" aria-live="polite">${catalog.length} families</span>
    <label class="script-choice"><select id="script" aria-label="Filter by script">
      <option value="">All scripts</option>
      ${['Arabic', 'Cyrillic', 'Devanagari', 'Greek', 'Hebrew', 'Latin', 'Vietnamese'].map((label) => `<option value="${label.toLowerCase()}">${label}</option>`).join('')}
    </select>${icon('expand_more')}</label>
    <label><span>Sort by</span> <select aria-label="Sort families" id="order"><option value="featured">Featured</option><option value="name">Name</option><option value="weights">Weights</option></select>${icon('expand_more')}</label>
  </div>
  <details class="pair-editor" id="pair-editor">
    <summary>Try a font pairing</summary>
    <div class="pair-panel">
      <div class="pair-fields">
        <label>Heading<select id="pair-heading" lang="en" dir="ltr">${catalog.map((font) => `<option value="${font.slug}" ${font.slug === 'roboto-slab' ? 'selected' : ''}>${font.name}</option>`).join('')}</select></label>
        <label>Body<select id="pair-body" lang="en" dir="ltr">${catalog
          .filter((font) => font.slug !== 'special-elite')
          .map((font) => `<option value="${font.slug}">${font.name}</option>`)
          .join('')}</select></label>
        <a href="/pairings/">Recommended pairings</a>
      </div>
      <div class="pair-result">
        <div id="pair-title" role="textbox" aria-label="Sample heading" contenteditable="plaintext-only" aria-multiline="true" class="mono-display-1" dir="auto">A morning by the Nile</div>
        <div id="pair-copy" role="textbox" aria-label="Sample paragraph" contenteditable="plaintext-only" aria-multiline="true" class="mono-body" dir="auto">From the bridge you can see the first ferry making its way to the other bank.</div>
        <p>Click either line to edit the text.</p>
        <p data-fallback hidden></p>
      </div>
    </div>
    ${snippet('', 'HTML')}
  </details>
  <section aria-label="Font families" class="collection">${catalog.map(card).join('')}</section>
  <p class="hint">Select a family for weights, character sets and imports. Each preview uses the closest available weight. Unsupported characters use a fallback font.</p>
  ${catalog.map(details).join('')}`
}
