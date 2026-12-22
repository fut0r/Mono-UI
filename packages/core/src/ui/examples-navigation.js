const tabApi = {
  api: 'new Tabs(tablist) supports select(index), refresh() and dispose(). Changes emit mono:change with detail.index and detail.tab. Call refresh() after adding or removing a tab and panel.',
  keyboard:
    'Left and Right follow reading direction. Home and End move to the first and last enabled tabs. Set aria-orientation="vertical" to use Up and Down.',
  variables: '--mono-primary, --mono-muted, --mono-control-height',
}
const overlayApi = {
  api: 'new Dialog(dialog) exposes open(opener), close(value) and dispose(). Opening emits a cancelable mono:beforeopen and then mono:open. The mono:close event exposes detail.value.',
  keyboard: 'Tab stays inside the modal. Escape closes it and restores focus to the opener.',
  variables: '--mono-dialog-width, --mono-scrim, --mono-elevation-5',
}
const switchView = {
  js: `const navigation = document.querySelector('nav')
const heading = document.querySelector('h2')
navigation.onclick = event => {
  const item = event.target.closest('button')
  if (!item) return
  navigation.querySelector('[aria-current]')?.removeAttribute('aria-current')
  item.setAttribute('aria-current', 'page')
  heading.textContent = item.textContent.trim()
}`,
  variables: '--mono-hover, --mono-primary, --mono-control-height',
}
const views = `<button aria-current="page">Overview</button>
  <button>Members</button>
  <button>Activity</button>`
const heading = '<h2 class="mono-title" aria-live="polite">Overview</h2>'
const disclosure = `<button type="button" class="mono-btn mono-flat" data-mono-toggle="details">Details</button>`
const menuItems = `  <button role="menuitem">Rename</button>
  <button role="menuitem">Duplicate</button>
  <button role="menuitem" disabled>Archive</button>`
const menuApi = {
  js: `document.querySelector('[aria-haspopup="menu"]').addEventListener('mono:select', event => {
  document.querySelector('output').value = 'Selected ' + event.detail.item.textContent
})`,
  api: 'new Menu(trigger) exposes open(), close(restoreFocus) and dispose(). Listen on the trigger for mono:open, mono:close and mono:select. The selected button is detail.item.',
  keyboard:
    'Enter or Space opens the menu. Up, Down, Home, End and first-letter lookup move between commands. Escape returns to the trigger.',
  variables: '--mono-surface, --mono-elevation-4, --mono-control-height',
  height: 280,
}

