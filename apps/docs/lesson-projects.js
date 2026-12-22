import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { archiveBytes } from '../../tools/zip.js'
import { escape, icon, snippet } from './layout.js'
import { course } from './lessons.js'

// The rendered code, local project and ZIP come from the same sources.
function content(ar) {
  const t = (en, arabic) => (ar ? arabic : en)
  const title = t('Reading list', 'قائمة القراءة')
  const show = t('Show pin', 'إظهار زر التثبيت')
  const hide = t('Hide pin', 'إخفاء زر التثبيت')
  const pin = t('Pin', 'تثبيت')
  const trigger = `type="button" class="mono-btn mono-outlined"`
  const button = `<button class="mono-btn mono-raised mono-primary"
    type="button" data-mono-press="" aria-pressed="false">${pin}</button>`
  return {
    react: {
      label: 'React',
      plugin: "import react from '@vitejs/plugin-react'",
      use: 'react()',
      deps: { react: '19.3.1', 'react-dom': '19.3.1' },
      tools: { '@vitejs/plugin-react': '6.4.0' },
      main: 'main.jsx',
      example: 'Pin.jsx',
      files: {
        'Pin.jsx': `import { useEffect, useRef } from 'react'
import { init } from '@arabdev/mono-ui'

export default function Pin() {
  const root = useRef(null)
  useEffect(() => {
    const cleanup = init(root.current)
    return cleanup
  }, [])

  return (
    <div ref={root}>
      ${button.replace('class=', 'className=').replace('\n    ', '\n        ')}
    </div>
  )
}`,
        'main.jsx': `import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Pin from './Pin.jsx'
import './styles.js'

function App() {
  const [visible, setVisible] = useState(true)
  return (
    <>
      <h1>${title}</h1>
      <button ${trigger.replace('class=', 'className=')}
          aria-expanded={visible} onClick={() => setVisible(!visible)}>
        {visible ? '${hide}' : '${show}'}
      </button>
      {visible && <Pin />}
    </>
  )
}

createRoot(document.querySelector('#app')).render(<StrictMode><App /></StrictMode>)`,
      },
      tip: t(
        'The ref points to the wrapper. The effect initializes its controls and returns a cleanup function. Strict Mode exercises this setup and cleanup cycle again in development.',
        'يشير المرجع إلى الحاوية. يهيّئ التأثير عناصرها ويعيد دالة التنظيف. يكرّر الوضع الصارم دورة التهيئة والتنظيف أثناء التطوير.',
      ),
    },
    vue: {
      label: 'Vue',
      plugin: "import vue from '@vitejs/plugin-vue'",
      use: 'vue()',
      deps: { vue: '3.5.48' },
      tools: { '@vitejs/plugin-vue': '6.1.2' },
      main: 'main.js',
      example: 'Pin.vue',
      files: {
        'Pin.vue': `<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { init } from '@arabdev/mono-ui'

const root = ref(null)
let cleanup
onMounted(() => {
  cleanup = init(root.value)
})
onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <div ref="root">
    ${button.replace('\n    ', '\n      ')}
  </div>
</template>`,
        'App.vue': `<script setup>
import { ref } from 'vue'
import Pin from './Pin.vue'
const visible = ref(true)
</script>

<template>
  <h1>${title}</h1>
  <button ${trigger} :aria-expanded="visible" @click="visible = !visible">
    {{ visible ? '${hide}' : '${show}' }}
  </button>
  <Pin v-if="visible" />
</template>`,
        'main.js': `import { createApp } from 'vue'
import App from './App.vue'
import './styles.js'

createApp(App).mount('#app')`,
      },
      tip: t(
        'The template ref becomes available on mount. The parent uses v-if to remove the component, so the hook can dispose of its controls before the wrapper disappears.',
        'يتاح مرجع القالب بعد التركيب. يستخدم المكوّن الأب v-if لإزالة المكوّن الفرعي، فتعمل دالة التنظيف قبل اختفاء الحاوية.',
      ),
    },
    svelte: {
      label: 'Svelte',
      plugin: "import { svelte } from '@sveltejs/vite-plugin-svelte'",
      use: 'svelte()',
      deps: { svelte: '5.63.0' },
      tools: { '@sveltejs/vite-plugin-svelte': '7.4.0' },
      main: 'main.js',
      example: 'Pin.svelte',
      files: {
        'Pin.svelte': `<script>
  import { onMount } from 'svelte'
  import { init } from '@arabdev/mono-ui'

  let root
  onMount(() => init(root))
</script>

<div bind:this={root}>
  ${button}
</div>`,
        'App.svelte': `<script>
  import Pin from './Pin.svelte'
  let visible = $state(true)
</script>

<h1>${title}</h1>
<button ${trigger} aria-expanded={visible} onclick={() => visible = !visible}>
  {visible ? '${hide}' : '${show}'}
</button>
{#if visible}<Pin />{/if}`,
        'main.js': `import { mount } from 'svelte'
import App from './App.svelte'
import './styles.js'

mount(App, { target: document.querySelector('#app') })`,
      },
      tip: t(
        'bind:this provides a real element. Keep the onMount callback synchronous so Svelte receives the cleanup function directly and can call it when the component is destroyed.',
        'تربط bind:this المتغيّر بعنصر فعلي. استخدم دالة متزامنة داخل onMount حتى تتلقّى Svelte دالة التنظيف مباشرة وتستدعيها عند إزالة المكوّن.',
      ),
    },
  }
}

