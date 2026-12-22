const snackbarApi = {
  variables: '--mono-z-toast, --mono-elevation-3, --mono-surface, --mono-text',
  api: 'Use data-mono-notify with a target ID. new Snackbar(target) supports show(message, milliseconds), close() and dispose(). The target emits mono:open and mono:close. A duration of zero keeps the notice open. The timer pauses on hover or focus.',
}
const table = `<table class="mono-table">
  <caption>Workshop seats</caption>
  <thead><tr><th scope="col">Session</th><th scope="col" class="mono-number">Available</th></tr></thead>
  <tbody>
    <tr><td>Typography</td><td class="mono-number">12</td></tr>
    <tr><td>Layout</td><td class="mono-number">4</td></tr>
    <tr><td>Accessibility</td><td class="mono-number">18</td></tr>
  </tbody>
</table>`
const tableOptions = {
  height: 340,
  variables: '--mono-table-padding, --mono-surface, --mono-border, --mono-hover',
}

export const feedback = [
  [
    'alert',
    'Alert',
    'تنبيه',
    'Keep an urgent problem visible until it can be addressed.',
    'اعرض المشكلة العاجلة بوضوح حتى يتمكن المستخدم من معالجتها.',
    'Use role="alert" for urgent messages added after an action. Explain the problem and the next step in text, independently of the accent color.',
    `<button class="mono-btn mono-outlined" data-mono-toggle="problem">Toggle warning</button>
<p class="mono-alert mono-danger" id="problem" role="alert" hidden>
  The file is too large. Choose a file under 5 MB.
</p>`,
    { variables: '--mono-accent, --mono-danger, --mono-radius' },
  ],
  [
    'callout',
    'Callout',
    'ملاحظة بارزة',
    'Set supporting guidance apart from surrounding content.',
    'ميّز الإرشادات المساندة عن النص المحيط بها.',
    'Use a callout for information that can be read at the reader’s pace. Choose a semantic modifier and label the topic explicitly.',
    `<aside class="mono-callout mono-info">
  <strong>Export tip</strong>
  <div>Choose CSV to preserve column names in a spreadsheet.</div>
</aside>`,
    { variables: '--mono-accent, --mono-info, --mono-spacing' },
  ],
  [
    'snackbar',
    'Snackbar',
    'شريط الإشعارات',
    'Confirm a recent action and offer a short way to reverse it.',
    'أكّد تنفيذ الإجراء مع إتاحة فرصة للتراجع عنه.',
    'Keep important actions available elsewhere. A persistent notice with a dismiss or undo control gives readers enough time to act.',
    `<button class="mono-btn mono-outlined" id="archive" data-mono-notify="undo">Archive note</button>
<div class="mono-snackbar" id="undo" role="status" data-mono-duration="0" hidden>
  <span data-mono-message>Note archived.</span>
  <button class="mono-btn mono-flat" data-mono-close>Undo</button>
</div>
<output id="state">Note in inbox</output>`,
    {
      ...snackbarApi,
      js: `const notice = document.querySelector('#undo')
const state = document.querySelector('#state')
notice.addEventListener('mono:open', () => { state.value = 'Archived' })
notice.querySelector('button').onclick = () => {
  state.value = 'Note in inbox'
  document.querySelector('#archive').focus()
}`,
      keyboard:
        'Tab to Undo and press Enter or Space. The example restores focus to the archive button.',
    },
  ],
  [
    'toast',
    'Toast',
    'إشعار مؤقت',
    'Give a short, nonblocking confirmation without moving focus.',
    'اعرض تأكيدًا مؤقتًا من دون نقل التركيز.',
    'Reserve auto-dismissal for secondary confirmations. A status container already in the document can announce the new content.',
    `<button class="mono-btn mono-outlined" data-mono-notify="confirmation"
  data-mono-message="Preview refreshed.">Refresh preview</button>
<div role="status">
  <div class="mono-toast" id="confirmation" data-mono-duration="5000" hidden></div>
</div>`,
    snackbarApi,
  ],
  [
    'progress-bar',
    'Progress bar',
    'شريط التقدّم',
    'Report how much of a measurable task is complete.',
    'بيّن نسبة الإنجاز لمهمة يمكن قياسها.',
    'Set value and max on a native progress element. Omit value for indeterminate work. Keep a readable label beside the bar.',
    `<label for="upload">Upload progress</label>
<progress class="mono-progress" id="upload" value="35" max="100">35%</progress>
<output for="upload">35%</output>
<button class="mono-btn mono-flat" type="button">Advance</button>`,
    {
      variables: '--mono-progress-height, --mono-primary, --mono-hover',
      js: `const upload = document.querySelector('progress')
document.querySelector('button').onclick = () => {
  upload.value = upload.value === 100 ? 0 : Math.min(100, upload.value + 10)
  document.querySelector('output').value = upload.value + '%'
}`,
    },
  ],
  [
    'circular-progress',
    'Circular progress',
    'التقدّم الدائري',
    'Show a percentage in a compact ring.',
    'اعرض نسبة الإنجاز داخل مؤشر دائري صغير.',
    'Keep the visible percentage and aria-valuenow synchronized with the CSS percentage. Prefer a spinner when the total is unknown.',
    `<div class="mono-cluster">
  <span class="mono-circular" role="progressbar" aria-label="Storage used"
    aria-valuenow="72" style="--mono-progress:72%"></span>
  <span>72% of storage used</span>
</div>`,
    { variables: '--mono-progress, --mono-progress-size, --mono-primary' },
  ],
  [
    'spinner',
    'Spinner',
    'مؤشر الانتظار',
    'Indicate activity when the completion time is unknown.',
    'أشر إلى وجود عملية جارية عندما تكون مدتها غير معروفة.',
    'Include a short status label. The spinner stops rotating when reduced motion is requested, so the text must stand on its own.',
    `<div class="mono-cluster" role="status">
  <span class="mono-spinner" aria-hidden="true"></span>
  Checking availability…
</div>`,
    { variables: '--mono-progress-size, --mono-accent' },
  ],
  [
    'skeleton',
    'Skeleton',
    'هيكل التحميل',
    'Reserve the approximate shape of content while data arrives.',
    'احجز مساحة المحتوى المتوقعة أثناء التحميل.',
    'Hide the decorative bars from assistive technology. Announce loading once and remove aria-busy when the content is ready.',
    `<p role="status">Loading the reading list…</p>
<div class="mono-stack" aria-busy="true" aria-label="Reading list" role="region">
  <span class="mono-skeleton" aria-hidden="true" style="width:48%"></span>
  <span class="mono-skeleton" aria-hidden="true"></span>
  <span class="mono-skeleton" aria-hidden="true" style="width:75%"></span>
</div>`,
    { variables: '--mono-radius, --mono-text, --mono-surface' },
  ],
  [
    'empty-state',
    'Empty state',
    'حالة عدم وجود نتائج',
    'Explain why a view has no records and suggest a useful next action.',
    'اشرح سبب غياب النتائج واقترح خطوة عملية تالية.',
    'Distinguish an empty collection from a failed request. When filters are responsible, make it easy to clear them.',
    `<section class="mono-empty">
  <h2 class="mono-title">No unread messages</h2>
  <button class="mono-btn mono-flat">Show all messages</button>
</section>
<ul class="mono-list" hidden><li>Tuesday workshop reminder</li></ul>`,
    {
      js: `document.querySelector('button').onclick = () => {
  document.querySelector('.mono-empty').hidden = true
  const list = document.querySelector('ul')
  list.hidden = false
  list.tabIndex = -1
  list.focus()
}`,
      variables: '--mono-muted, --mono-border',
    },
  ],
  [
    'status-indicator',
    'Status indicator',
    'مؤشر الحالة',
    'Pair a small colored mark with a readable state.',
    'اربط العلامة الملوّنة بنص واضح يصف الحالة.',
    'Use explicit status words and update a polite live region for changes that matter. Avoid announcing every background refresh.',
    `<div class="mono-cluster">
  <span class="mono-indicator mono-success">Online</span>
  <span class="mono-indicator mono-warning">Paused</span>
  <span class="mono-indicator mono-danger">Offline</span>
</div>`,
    { variables: '--mono-accent, --mono-muted' },
  ],
]