export const navigation = [
  [
    'app-bar',
    'App bar',
    'شريط التطبيق',
    'Anchor the screen title and its most relevant action.',
    'اعرض عنوان الشاشة والإجراء الرئيسي في شريط التطبيق.',
    'Keep the title concise and let it wrap on narrow screens. Use the app bar for actions affecting the current screen.',
    `<header class="mono-app-bar">
  <h2 class="mono-app-bar-title">Team calendar</h2>
  ${disclosure}
</header>
<p id="details" hidden>All times are local to Cairo.</p>`,
    { variables: '--mono-primary, --mono-on-primary, --mono-elevation-2' },
  ],
  [
    'navbar',
    'Navbar',
    'شريط التنقّل',
    'Align a site identity and a compact row of destinations.',
    'ضع اسم الموقع ووجهاته الأساسية في صف واضح.',
    'Mark one current page with aria-current. Use links for real URLs and buttons to change views in the same document.',
    `<header class="mono-navbar">
  <strong class="mono-grow">Workspace</strong>
  <nav aria-label="Workspace" class="mono-nav">
    ${views}
  </nav>
</header>
${heading}`,
    switchView,
  ],
  [
    'sidebar',
    'Sidebar',
    'الشريط الجانبي',
    'Keep frequent destinations visible beside the active view.',
    'أبقِ الروابط المتكررة ظاهرة بجوار المحتوى الحالي.',
    'Use a sidebar when the screen can accommodate persistent navigation. Switch to a drawer where horizontal space is scarce.',
    `<div class="workspace">
  <aside class="mono-sidebar">
    <nav class="mono-nav" aria-label="Project">
      ${views}
    </nav>
  </aside>
  ${heading}
</div>`,
    {
      ...switchView,
      css: `.workspace {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}
.workspace aside { width: 160px; }`,
    },
  ],
  [
    'drawer',
    'Drawer',
    'درج التنقّل',
    'Reveal navigation from the starting edge on demand.',
    'أظهر التنقّل من حافة الشاشة عند الحاجة فقط.',
    'Use a native dialog for a blocking drawer. Add mono-end to move it to the ending edge. The data-mono-dismiss attribute also allows backdrop clicks to close it.',
    `<button class="mono-btn mono-outlined" data-mono-open="drawer">Browse folders</button>
<dialog class="mono-drawer" id="drawer" aria-label="Folders" data-mono-dismiss>
  <nav class="mono-nav" aria-label="Folders">
    <button value="Inbox" data-mono-close>Inbox</button>
    <button value="Sent" data-mono-close>Sent</button>
    <button value="Drafts" data-mono-close>Drafts</button>
    <button data-mono-close>Cancel</button>
  </nav>
</dialog>
<output></output>`,
    {
      ...overlayApi,
      variables: '--mono-scrim, --mono-surface, --mono-elevation-5',
      height: 300,
      js: `document.querySelector('dialog').addEventListener('mono:close', event => {
  if (event.detail.value) document.querySelector('output').value = event.detail.value
})`,
    },
  ],
  [
    'tabs',
    'Tabs',
    'علامات التبويب',
    'Switch between related panels without leaving the current context.',
    'تنقّل بين أقسام مرتبطة من دون مغادرة الصفحة.',
    'Assign a distinct ID to each tab and panel. Match aria-controls to the panel and provide a label on the tab list. Use tabs only for peer views.',
    `<div class="mono-tabs" role="tablist" aria-label="Account">
  <button role="tab" id="contact-tab" aria-selected="true" aria-controls="contact">Contact</button>
  <button role="tab" id="access-tab" aria-selected="false" aria-controls="access">Access</button>
  <button role="tab" id="billing-tab" aria-selected="false" aria-controls="billing" disabled>Billing</button>
</div>
<section id="contact" role="tabpanel" class="mono-tab-panel" tabindex="0" aria-labelledby="contact-tab">
  Change your email address in account settings.
</section>
<section id="access" role="tabpanel" class="mono-tab-panel" tabindex="0" aria-labelledby="access-tab" hidden>
  You have editor access.
</section>
<section id="billing" role="tabpanel" class="mono-tab-panel" tabindex="0" aria-labelledby="billing-tab" hidden>
  Contact a workspace owner for billing details.
</section>`,
    tabApi,
  ],
  [
    'breadcrumbs',
    'Breadcrumbs',
    'مسار التنقّل',
    'Show where a page sits in a hierarchy of sections.',
    'وضّح موضع الصفحة ضمن تسلسل أقسام الموقع.',
    'Link ancestors and identify the current location with aria-current. The separators follow reading direction.',
    `<nav aria-label="Breadcrumb">
  <ol class="mono-breadcrumbs">
    <li><a href="#projects">Projects</a></li>
    <li><a href="#atlas">Atlas</a></li>
    <li aria-current="page">Settings</li>
  </ol>
</nav>
<section id="projects">
  <h2 id="atlas" class="mono-title">Atlas settings</h2>
  <label class="mono-check"><input type="checkbox"> Keep a local backup</label>
</section>`,
    { variables: '--mono-muted, --mono-spacing' },
  ],
  [
    'pagination',
    'Pagination',
    'ترقيم الصفحات',
    'Move between numbered pages of a result set.',
    'انتقل بين صفحات النتائج المرقمة مع تمييز الصفحة الحالية.',
    'Give the navigation a contextual name and keep the current page synchronized with the displayed records.',
    `<nav class="mono-pagination" aria-label="Results">
  <button aria-label="Page 1" aria-current="page">1</button>
  <button aria-label="Page 2">2</button>
  <button aria-label="Page 3">3</button>
</nav>
<p role="status">Records 1 to 10 of 30</p>`,
    {
      js: `document.querySelector('nav').onclick = event => {
  const page = event.target.closest('button')
  if (!page) return
  document.querySelector('[aria-current]').removeAttribute('aria-current')
  page.setAttribute('aria-current', 'page')
  const end = Number(page.textContent) * 10
  document.querySelector('[role=status]').textContent = 'Records ' + (end - 9) + ' to ' + end + ' of 30'
}`,
      variables: '--mono-control-height, --mono-on-primary',
    },
  ],
  [
    'bottom-navigation',
    'Bottom navigation',
    'التنقّل السفلي',
    'Keep a few top-level destinations in easy reach on compact screens.',
    'ضع الوجهات الأساسية في أسفل الواجهة لتسهيل الوصول إليها.',
    'Use short labels and retain the current destination. This navigation stays in normal flow and can sit after the active panel.',
    `${heading}
<nav class="mono-bottom-nav" aria-label="Workspace">
  ${views}
</nav>`,
    switchView,
  ],
  [
    'navigation-list',
    'Navigation list',
    'قائمة التنقّل',
    'Organize related destinations inside a named navigation landmark.',
    'رتّب الوجهات المترابطة في قائمة تنقّل ذات اسم واضح.',
    'Use the navigation list on its own or inside mono-sidebar or mono-drawer. Allow items to wrap rather than truncate important names.',
    `<nav class="mono-nav" aria-label="Team">
  ${views}
</nav>
${heading}`,
    switchView,
  ],
  [
    'stepper',
    'Stepper',
    'مؤشر الخطوات',
    'Display numbered steps of a process with independently accessible panels.',
    'اعرض خطوات مرقمة تتيح مراجعة كل مرحلة من مراحل العملية.',
    'Use this tab-based stepper for revisitable steps. Validate required fields separately before a final submission.',
    `<div class="mono-stepper" role="tablist" aria-label="Booking">
  <button role="tab" id="route-step" aria-controls="route" aria-selected="true">Route</button>
  <button role="tab" id="date-step" aria-controls="day" aria-selected="false">Date</button>
</div>
<div id="route" class="mono-tab-panel" role="tabpanel" aria-labelledby="route-step">
  <label class="mono-field">Destination<input class="mono-input" value="Alexandria"></label>
</div>
<div id="day" class="mono-tab-panel" role="tabpanel" aria-labelledby="date-step" hidden>
  <label class="mono-field">Departure<input type="date" class="mono-input"></label>
</div>`,
    tabApi,
  ],
]

