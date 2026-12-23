const buttonOptions = {
  variables:
    '--mono-control-height, --mono-btn-radius, --mono-btn-color, --mono-primary, --mono-ripple-opacity',
  keyboard: 'Tab to the button. Enter and Space activate a native button.',
}
const toggle =
  'The data-mono-press attribute toggles aria-pressed and emits mono:change with detail.pressed.'
const fieldOptions = {
  variables: '--mono-control-height, --mono-field-border, --mono-field-background, --mono-radius',
}
const add =
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z"/></svg>'

export const actions = [
  [
    'button',
    'Button',
    'الزر',
    'Trigger an action with a native button and choose an emphasis that matches its importance.',
    'نفّذ إجراءً بزر واضح يبيّن أهمية المهمة.',
    'Use type="button" outside a submit action. Choose a small or large control with mono-small or mono-large. Pair aria-busy with disabled during a request.',
    `<div class="mono-cluster">
  <button type="button" class="mono-btn mono-small">Small</button>
  <button type="button" class="mono-btn">Default</button>
  <button type="button" class="mono-btn mono-large">Large</button>
  <button class="mono-btn" disabled>Unavailable</button>
  <button class="mono-btn" aria-busy="true" disabled>
    <span class="mono-spinner" aria-hidden="true"></span>Saving
  </button>
</div>
<output id="size"></output>`,
    {
      ...buttonOptions,
      js: `document.querySelectorAll('button:enabled').forEach(button => {
  button.onclick = () => {
    document.querySelector('#size').textContent = button.textContent + ' button activated.'
  }
})`,
    },
  ],
  [
    'raised-button',
    'Raised button',
    'الزر المرتفع',
    'Elevation separates the principal action from the surrounding surface.',
    'أبرز الإجراء الرئيسي بظل خفيف يميّزه عن السطح المحيط.',
    'Reserve the raised style for the next important action. Combine mono-raised with mono-primary or another semantic accent.',
    `<button type="button" class="mono-btn mono-raised mono-primary" data-mono-toggle="summary">
  View summary
</button>
<p id="summary" hidden>Four changes are ready to review.</p>`,
    {
      ...buttonOptions,
      api: 'data-mono-toggle names the disclosure target. Listen for mono:toggle and read detail.expanded.',
      variables: '--mono-primary, --mono-on-primary, --mono-btn-background, --mono-elevation-2',
    },
  ],
  [
    'flat-button',
    'Flat button',
    'الزر المسطح',
    'Offer a text action without adding another elevated surface.',
    'أضف إجراءً نصيًا بسيطًا بجوار المحتوى المرتبط به.',
    'Use a flat button inside a card or dialog. Keep the label specific to the action.',
    `<button type="button" class="mono-btn mono-flat" data-mono-toggle="changes">
  Show changes
</button>
<p id="changes" hidden>Added support for Arabic weekdays.</p>`,
    buttonOptions,
  ],
  [
    'outlined-button',
    'Outlined button',
    'الزر المحدد بإطار',
    'Show the boundary of a secondary action without a filled background.',
    'وضّح حدود الإجراء الثانوي بإطار رفيع.',
    'Use the outlined modifier when nearby content makes a flat action hard to pick out. Provide a stable label for a toggle.',
    `<button type="button" class="mono-btn mono-outlined" data-mono-press aria-pressed="false">
  Follow updates
</button>`,
    { ...buttonOptions, api: toggle },
  ],
  [
    'solid-button',
    'Solid button',
    'الزر الممتلئ',
    'Emphasize a frequent command with solid color and no shadow.',
    'استخدم لونًا ممتلئًا لتمييز أمر متكرر من دون ظل.',
    'A solid action suits a compact editor. Supply explicit text and a visible outcome in addition to semantic color.',
    `<button type="button" class="mono-btn mono-solid mono-secondary" data-mono-toggle="notes">
  Review notes
</button>
<p id="notes" hidden>Confirm the release date before sending invitations.</p>`,
    { ...buttonOptions, variables: '--mono-secondary, --mono-btn-background, --mono-btn-color' },
  ],
  [
    'minimal-button',
    'Minimal button',
    'الزر البسيط',
    'Fit a low-emphasis action into a dense toolbar or table.',
    'ضع إجراءً ثانويًا صغيرًا في شريط أدوات أو صف جدول.',
    'Choose this compact treatment for a supporting action with a clear label. Keep adequate space between adjacent touch targets.',
    `<button type="button" class="mono-btn mono-minimal" data-mono-press aria-pressed="false">
  Pin column
</button>`,
    { ...buttonOptions, api: toggle },
  ],
  [
    'icon-button',
    'Icon button',
    'زر الأيقونة',
    'Use a recognizable symbol for a compact, frequently repeated action.',
    'استخدم رمزًا مألوفًا لإجراء متكرر مع اسم واضح لقارئ الشاشة.',
    'Provide aria-label on the button itself. A tooltip can clarify the symbol for sighted users, but it cannot replace an accessible name.',
    `<button type="button" class="mono-btn mono-icon-btn" aria-label="Favorite" data-mono-press
  aria-pressed="false" data-mono-tooltip="Favorite">
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 1.8 15 8l7 1-5.1 5 1.2 7-6.1-3.4L5.9 21l1.2-7L2 9l7-1z"/>
  </svg>
</button>`,
    { ...buttonOptions, api: toggle },
  ],
  [
    'floating-action-button',
    'Floating action button',
    'زر الإجراء العائم',
    'Give one creation action a circular, raised target.',
    'خصص زرًا دائريًا عائمًا لإجراء إنشاء واحد.',
    'Use one per view. The example anchors the action to its container so the button does not block the rest of the document.',
    `<div class="notes">
  <button class="mono-btn mono-fab mono-primary" aria-label="New note" data-mono-toggle="note">
    ${add}
  </button>
  <label id="note" class="mono-field" hidden>Note
    <textarea class="mono-textarea"></textarea>
  </label>
</div>`,
    {
      ...buttonOptions,
      css: `.notes { position: relative; min-height: 180px; }
.notes .mono-fab { position: absolute; inset-inline-end: 0; inset-block-end: 0; }`,
    },
  ],
  [
    'button-group',
    'Button group',
    'مجموعة الأزرار',
    'Keep related controls together under one accessible group name.',
    'اجمع الأزرار المترابطة تحت اسم واحد يصف وظيفتها.',
    'Use independently pressed buttons for combinable options. Use radio buttons when choosing one option must clear another.',
    `<div class="mono-btn-group" role="group" aria-label="Text formatting">
  <button class="mono-btn mono-outlined" data-mono-press aria-pressed="true">Bold</button>
  <button class="mono-btn mono-outlined" data-mono-press>Italic</button>
  <button class="mono-btn mono-outlined" data-mono-press>Underline</button>
</div>`,
    { ...buttonOptions, api: toggle },
  ],
]