export const data = [
  [
    'table',
    'Table',
    'الجدول',
    'Present records in rows with meaningful column headings.',
    'اعرض السجلات في صفوف تحت عناوين أعمدة واضحة.',
    'Give the table a caption and define column scope. End-align comparable numbers with mono-number. Add mono-striped for alternate row shading.',
    table,
    tableOptions,
  ],
  [
    'interactive-table',
    'Interactive table',
    'الجدول التفاعلي',
    'Sort a table by a text or numeric column in place.',
    'رتّب الصفوف حسب عمود نصي أو عددي من دون مغادرة الصفحة.',
    'Place a button inside each sortable header. Use a single header row and no spanning cells. Provide data-mono-value on cells containing formatted numbers.',
    `<table class="mono-table" data-mono-table>
  <caption>Workshop seats</caption>
  <thead>
    <tr>
      <th scope="col" data-mono-sort="text"><button>Session</button></th>
      <th scope="col" data-mono-sort="number" class="mono-number"><button>Available</button></th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Typography</td><td class="mono-number">12</td></tr>
    <tr><td>Layout</td><td class="mono-number">4</td></tr>
    <tr><td>Accessibility</td><td class="mono-number">18</td></tr>
  </tbody>
</table>`,
    {
      ...tableOptions,
      keyboard: 'Activate a column button with Enter or Space. Activate it again to reverse direction.',
      api: 'new DataTable(table).sort(column, ascending) uses a zero-based column and defaults to ascending order. The table emits mono:sort with detail.column and detail.ascending. Use dispose() to remove handlers.',
    },
  ],
  [
    'responsive-table',
    'Responsive table',
    'الجدول المتجاوب',
    'Keep wide data readable by scrolling only the table region.',
    'اسمح بتمرير الجدول العريض من دون تمديد عرض الصفحة.',
    'Wrap the table in a named focusable region. A minimum width on the table preserves the reading order instead of collapsing columns.',
    `<div class="mono-responsive-table" role="region" aria-label="Available seats" tabindex="0">
  ${table}
</div>`,
    {
      ...tableOptions,
      css: '.mono-table { min-inline-size: 40rem; }',
      keyboard: 'Focus the region and use horizontal arrow keys to reveal columns on smaller screens.',
    },
  ],
  [
    'list',
    'List',
    'القائمة',
    'Show a sequence of people or items with consistent spacing.',
    'اعرض مجموعة أشخاص أو عناصر بتباعد منتظم.',
    'Use list items for equivalent entries. When the name is visible, hide decorative initials to avoid repetition.',
    `<ul class="mono-list">
  <li><span class="mono-avatar" aria-hidden="true">SH</span>Salma Hassan</li>
  <li><span class="mono-avatar mono-secondary" aria-hidden="true">OA</span>Omar Ali</li>
</ul>`,
    { variables: '--mono-control-height, --mono-spacing' },
  ],
  [
    'list-group',
    'List group',
    'مجموعة عناصر القائمة',
    'Separate individual rows in a bordered group.',
    'افصل بين الصفوف بخطوط رفيعة داخل مجموعة محددة.',
    'Use native list markup for static rows. When each row is a destination, apply the group to a navigation element containing links.',
    `<ul class="mono-list-group">
  <li>Design <span class="mono-badge">4</span></li>
  <li>Engineering <span class="mono-badge">7</span></li>
  <li>Research <span class="mono-badge">2</span></li>
</ul>`,
    { variables: '--mono-surface, --mono-border, --mono-radius' },
  ],
  [
    'avatar',
    'Avatar',
    'الصورة الشخصية',
    'Represent a person with an image or initials.',
    'مثّل الشخص بصورة أو بالأحرف الأولى من اسمه.',
    'Supply an accessible name when the avatar stands alone. If the same name already appears beside an image, use an empty alt attribute.',
    `<div class="mono-cluster">
  <span class="mono-avatar" role="img" aria-label="Hana Ali">HA</span>
  <span class="mono-avatar mono-secondary" role="img" aria-label="نور حسن" lang="ar">ن</span>
</div>`,
    { variables: '--mono-avatar-size, --mono-accent, --mono-on-primary' },
  ],
  [
    'badge',
    'Badge',
    'شارة العدد',
    'Attach a small count to its subject.',
    'أظهر عددًا صغيرًا بجوار العنصر الذي يخصّه.',
    'Name the count in surrounding text. Keep longer descriptions outside the badge.',
    '<span>Unread messages <span class="mono-badge">12</span></span>',
    { variables: '--mono-primary, --mono-on-primary' },
  ],
  [
    'label',
    'Label',
    'التصنيف النصي',
    'Mark a short category or workflow state.',
    'ميّز فئة قصيرة أو مرحلة عمل بتصنيف نصي.',
    'Use a label for descriptive metadata. Use native label elements for form fields and buttons for interactive filters.',
    `<div class="mono-cluster">
  <span class="mono-label">Draft</span>
  <span class="mono-label mono-warning">In review</span>
  <span class="mono-label mono-success">Published</span>
</div>`,
    { variables: '--mono-accent, --mono-radius' },
  ],
  [
    'chip',
    'Chip',
    'شريحة الاختيار',
    'Represent a compact filter that can be toggled independently.',
    'مثّل مرشّحًا صغيرًا يمكن تفعيله أو إلغاؤه بشكل مستقل.',
    'Use a button with aria-pressed for selectable chips. Use a simple span for a read-only tag.',
    `<div role="group" aria-label="Topics" class="mono-cluster">
  <button class="mono-chip" data-mono-press aria-pressed="true">Design</button>
  <button class="mono-chip" data-mono-press>Research</button>
  <button class="mono-chip" data-mono-press>Testing</button>
</div>`,
    {
      keyboard: 'Space or Enter toggles each chip.',
      api: 'data-mono-press updates aria-pressed. The mono:change event exposes detail.pressed.',
    },
  ],
  [
    'tree-view',
    'Tree view',
    'العرض الشجري',
    'Explore a hierarchy using a single tab stop and directional navigation.',
    'استكشف بنية هرمية باستخدام مفاتيح الأسهم مع نقطة تركيز واحدة.',
    'Wrap the visible label of each treeitem in a span. Put nested items in a direct child group. Use one selectable item per tree.',
    `<ul class="mono-tree" role="tree" aria-label="Project files">
  <li role="treeitem" aria-expanded="true">
    <span>Documents</span>
    <ul role="group">
      <li role="treeitem"><span>Agenda.txt</span></li>
      <li role="treeitem"><span>Minutes.txt</span></li>
    </ul>
  </li>
  <li role="treeitem" aria-expanded="false">
    <span>Images</span>
    <ul role="group" hidden><li role="treeitem"><span>Cover.png</span></li></ul>
  </li>
</ul>`,
    {
      height: 280,
      api: 'new Tree(tree) provides refresh() after structural edits and dispose() for teardown. Listen for mono:select with detail.item.',
      keyboard:
        'Up and Down move through visible items. Right expands or enters a branch, Left collapses or moves to its parent. These directions mirror in RTL. Enter or Space selects. Home and End jump to the edges.',
    },
  ],
  [
    'description-list',
    'Description list',
    'قائمة الوصف',
    'Align terms with their corresponding values.',
    'حاذِ كل مصطلح مع القيمة المرتبطة به.',
    'Use dt and dd in source order to preserve each association at any viewport width.',
    `<dl class="mono-description-list">
  <dt>Owner</dt><dd>Design team</dd>
  <dt>Format</dt><dd>Portable Document Format</dd>
  <dt>Size</dt><dd>184 KB</dd>
</dl>`,
    { variables: '--mono-muted, --mono-spacing' },
  ],
]