function project(slug, ar, version, spec) {
  const root = `${ar ? 'ar' : 'en'}/${slug}`
  const src = spec.files
  const t = (en, arabic) => (ar ? arabic : en)
  const manifest = {
    name: `mono-${slug}-lesson-${ar ? 'ar' : 'en'}`,
    private: true,
    type: 'module',
    license: 'MIT',
    engines: { node: '^22.12.0 || >=24.0.0' },
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: {
      '@arabdev/mono-ui': `file:../../vendor/arabdev-mono-ui-${version}.tgz`,
      ...spec.deps,
    },
    devDependencies: { vite: '8.4.5', ...spec.tools },
  }
  const config = `import { defineConfig } from 'vite'
${spec.plugin || ''}
export default defineConfig({
  base: './',
  ${spec.use ? `plugins: [${spec.use}],\n  ` : ''}build: { license: { fileName: 'licenses/bundled.md' } }
})`
  const files = {
    'package.json': JSON.stringify(manifest, null, 2),
    'vite.config.js': config,
    ...(slug === 'svelte' ? { 'svelte.config.js': 'export default {}' } : {}),
    'src/styles.js': `import '@arabdev/mono-ui/css'
import '@arabdev/mono-ui/fonts/roboto'
${ar ? "import '@arabdev/mono-ui/fonts/noto-sans-arabic'\n" : ''}import './page.css'`,
    'src/page.css': `#app {
  max-inline-size: 36rem;
  margin-inline: auto;
  padding: 2rem 1rem;
  display: grid;
  gap: 1rem;
  justify-items: start;
}

#app h1 { font-size: 1.75rem; margin: 0; }`,
    'index.html': `<!doctype html>
<html lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${t('Reading list', 'قائمة القراءة')} · Mono UI</title>
  </head>
  <body class="mono-app">
    <main id="app">${spec.html || ''}</main>
    <script type="module" src="./src/${spec.main}"></script>
  </body>
</html>`,
    'README.md': t(
      `# Mono UI ${version} · ${spec.label}

Use Node.js 24 and npm. Extract the whole archive and keep this folder in place. From the extracted lesson folder, run these commands.

    cd ${root}
    npm install
    npm run dev

Open the URL printed by Vite. Stop the server with Ctrl+C. Run \`npm run build\`, then \`npm run preview\` to check the production output. Upload only \`dist/\` to a static host. The build includes the license files.

The Mono UI tarball comes from the parent vendor directory. Other dependencies require npm registry access. This sample is MIT licensed. Keep licenses for bundled dependencies and fonts when redistributing.`,
      `# مونو ${version} · ${spec.label}

استخدم Node.js 24 وnpm. فكّ ضغط الأرشيف بالكامل واترك هذا المجلد في مكانه. نفّذ الأوامر التالية من مجلد الدروس المستخرج.

    cd ${root}
    npm install
    npm run dev

افتح الرابط الذي يعرضه Vite. أوقف الخادم بالضغط على Ctrl+C. شغّل \`npm run build\` ثم \`npm run preview\` لفحص نسخة الإنتاج. ارفع محتويات مجلد \`dist/\` فقط إلى استضافة ثابتة مع الاحتفاظ بملفات التراخيص.

تأتي حزمة مونو من مجلد vendor المرفق. تحتاج الحزم الأخرى إلى الاتصال بسجل npm. يخضع المثال لرخصة MIT. احتفظ بتراخيص الخطوط والحزم المضمّنة عند إعادة التوزيع.`,
    ),
  }
  for (const [name, source] of Object.entries(src)) files['src/' + name] = source
  const result = {}
  for (const [path, text] of Object.entries(files)) result[root + '/' + path] = Buffer.from(text + '\n')
  for (const [path, source] of Object.entries({
    LICENSE: 'LICENSE',
    'public/licenses/MIT.txt': 'LICENSE',
    'public/licenses/THIRD_PARTY_NOTICES.md': 'THIRD_PARTY_NOTICES.md',
    'public/licenses/Roboto-OFL.txt': 'packages/fonts/roboto/OFL.txt',
    ...(ar
      ? { 'public/licenses/Noto-Sans-Arabic-OFL.txt': 'packages/fonts/noto-sans-arabic/OFL.txt' }
      : {}),
  }))
    result[root + '/' + path] = readFileSync(source)
  return result
}

