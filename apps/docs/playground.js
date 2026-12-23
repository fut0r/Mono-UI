const get=id=>document.getElementById(id)
const root=get('workbench')
const ar=document.documentElement.lang==='ar'
const say=(en,arabic)=>ar?arabic:en
const choice=get('example-picker')
const frame=get('result')
const status=get('run-status')
const preview=get('stage')
const languages=['html','css','js']
const panels=[...root.querySelectorAll('[data-panel]')]
const sheets=new Map()
let seed,active='html',editors={},revision=0,pending
function source(type) { return editors[type]?.state.doc.toString()??seed[type]??'' }
function setStatus(text='') { status.textContent=text }
async function read(url) {
  if(!sheets.has(url)) sheets.set(url,fetch(url).then(r=>{
    if(!r.ok) throw Error('Missing '+url)
    return r.text()
  }))
  return sheets.get(url)
}
const iconSets=markup=>['material','blueprint','glyphicons'].filter(set=>markup.includes('mono-'+set+'-'))
function snapshot() {
  const html=source('html'),css=source('css'),js=source('js')
  return {html,css,js,theme:get('preview-theme').value,rtl:get('preview-rtl').checked,icons:iconSets(html+js)}
}
function documentSource({html,css,js,rtl,theme,icons},embedded) {
  const files=['css/mono.min.css','css/utilities.min.css','fonts/roboto/index.css','fonts/roboto-mono/index.css','fonts/noto-sans-arabic/index.css',...icons.map(n=>'icons/'+n+'/index.css')]
  const styles=embedded?`<style>${embedded.css}</style>`:files.map(f=>`<link rel="stylesheet" href="${f}">`).join('\n')
  const boot=embedded?`<script>${embedded.runtime.replaceAll(/<\/script/gi,'<\\/script')}</script>`:'<script src="js/mono.min.js"></script>'
  const policy=embedded?`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'; object-src 'none'">`:''
  return `<!doctype html>
<html lang="${rtl?'ar':'en'}" dir="${rtl?'rtl':'ltr'}" data-mono-theme="${theme}">
<head>
<meta charset="utf-8">
${policy}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mono UI</title>
${styles}
<style>body{margin:0;padding:20px}${css}</style>
</head>
<body class="mono-app">
${html}
${boot}
<script>
addEventListener('DOMContentLoaded',()=>{
${js.replaceAll(/<\/script/gi,'<\\/script')}
})
</script>
</body>
</html>`
}
async function run() {
  if(!seed)return
  const current=++revision
  const state=snapshot()
  const css=await Promise.all(['/css/mono.min.css','/css/utilities.min.css','/sandbox-fonts.css',...state.icons.map(set=>'/preview-'+set+'.css')].map(read))
  const runtime=await read('/js/mono.min.js')
  if(current!==revision)return
  frame.srcdoc=documentSource(state,{css:css.join('\n'),runtime})
  frame.style.height=Math.min(720,Math.max(choice?370:175,seed.height||240))+'px'
  setStatus(say('Preview updated','تم تحديث المعاينة'))
}
function switchPanel(type) {
  active=type
  for (const el of panels) el.hidden=el.dataset.panel!==type
  for (const el of root.querySelectorAll('button[data-language]')) el.setAttribute('aria-pressed',String(el.dataset.language===type))
  editors[type]?.requestMeasure()
}
async function startEditing() {
  pending??=import('/editor.js')
  const {edit}=await pending
  for (const panel of panels) {
    const type=panel.dataset.panel
    if(editors[type]) continue
    panel.replaceChildren()
    editors[type]=edit(panel,type,seed[type]||'')
  }
  get('edit').hidden=true
  get('run').hidden=false
  root.classList.add('editing')
  switchPanel(active)
}
async function load(id) {
  const original=JSON.parse(await read('/demos/'+encodeURIComponent(id)+'.json'))
  seed=original
  for (const editor of Object.values(editors)) editor.destroy()
  editors={}
  get('preview-rtl').checked=!!seed.rtl || ar
  get('preview-theme').value=seed.theme||'classic'
  get('preview-width').value='100%'
  preview.style.width='100%'
  for(const panel of panels) {
    const pre=document.createElement('pre')
    pre.tabIndex=0
    const code=document.createElement('code')
    code.innerHTML=seed.highlight[panel.dataset.panel] // Build-time, escaped source only.
    pre.append(code)
    panel.replaceChildren(pre)
  }
  switchPanel('html')
  if(choice||root.classList.contains('editing')) await startEditing()
  await run()
}
const handle=fn=>async event=>{
  try {await fn(event)}
  catch(error){setStatus(say('Could not load the example or its assets.','تعذّر تحميل المثال أو ملفاته.'));console.error(error)}
}
for(const tab of root.querySelectorAll('button[data-language]')) tab.onclick=()=>switchPanel(tab.dataset.language)
get('edit').onclick=handle(async()=>{await startEditing();editors[active].focus()})
get('run').onclick=handle(run)
get('reset-example').onclick=handle(()=>load(seed.slug))
get('preview-theme').onchange=get('preview-rtl').onchange=handle(run)
get('preview-width').onchange=e=>{preview.style.width=e.target.value}
get('copy-source').onclick=handle(async()=>{
  try {
    await navigator.clipboard.writeText(source(active))
    setStatus(say('Copied '+active.toUpperCase(),'نُسخ النص'))
  } catch {
    const editor=editors[active]
    if(editor){editor.focus();editor.dispatch({selection:{anchor:0,head:editor.state.doc.length}})}
    else window.getSelection().selectAllChildren(root.querySelector('[data-panel="'+active+'"] code'))
    setStatus(say('Code selected. Use the copy command.','حُدّد النص. استخدم أمر النسخ.'))
  }
})
get('save-example').onclick=handle(async()=>{
  const {archive}=await import('/archive.js')
  const state=snapshot()
  await archive('mono-'+seed.slug,{'index.html':documentSource(state)},['css/mono.min.css','css/utilities.min.css','js/mono.min.js',
    'css/mono.min.css.map','css/utilities.min.css.map','js/mono.min.js.map'],['roboto','roboto-mono','noto-sans-arabic'],state.icons)
  setStatus(say('Project saved','تم حفظ المشروع'))
})
if(choice){
  const id=new URLSearchParams(location.search).get('example')
  if([...choice.options].some(opt=>opt.value===id)) choice.value=id
  choice.onchange=handle(()=>{history.replaceState(null,'','?example='+choice.value);return load(choice.value)})
}
await handle(()=>load(choice?.value||root.dataset.demo))()