export const surfaces = [
  [
    'card',
    'Card',
    'البطاقة',
    'Collect a title, a short explanation and related actions on one surface.',
    'اجمع العنوان والوصف والإجراءات المرتبطة في بطاقة واحدة.',
    'Use a real heading at the appropriate document level. Reserve the action row for controls that affect the card content.',
    `<article class="mono-card">
  <p class="mono-card-header">Workspace</p>
  <h2 class="mono-card-title">Project settings</h2>
  <p class="mono-card-body">Manage who can edit this collection.</p>
  <div class="mono-card-actions">
    <button class="mono-btn mono-flat" data-mono-toggle="members">View members</button>
  </div>
  <p id="members" hidden>Salma and Adam have editor access.</p>
</article>`,
    {
      height: 300,
      variables: '--mono-card-background, --mono-card-padding, --mono-card-shadow, --mono-radius',
    },
  ],
  [
    'panel',
    'Panel',
    'اللوحة',
    'Separate a named block of controls with a header and a quiet border.',
    'افصل مجموعة من عناصر التحكم بعنوان وحدود بسيطة.',
    'Use a panel inside dense settings or data views. Additional elevation is unnecessary when borders already separate adjacent sections.',
    `<section class="mono-panel">
  <h2 class="mono-panel-header">Export settings</h2>
  <div class="mono-panel-body">
    <label class="mono-check"><input type="checkbox" checked> Include a cover page</label>
  </div>
</section>`,
    { variables: '--mono-hover, --mono-border, --mono-radius' },
  ],
  [
    'paper',
    'Paper',
    'سطح ورقي',
    'Place unstructured content on a lightly elevated surface.',
    'اعرض المحتوى على سطح بظل خفيف.',
    'Use the paper class as a neutral base. Elevation utilities can change shadow depth without altering content structure.',
    `<section class="mono-paper mono-elevation-2">
  <h2 class="mono-title">Reading list</h2>
  <p>Three articles are available offline.</p>
</section>`,
    { variables: '--mono-surface, --mono-elevation-1, --mono-radius' },
  ],
  [
    'accordion',
    'Accordion',
    'الأقسام المتتابعة',
    'Let readers reveal one section of related information at a time.',
    'اعرض قسمًا واحدًا من مجموعة أقسام مترابطة في كل مرة.',
    'Give the native details elements the same unique name to group them in supporting browsers. Older browsers can leave multiple sections open.',
    `<div class="mono-accordion">
  <details class="mono-expansion" name="delivery" open>
    <summary>Delivery times</summary>
    <div class="mono-panel-body">Most orders arrive in three working days.</div>
  </details>
  <details class="mono-expansion" name="delivery">
    <summary>Collection points</summary>
    <div class="mono-panel-body">Collect your order from the front desk.</div>
  </details>
</div>`,
    {
      height: 280,
      keyboard: 'Tab between summaries. Enter or Space toggles the focused section.',
      api: 'Use the native open property and listen for the toggle event on each details element.',
    },
  ],
  [
    'expansion-panel',
    'Expansion panel',
    'اللوحة القابلة للتوسيع',
    'Keep optional details available beside the relevant decision.',
    'أظهر التفاصيل الإضافية عند الطلب بجوار القرار المرتبط بها.',
    'Use a concise summary that makes sense while collapsed. Keep critical instructions and errors visible outside the panel.',
    `<details class="mono-expansion">
  <summary>Storage details</summary>
  <div class="mono-panel-body">Images use 42 MB. Documents use 18 MB.</div>
</details>`,
    {
      keyboard: 'Activate the summary with Enter or Space.',
      api: 'Read or set details.open. The native toggle event reports state changes.',
    },
  ],
  [
    'well',
    'Well',
    'السطح الغائر',
    'Distinguish secondary information with a recessed background.',
    'ميّز المعلومات الثانوية بخلفية غائرة.',
    'Use a well for short technical information that supports the task. Use a callout for a warning or important notice.',
    `<div class="mono-well">
  <strong>Last export</strong>
  <div>meeting-notes.pdf · 128 KB</div>
</div>`,
    { variables: '--mono-hover, --mono-border, --mono-radius' },
  ],
]