// Derive the deployment page from the same HTML and JS as the editable preview.
function deployment(item) {
  return {
    label: 'Vite',
    main: 'main.js',
    html: item.html,
    files: {
      'main.js': `import { init } from '@arabdev/mono-ui'
import './styles.js'

init(document)
${item.js}`,
    },
  }
}

export function lessonProjects(version, output = 'site/downloads', release = 'release') {
  const archive = `mono-ui-${version}-lessons`
  const tarball = `arabdev-mono-ui-${version}.tgz`
  const files = {
    ['vendor/' + tarball]: readFileSync(join(release, tarball)),
    LICENSE: readFileSync('LICENSE'),
    'README.md': Buffer.from(`# Mono UI ${version}

[Framework projects](https://mono-ui.arabdev.site/learn/16/) · [Production deployment](https://mono-ui.arabdev.site/learn/18/)

[دمج أطر العمل](https://mono-ui.arabdev.site/ar/learn/16/) · [النشر للإنتاج](https://mono-ui.arabdev.site/ar/learn/18/)

Extract the whole ZIP. Choose a project in en/ or ar/ and follow its README.md. Keep vendor/ in place.
فكّ ضغط الأرشيف بالكامل، ثم اختر مشروعًا من مجلد اللغة واتبع ملف التعليمات فيه. اترك مجلد vendor في مكانه.

Mono UI and these examples use the MIT license. The vendored Mono UI package includes its third-party notices. The build outputs include font and bundled dependency licenses under licenses/.
تخضع مكتبة مونو وأمثلتها لرخصة MIT. تتضمن الحزمة المرفقة إشعارات الأطراف الأخرى، ويضم مجلد licenses في ناتج البناء تراخيص الخطوط والحزم المضمّنة.
`),
  }
  const all = [false, true].map((ar) => {
    const projects = { ...content(ar), deploy: deployment(course(ar)[17]) }
    for (const [slug, spec] of Object.entries(projects)) {
      Object.assign(files, project(slug, ar, version, spec))
    }
    return projects
  })
  const entries = Object.fromEntries(
    Object.entries(files).map(([file, bytes]) => [archive + '/' + file, bytes]),
  )
  mkdirSync(output, { recursive: true })
  writeFileSync(join(output, archive + '.zip'), archiveBytes(entries, { level: 3 }))

  return (number, ar) => {
    if (number !== 16 && number !== 18) return ''
    const t = (en, arabic) => (ar ? arabic : en)
    const path = ar ? 'ar' : 'en'
    const specs = all[Number(ar)]
    const download = `<a class="download-row" href="/downloads/${archive}.zip" download>${icon('file_download')}<span>${t('Download the lesson projects', 'تنزيل مشاريع الدروس')}<small dir="ltr">${archive}.zip</small></span></a>`
    const install = `<p>${t(
      `Use Node.js 24 with npm. Extract the entire ZIP. The <code>vendor</code> folder contains Mono UI ${version}. Keep it beside <code>en</code> and <code>ar</code>. npm downloads the other dependencies on first install.`,
      `استخدم Node.js 24 مع npm. فكّ ضغط الأرشيف بالكامل وأبقِ مجلد <code>vendor</code> بجوار مجلّدَي <code>en</code> و<code>ar</code>، فهو يحتوي على مونو <bdi>${version}</bdi>. يتصل npm بالإنترنت لتنزيل بقية الحزم عند التثبيت الأول.`,
    )}</p>`
    const go = (slug) =>
      snippet(
        `cd ${path}/${slug}
npm install
npm run dev`,
        'Shell',
      )
    if (number === 16) {
      return `<div class="prose">
      <h2 id="frameworks">${t('Mount a button in a framework', 'تركيب زرّ داخل إطار عمل')}</h2>
      <p>${t('The preview above shows the lifecycle with plain JavaScript. The downloaded projects use real framework components. Pick one to see how it attaches Mono UI to a single part of the page.', 'توضّح المعاينة أعلاه دورة حياة المكوّن باستخدام JavaScript مباشرةً. اختر مشروعًا من الأرشيف لتجربة مكوّن فعلي وربط مونو بجزء محدد من الصفحة.')}</p>
      ${download}${install}
      <p>${t('Open a terminal in the extracted lesson folder. Expand a framework below for its commands and component source. Each project imports the CSS once in <code>src/styles.js</code>.', 'افتح الطرفية في مجلد الدروس بعد فكّ الضغط. وسّع قسم إطار العمل المطلوب لعرض الأوامر وشيفرة المكوّن. يستورد كل مشروع الأنماط مرة واحدة في <code>src/styles.js</code>.')}</p>
      ${Object.entries(specs)
        .filter(([slug]) => slug !== 'deploy')
        .map(
          ([slug, s]) => `<details class="other-tools" id="${slug}">
        <summary><bdi dir="ltr">${s.label} · src/${s.example}</bdi></summary>
        <p>${escape(s.tip)}</p>${go(slug)}
        ${snippet(s.files[s.example], s.example)}
      </details>`,
        )
        .join('')}
      <h2>${t('Verify cleanup', 'التحقق من التنظيف')}</h2>
      <p>${t('Open the local URL printed by Vite. Press Pin, hide the button and show it again. Use Space on the new button. Inspect <code>aria-pressed</code> to confirm it changes once. Stop the server with Ctrl+C.', 'افتح الرابط المحلي الذي يعرضه Vite. اضغط «تثبيت»، ثم أخفِ الزر وأظهره مجددًا. اضغط مفتاح المسافة على الزر الجديد وافحص <code>aria-pressed</code> للتأكد من تغيّر قيمتها مرة واحدة. أوقف الخادم بالضغط على Ctrl+C.')}</p></div>`
    }
    return `<div class="prose">
      <h2 id="build">${t('1. Run the project locally', '١. تشغيل المشروع محليًا')}</h2>
      <p>${t('The editor exports a static copy of your latest changes. For the build exercise, use the Vite project in the archive below. It starts with the original example above.', 'يصدّر المحرّر نسخة ثابتة تتضمن تعديلاتك الأخيرة. لتمرين البناء استخدم مشروع Vite في الأرشيف أدناه. يبدأ المشروع بالمثال الأصلي الظاهر أعلاه.')}</p>
      ${download}${install}
      <p>${t('From the extracted lesson folder, start the server and open the local URL it prints.', 'من مجلد الدروس المستخرج، شغّل الخادم وافتح الرابط المحلي الذي يعرضه.')}</p>${go('deploy')}
      <p>${t('Edit the title in <code>index.html</code>. Check the bookmark status by pressing the button twice. Stop the server with Ctrl+C.', 'عدّل العنوان في <code>index.html</code>. اضغط الزر مرتين وتحقّق من تغيّر حالة الإشارة المرجعية. أوقف الخادم باستخدام Ctrl+C.')}</p>
      <h2>${t('2. Build and preview the output', '٢. بناء نسخة الإنتاج ومعاينتها')}</h2>
      ${snippet('npm run build\nnpm run preview', 'Shell')}
      <p>${t('Open the preview URL. Check your title and press the button with the keyboard. In <code>dist/</code>, find <code>index.html</code>, the hashed CSS and JavaScript under <code>assets/</code>, and licenses. The relative base in <code>vite.config.js</code> also works in a subdirectory.', 'افتح رابط المعاينة وتحقّق من العنوان وجرّب الزر بلوحة المفاتيح. افحص مجلد <code>dist/</code> بحثًا عن <code>index.html</code> والتراخيص وملفات CSS وJavaScript ذات البصمات في <code>assets/</code>. يتيح المسار النسبي في <code>vite.config.js</code> النشر داخل مجلد فرعي أيضًا.')}</p>
      <h2>${t('3. Publish a static site', '٣. نشر موقع ثابت')}</h2>
      <p>${t('Upload only the contents of <code>dist/</code> to your static host. For example, sign in to Netlify, open <a href="https://app.netlify.com/drop">Netlify Drop</a> and drag the <code>dist</code> folder onto the page to create a public site. Keep the source and <code>node_modules</code> private.', 'ارفع محتويات <code>dist/</code> فقط إلى استضافة ثابتة. مثلًا، سجّل الدخول إلى Netlify وافتح <a href="https://app.netlify.com/drop">Netlify Drop</a> ثم اسحب مجلد <code>dist</code> إلى الصفحة لإنشاء موقع عام. احتفظ بملفات المصدر ومجلد <code>node_modules</code> محليًا.')}</p>
      <p>${t('Open the published HTTPS address in a private window. Reload with the Network panel open, then check your assets and the bookmark. For a missing file, compare the URL with the folder layout. Rebuild and redeploy the complete output after changes.', 'افتح عنوان HTTPS المنشور في نافذة خاصة. أعد تحميل الصفحة ولوحة الشبكة مفتوحة، ثم افحص الملفات وجرّب الإشارة المرجعية. إذا تعذّر تحميل ملف، فقارن عنوانه ببنية المجلدات. أعد البناء والنشر بجميع الملفات بعد كل تعديل.')}</p></div>`
  }
}