export const forms = [
  [
    'input',
    'Input',
    'حقل الإدخال',
    'Collect a short value with a persistent, visible label.',
    'اجمع قيمة قصيرة مع إبقاء تسمية الحقل ظاهرة.',
    'Choose a native type and autocomplete hint that match the value. Keep meaningful instructions outside the placeholder.',
    `<label class="mono-field">Contact name
  <input class="mono-input" name="contact" autocomplete="name" placeholder="Full name">
</label>`,
    fieldOptions,
  ],
  [
    'text-field',
    'Text field',
    'الحقل النصي',
    'Combine a label, underline, input and supporting text into one field.',
    'اربط حقل النص بتسمية واضحة ونص إرشادي تحته.',
    'Use aria-describedby to connect instructions to the input. The focus color updates without moving the label.',
    `<div class="mono-field mono-underlined">
  <label for="project-name">Project name</label>
  <input class="mono-input" id="project-name" aria-describedby="project-help" maxlength="40">
  <span id="project-help" class="mono-help">Up to 40 characters.</span>
</div>`,
    fieldOptions,
  ],
  [
    'textarea',
    'Textarea',
    'حقل النص متعدد الأسطر',
    'Give longer responses enough room to wrap onto several lines.',
    'وفّر مساحة كافية لكتابة الملاحظات الطويلة على عدة أسطر.',
    'Specify rows for a useful initial height. Keep vertical resizing available and use dir="auto" for mixed-language notes.',
    `<label class="mono-field" for="instructions">Delivery instructions
  <textarea class="mono-textarea" rows="4" id="instructions" dir="auto">Please use the east entrance.</textarea>
</label>`,
    fieldOptions,
  ],
  [
    'select',
    'Select',
    'قائمة الاختيار',
    'Let the browser present a short, fixed list of options.',
    'اعرض قائمة قصيرة من الخيارات المحددة باستخدام عنصر الاختيار الأصلي.',
    'Use an empty option and required when the first result should not be selected implicitly.',
    `<label class="mono-field">Frequency
  <select class="mono-select" name="frequency" required>
    <option value="">Choose a frequency</option>
    <option value="day">Daily</option>
    <option value="week">Weekly</option>
    <option value="month">Monthly</option>
  </select>
</label>`,
    {
      ...fieldOptions,
      keyboard: 'Use the platform’s select controls or type the first letters of an option.',
    },
  ],
  [
    'searchable-select',
    'Searchable select',
    'قائمة اختيار قابلة للبحث',
    'Filter a longer list while retaining a real select for form submission.',
    'ابحث في قائمة طويلة واختر إحدى القيم المتاحة لإرسالها في النموذج.',
    'Use one single-select element and a visible label. The editable query filters option labels. On blur an unfinished query returns to the selected value. For free-form entries, use autocomplete.',
    `<div class="mono-field">
  <label for="city">City</label>
  <select id="city" class="mono-select" name="city" data-mono-searchable data-mono-empty="No matching cities">
    <option value="alex">Alexandria</option>
    <option value="cai">Cairo</option>
    <option value="lux">Luxor</option>
    <option value="asw">Aswan</option>
  </select>
</div>`,
    {
      ...fieldOptions,
      height: 315,
      keyboard:
        'Type to filter. Up and Down move through options. Enter selects. Escape cancels the query.',
      api: 'new SearchSelect(select) exposes open(query), close(), refresh() and dispose(). A choice updates the select and dispatches native input and change events. Call refresh() after setting select.value in JavaScript.',
    },
  ],
  [
    'checkbox',
    'Checkbox',
    'خانة الاختيار',
    'Turn an independent option on or off.',
    'فعّل خيارًا مستقلًا أو ألغِ تحديده من خلال خانة اختيار.',
    'Wrap the input and text in one label to enlarge the target. A disabled option remains visible but cannot be changed.',
    `<div class="mono-stack">
  <label class="mono-check"><input type="checkbox" checked> Include comments</label>
  <label class="mono-check"><input type="checkbox"> Include revision history</label>
  <label class="mono-check"><input type="checkbox" disabled> Include private drafts</label>
</div>`,
    {
      keyboard: 'Space toggles the focused checkbox.',
      variables: '--mono-primary, --mono-control-height',
    },
  ],
  [
    'radio',
    'Radio group',
    'أزرار الاختيار',
    'Allow one choice among several visible alternatives.',
    'اسمح باختيار قيمة واحدة من مجموعة خيارات ظاهرة.',
    'Use a shared name for the group, a unique value per input and a legend that states the question.',
    `<fieldset class="mono-panel">
  <legend>Paper size</legend>
  <div class="mono-cluster">
    <label class="mono-radio"><input type="radio" name="size" value="A4" checked> A4</label>
    <label class="mono-radio"><input type="radio" name="size" value="A3"> A3</label>
    <label class="mono-radio"><input type="radio" name="size" value="letter"> Letter</label>
  </div>
</fieldset>`,
    { keyboard: 'Tab enters the group. Arrow keys change the selected radio button.' },
  ],
  [
    'switch',
    'Switch',
    'مفتاح التبديل',
    'Apply a binary setting immediately.',
    'غيّر إعدادًا ثنائيًا فورًا باستخدام مفتاح التبديل.',
    'Give the switch a label that stays the same in both states. The underlying checkbox keeps native form and keyboard behavior.',
    `<label class="mono-switch">
  <input type="checkbox" role="switch" name="notifications" checked>
  Desktop notifications
</label>`,
    {
      keyboard: 'Space changes the state. Listen for the native change event.',
      variables: '--mono-primary, --mono-muted, --mono-motion-duration',
    },
  ],
  [
    'slider',
    'Slider',
    'شريط التمرير',
    'Adjust a bounded number and display its current value.',
    'عدّل قيمة عددية ضمن نطاق محدد واعرض القيمة الحالية.',
    'Pair the range with a visible output. Use a numeric input instead when users need to enter a precise amount.',
    `<label for="zoom">Zoom</label> <output for="zoom" aria-hidden="true">100%</output>
<input class="mono-range" type="range" id="zoom" min="50" max="200" step="10" value="100" aria-valuetext="100%">`,
    {
      js: `const slider = document.querySelector('#zoom')
slider.oninput = () => {
  const percent = slider.value + '%'
  slider.setAttribute('aria-valuetext', percent)
  document.querySelector('output').value = percent
}`,
      keyboard: 'Arrow keys adjust the value. Home and End jump to the limits.',
      variables: '--mono-primary, --mono-control-height',
    },
  ],
  [
    'input-group',
    'Input group',
    'مجموعة الإدخال',
    'Join an editable value to a fixed prefix or unit.',
    'اجمع الحقل مع بادئة ثابتة أو وحدة قياس.',
    'Label the input independently of the group. Connect any unit or prefix through aria-describedby so it is also announced.',
    `<div class="mono-field">
  <label for="account">Username</label>
  <div class="mono-input-group">
    <span class="mono-addon" id="prefix">@</span>
    <input class="mono-input" id="account" autocomplete="username" aria-describedby="prefix">
  </div>
</div>`,
    fieldOptions,
  ],
  [
    'numeric-input',
    'Numeric input',
    'الإدخال العددي',
    'Accept a number with optional limits and a defined increment.',
    'أدخل رقمًا مع تحديد نطاقه ومقدار الزيادة.',
    'Set min, max and step on a native number input. Identifiers with leading zeroes belong in a text input.',
    `<label class="mono-field">Number of copies
  <input type="number" class="mono-input" min="1" max="50" step="1" value="2">
</label>`,
    { ...fieldOptions, keyboard: 'Use Up and Down for a step, or type the value.' },
  ],
  [
    'autocomplete',
    'Autocomplete',
    'الإكمال التلقائي',
    'Suggest common entries without preventing a custom answer.',
    'اقترح قيَمًا شائعة مع السماح بكتابة إجابة أخرى.',
    'Associate a datalist by ID. Suggestion display and assistive technology support vary by browser. Use a select when the value must match a known item.',
    `<label class="mono-field">Department
  <input class="mono-input" list="departments" name="department">
</label>
<datalist id="departments">
  <option value="Design"></option>
  <option value="Engineering"></option>
  <option value="Operations"></option>
</datalist>`,
    fieldOptions,
  ],
  [
    'date-picker',
    'Date picker',
    'منتقي التاريخ',
    'Use the platform calendar to enter a local date.',
    'اختر تاريخًا محليًا من خلال تقويم الجهاز.',
    'Native controls follow the browser locale. Read the value as a YYYY-MM-DD string when the date carries no time zone.',
    `<label class="mono-field">Visit date
  <input class="mono-input" type="date" name="visit" required>
</label>`,
    fieldOptions,
  ],
  [
    'time-picker',
    'Time picker',
    'منتقي الوقت',
    'Capture a wall-clock time independently of a date.',
    'حدد وقتًا محليًا من دون ربطه بتاريخ معين.',
    'The browser supplies the time picker. Set the step in seconds. This example allows quarter-hour intervals.',
    `<label class="mono-field">Departure time
  <input class="mono-input" type="time" name="departure" step="900" value="09:30">
</label>`,
    fieldOptions,
  ],
  [
    'validation',
    'Form validation',
    'التحقق من صحة النموذج',
    'Display localized browser validation messages next to the affected fields.',
    'اعرض رسالة الخطأ بلغة المتصفح بجانب الحقل المعني.',
    'Target a feedback ID with data-mono-error and aria-describedby. Keep native constraints in place, and validate submitted data on the server as well.',
    `<form class="mono-stack" data-mono-validate>
  <div class="mono-field">
    <label for="address">Email address</label>
    <input type="email" class="mono-input" id="address" name="email" required
      autocomplete="email" data-mono-error="email-error" aria-describedby="email-error">
    <span class="mono-error" id="email-error" aria-live="polite"></span>
  </div>
  <div class="mono-cluster">
    <button type="submit" class="mono-btn mono-raised">Check address</button>
    <button type="reset" class="mono-btn mono-flat">Clear</button>
  </div>
  <output></output>
</form>`,
    {
      height: 270,
      js: `const form = document.querySelector('form')
const result = form.querySelector('output')
form.onsubmit = event => {
  event.preventDefault()
  result.value = 'Valid email format.'
}
form.onreset = form.oninput = () => { result.value = '' }`,
      api: 'The data-mono-validate form listens for native invalid, input and reset events. Each invalid field gets aria-invalid until corrected or reset.',
      variables: '--mono-danger, --mono-field-border',
    },
  ],
]