export const overlays = [
  [
    'dialog',
    'Modal dialog',
    'مربع الحوار',
    'Request a focused decision while the rest of the page is inert.',
    'اطلب قرارًا محددًا في مربع حوار يعطّل التفاعل مع بقية الصفحة مؤقتًا.',
    'Give the native dialog a name, a safe initial focus target and a visible way to cancel. Choose specific verbs for each outcome.',
    `<button type="button" class="mono-btn mono-raised" data-mono-open="settings-dialog">Review changes</button>
<dialog class="mono-dialog" id="settings-dialog" aria-labelledby="settings-title">
  <h2 class="mono-dialog-title" id="settings-title">Apply changes?</h2>
  <p>Team members will see the new project title.</p>
  <div class="mono-dialog-actions">
    <button class="mono-btn mono-flat" data-mono-close value="cancel">Cancel</button>
    <button class="mono-btn mono-raised" data-mono-close value="apply">Apply</button>
  </div>
</dialog>
<output></output>`,
    {
      ...overlayApi,
      height: 340,
      js: `const dialog = document.querySelector('dialog')
dialog.addEventListener('mono:open', () => {
  dialog.querySelector('[value="cancel"]').focus()
})
dialog.addEventListener('mono:close', event => {
  document.querySelector('output').value = event.detail.value === 'apply'
    ? 'Changes applied.' : 'No changes made.'
})`,
    },
  ],
  [
    'dropdown',
    'Dropdown',
    'القائمة المنسدلة',
    'Expand an inline set of choices under a trigger.',
    'افتح قائمة خيارات ضمن تدفق الصفحة أسفل زر التحكم.',
    'Use a disclosure for ordinary controls and links. The target stays in document flow and uses the native Tab order. Use Menu for an arrow-key command list.',
    `<button class="mono-btn mono-outlined" data-mono-toggle="filters">Filter results</button>
<div id="filters" class="mono-paper mono-stack" hidden>
  <label class="mono-check"><input type="checkbox"> Owned by me</label>
  <label class="mono-check"><input type="checkbox"> Updated today</label>
</div>`,
    {
      height: 270,
      api: 'Set data-mono-toggle to the target ID. The trigger synchronizes aria-expanded and emits mono:toggle with detail.expanded and detail.panel.',
      keyboard: 'Enter and Space open or close the disclosure. Tab moves into the options.',
    },
  ],
  [
    'menu',
    'Menu',
    'قائمة الأوامر',
    'Present a short, keyboard-navigable list of commands.',
    'اعرض أوامر مختصرة يمكن التنقّل بينها باستخدام لوحة المفاتيح.',
    'Point one or more named triggers at the same menu ID. Use native buttons with role="menuitem" for the commands. Listen for mono:select on the trigger that opened the menu.',
    `<button class="mono-btn mono-outlined" data-mono-menu="actions">File actions</button>
<div class="mono-menu" id="actions" aria-label="File actions" hidden>
${menuItems}
</div>
<output></output>`,
    menuApi,
  ],
  [
    'context-menu',
    'Context menu',
    'القائمة السياقية',
    'Place item-specific actions near a pointer or keyboard target.',
    'ضع أوامر العنصر بالقرب من موضع المؤشر أو عنصر التركيز.',
    'Attach context actions only to a dedicated control. A normal click on the same button offers an alternative for touch and keyboard users.',
    `<button class="mono-btn mono-outlined" data-mono-context="file-menu">Notes.txt actions</button>
<div class="mono-menu" id="file-menu" aria-label="Notes.txt" hidden>
${menuItems}
</div>
<output></output>`,
    {
      ...menuApi,
      keyboard:
        'Right-click the button, press Shift + F10, or activate the button normally. Arrow keys navigate and Escape closes.',
    },
  ],
  [
    'tooltip',
    'Tooltip',
    'تلميح الأداة',
    'Show a short explanation on focus or hover.',
    'اعرض شرحًا قصيرًا عند التركيز أو مرور المؤشر.',
    'Keep the trigger independently understandable. Tooltip content is plain text. Use a popover for interactive help.',
    `<button class="mono-btn mono-outlined" data-mono-tooltip="Keep this article at the top"
  data-mono-press aria-pressed="false">Pin article</button>`,
    {
      keyboard: 'Focus displays the tooltip. Escape dismisses it without moving focus.',
      api: 'new Tooltip(trigger) reads data-mono-tooltip and exposes open(), close() and dispose(). Listen for mono:open and mono:close on the trigger.',
      variables: '--mono-text, --mono-surface, --mono-z-tooltip',
    },
  ],
  [
    'popover',
    'Popover',
    'النافذة المنبثقة',
    'Attach an interactive, nonmodal surface to a trigger.',
    'أضف نافذة تفاعلية صغيرة مرتبطة بزر من دون تعطيل الصفحة.',
    'Keep the panel immediately after its trigger for predictable keyboard order. Opening another menu or popover dismisses the previous one.',
    `<button class="mono-btn mono-outlined" data-mono-popover="display">Display options</button>
<div class="mono-popover" id="display" hidden>
  <label class="mono-check"><input type="checkbox" checked> Show timestamps</label>
  <div><button class="mono-btn mono-flat" data-mono-close>Done</button></div>
</div>`,
    {
      height: 290,
      keyboard:
        'Activate the trigger, then Tab to enter the panel. Escape dismisses it and returns focus.',
      api: 'new Popover(trigger) exposes open(), close(restoreFocus) and dispose(). The trigger emits mono:open and mono:close with detail.panel.',
      variables: '--mono-popover-width, --mono-elevation-4, --mono-z-menu',
    },
  ],
  [
    'backdrop',
    'Backdrop',
    'خلفية الحوار',
    'Dim the page behind a modal with a theme-specific scrim.',
    'خفّف سطوع الصفحة خلف مربع الحوار باستخدام لون شبه شفاف.',
    'Use the native modal backdrop for focus containment and stacking. The mono-backdrop class alone only paints a layer. Enable click dismissal only where losing the dialog is harmless.',
    `<button class="mono-btn mono-outlined" data-mono-open="preview">Preview backdrop</button>
<dialog class="mono-dialog" id="preview" aria-label="Preview" data-mono-dismiss>
  <p>Click the shaded area or choose Close.</p>
  <button class="mono-btn mono-flat" data-mono-close>Close</button>
</dialog>`,
    { ...overlayApi, height: 310, css: '#preview { --mono-scrim: rgb(24 38 70 / 60%); }' },
  ],
]