export const professional = [
  [
    'toolbar',
    'Toolbar',
    'شريط الأدوات',
    'Keep frequent commands close to their working area.',
    'اجمع الأوامر المتكررة بالقرب من مساحة العمل.',
    'A small command group can use the normal Tab order. Use role="group" for that pattern and keep the set short.',
    `<div class="mono-toolbar" role="group" aria-label="Editor view">
  <strong class="mono-grow">Editor</strong>
  <button class="mono-btn mono-minimal" data-mono-press aria-pressed="true">Line numbers</button>
  <button class="mono-btn mono-minimal" data-mono-press>Wrap text</button>
</div>`,
    {
      variables: '--mono-border, --mono-spacing, --mono-surface',
      keyboard: 'Tab moves between commands. Enter and Space activate the focused command.',
    },
  ],
  [
    'command-palette',
    'Command palette',
    'لوحة الأوامر',
    'Find and run a command within a focused search dialog.',
    'ابحث عن أمر ونفّذه من لوحة بحث مركّزة.',
    'Use plain-text command buttons and a labelled search field. Include an empty state. The component does not claim a global keyboard shortcut.',
    `<button class="mono-btn mono-outlined" data-mono-open="commands">Find a command</button>
<dialog class="mono-dialog mono-command-palette" id="commands" aria-label="Commands">
  <input class="mono-input" type="search" aria-label="Filter commands" placeholder="Filter commands">
  <button data-mono-command="compact">Use compact density</button>
  <button data-mono-command="standard">Use standard density</button>
  <button data-mono-command="comfortable">Use comfortable density</button>
  <p data-mono-empty role="status" hidden>No matching commands.</p>
  <button class="mono-btn mono-flat" data-mono-close>Cancel</button>
</dialog>
<output>Current density is standard.</output>`,
    {
      height: 350,
      js: `document.querySelector('#commands').addEventListener('mono:command', event => {
  const density = event.detail.command
  document.body.dataset.monoDensity = density
  document.querySelector('output').value = 'Current density is ' + density + '.'
})`,
      api: 'new CommandPalette(dialog) extends Dialog. Listen for mono:command and read detail.command. Calling preventDefault() on the event keeps the dialog open.',
      keyboard:
        'Type to filter. Enter runs the first match from search. Up and Down move between commands. Escape closes.',
    },
  ],
  [
    'search-bar',
    'Search bar',
    'شريط البحث',
    'Submit a search query within a distinct search landmark.',
    'أرسل عبارة البحث من منطقة بحث واضحة المعالم.',
    'Include a label and an explicit submit button. The example filters local titles without sending queries over the network.',
    `<form role="search" class="mono-search-bar">
  <input type="search" class="mono-input" aria-label="Search titles" placeholder="Search titles">
  <button class="mono-btn mono-flat" type="submit">Search</button>
</form>
<p role="status">Design notes · Project brief · Team directory</p>`,
    {
      js: `const form = document.querySelector('form')
const results = document.querySelector('[role=status]')
const titles = results.textContent.split(' · ')
form.onsubmit = event => {
  event.preventDefault()
  const query = form.querySelector('input').value.trim().toLowerCase()
  results.textContent = titles.filter(t => t.toLowerCase().includes(query)).join(' · ') || 'No matching titles.'
}`,
      keyboard: 'Enter submits the search from the input.',
    },
  ],
  [
    'status-bar',
    'Status bar',
    'شريط الحالة',
    'Keep application state and secondary information in a compact row.',
    'اعرض حالة التطبيق ومعلوماته الثانوية في صف صغير.',
    'Place a live region only on meaningful changing text. Keep rapidly changing cursor positions outside it.',
    `<footer class="mono-status-bar">
  <span class="mono-indicator mono-success" role="status">All changes saved</span>
  <span>Line 14 · Column 8</span>
  <span>UTF-8</span>
</footer>`,
    { variables: '--mono-hover, --mono-border, --mono-spacing' },
  ],
  [
    'split-pane',
    'Split pane',
    'العرض المنقسم',
    'Let users adjust the space shared by two side-by-side regions.',
    'اسمح بضبط المساحة بين منطقتين متجاورتين باستخدام فاصل قابل للتحريك.',
    'Put the primary pane first, then a labelled separator and the detail pane. Set aria-valuenow to the initial primary width as a percentage from 0 to 90.',
    `<div class="mono-split-pane">
  <aside class="mono-p-2" id="files" aria-label="Files">Notes<br>Drafts<br>Archive</aside>
  <div role="separator" aria-label="Files" aria-controls="files" aria-valuenow="35" tabindex="0"></div>
  <article class="mono-p-2">Select a folder to review its contents.</article>
</div>`,
    {
      keyboard:
        'Drag the separator or press Left and Right. Enter collapses or restores the primary pane. Home and End move to the limits.',
      api: 'new SplitPane(container).resize(percent) updates the pane widths. The container emits mono:resize with detail.size. Call dispose() before removal.',
      variables: '--mono-primary, --mono-border',
    },
  ],
  [
    'resizable-panel',
    'Resizable panel',
    'لوحة قابلة لتغيير الحجم',
    'Allow native pointer resizing within a bounded region.',
    'غيّر أبعاد اللوحة ضمن حدود محددة باستخدام المؤشر أو أزرار تغيير الارتفاع.',
    'The resize handle depends on platform support. Provide equivalent controls for keyboard and touch users when resizing matters.',
    `<div class="mono-resizable" id="log" tabindex="0" role="region" aria-label="Build log">
  Reading sources…<br>Compiling styles…<br>Writing files…<br>Checking imports…<br>Done.
</div>
<button class="mono-btn mono-flat" aria-controls="log" data-height="200">Expand</button>
<button class="mono-btn mono-flat" aria-controls="log" data-height="100">Compact</button>
<button class="mono-btn mono-flat" aria-controls="log" data-width="100%">Full width</button>
<button class="mono-btn mono-flat" aria-controls="log" data-width="240px">Narrow</button>`,
    {
      height: 420,
      js: `document.querySelectorAll('[aria-controls="log"]').forEach(button => {
  button.onclick = () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'))
    if (button.dataset.height) panel.style.height = button.dataset.height + 'px'
    if (button.dataset.width) panel.style.width = button.dataset.width
  }
})`,
      keyboard:
        'Tab to the region to scroll. Use Expand or Compact to change the height. Use Full width or Narrow to change the width.',
    },
  ],
]
