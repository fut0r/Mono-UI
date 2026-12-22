// Each lesson couples one working change to a way to verify it.
export function course(ar = false) {
  const t = (en, arabic) => (ar ? arabic : en)
  const checks = [
    t(
      'The first press sets aria-pressed to true. Press Space again and confirm the button returns to false without reloading the page.',
      'تضبط الضغطة الأولى aria-pressed على true. اضغط المسافة مجددًا وتحقق من عودة القيمة إلى false دون إعادة تحميل الصفحة.',
    ),
    t(
      'The title stays the same size as the shadow changes. Compare the gap around it before and after increasing the padding.',
      'يبقى حجم العنوان ثابتًا عند تغيير الظل. قارن المسافة حوله قبل زيادة الحشوة وبعدها.',
    ),
    t(
      'After changing the spans to 4 and 8, check both widths. At 375px each region fills a row. At 768px they share a row and the second region spans twice as many tracks.',
      'بعد تخصيص أربعة أعمدة للمنطقة الأولى وثمانية للثانية، تأكّد من أن كل منطقة تشغل صفًا عند عرض 375 بكسل، وأن المنطقتين تتجاوران عند عرض 768 بكسل.',
    ),
    t(
      'Reset restores the initial empty value. A change of button style leaves this behavior intact.',
      'يُفرغ زر إعادة الضبط الحقل حتى بعد تغيير نمط الزر.',
    ),
    t(
      'Open one section and close the other. Inspect both triggers to confirm that aria-expanded matches each visible region.',
      'افتح قسمًا وأغلق الآخر. تحقّق من تطابق aria-expanded على كل زر مع ظهور القسم المرتبط به.',
    ),
    t(
      'Each opening produces one open event. Both dismissal paths should update the output once and return focus to the trigger.',
      'يصدر حدث واحد عند كل فتح. حدّث النتيجة مرة واحدة عند الإغلاق بكلتا الطريقتين وتحقّق من عودة التركيز إلى زر الفتح.',
    ),
    t(
      'The two invalid inputs keep focus in the field. A valid address clears aria-invalid and reaches the form submit handler.',
      'يبقى التركيز في الحقل عند إدخال القيمتين غير الصالحتين. يمسح العنوان الصحيح aria-invalid ويتيح تنفيذ معالج الإرسال.',
    ),
    t(
      'The new glyph appears beside the same text. Inspect the accessible name and confirm it contains only the action label.',
      'يظهر الرمز الجديد بجوار النص نفسه. افحص الاسم الميسّر وتحقّق من اقتصاره على تسمية الإجراء.',
    ),
    t(
      'The ascending order is 4, 12, 20. Reverse it and verify that the column header now has aria-sort="descending".',
      'الترتيب التصاعدي هو 4 ثم 12 ثم 20. اعكسه وتحقّق من السمة aria-sort="descending" على عنوان العمود.',
    ),
    t(
      'Reopen the list after confirming a city. The selected result and the original select must agree. Escape dismisses a new search without changing that choice.',
      'افتح القائمة بعد تأكيد المدينة. يجب أن تتطابق النتيجة المحددة وقيمة select الأصلية. يلغي مفتاح الهروب البحث التالي مع الحفاظ على الاختيار.',
    ),
    t(
      'Only the inner region changes color. Move the theme attribute to the outer container to see how inheritance changes the result.',
      'يتغير لون القسم الداخلي فقط. انقل سمة المظهر إلى الحاوية الخارجية ولاحظ أثر التوارث.',
    ),
    t(
      'Check normal, pressed and focused states on the new background. Text and the focus outline should remain distinguishable.',
      'افحص الزر في وضعه العادي وعند الضغط والتركيز على الخلفية الجديدة. ينبغي أن يظل النص وحدود التركيز واضحين.',
    ),
    t(
      'The dark surface persists as the control height changes. Edit the nested density attribute because it overrides the preview setting.',
      'يبقى السطح داكنًا مع تغير ارتفاع الحقل. عدّل سمة الكثافة الداخلية لأنها تتقدّم على إعداد المعاينة.',
    ),
    t(
      'The paragraph reads from right to left while the Latin letters and digits inside bdi keep their own order. Check the final punctuation.',
      'تُقرأ الفقرة من اليمين وتحتفظ الحروف اللاتينية والأرقام داخل bdi بترتيبها. افحص موضع علامة الوقف الأخيرة.',
    ),
    t(
      'While collapsed, Tab skips the field. After opening it, Tab reaches the field and Shift+Tab returns to the button.',
      'يتجاوز Tab الحقل عند طيه. بعد الفتح يصل إليه Tab ويعود Shift+Tab إلى الزر.',
    ),
    t(
      'After remounting, the new button starts unpressed. One click marks it pressed. Two handlers would immediately undo that change.',
      'بعد إعادة التركيب يبدأ الزر الجديد غير مضغوط. نقرة واحدة تغيّر حالته. لو تكرر المعالج لعادت الحالة مباشرة إلى البداية.',
    ),
    t(
      'The anchor keeps its outline and moves to the note without JavaScript. In a separate build, check that unused table styles are absent.',
      'يحتفظ الرابط بإطاره وينتقل إلى الملاحظة دون JavaScript. في نسخة مستقلة تحقّق من غياب تنسيقات الجداول غير المستخدمة.',
    ),
    t(
      'Reload the deployed index with caching disabled. Check that the stylesheet response contains CSS and that any loaded fonts resolve from the correct folder.',
      'أعد تحميل الصفحة المنشورة بعد تعطيل التخزين المؤقت. تأكد من احتواء استجابة التنسيق على CSS ومن صحة مجلد الخطوط المحمّلة.',
    ),
    t(
      'The second card has its own accent. Toggle RTL and confirm that both start borders move with the writing direction.',
      'للبطاقة الثانية لون مميز مستقل. بدّل اتجاه الكتابة وتحقّق من انتقال حافة البداية في البطاقتين.',
    ),
    t(
      'Clear a completed task and check that focus returns to the input. A title containing <b> must display those characters literally. Reloading clears the in-memory list.',
      'احذف مهمة مكتملة وتحقّق من عودة التركيز إلى حقل الإدخال. يجب عرض <b> في العنوان كأحرف عادية. تُمحى القائمة الموجودة في الذاكرة عند إعادة تحميل الصفحة.',
    ),
  ]
  const rows = [
    [
      t('First page', 'الصفحة الأولى'),
      '/installation/',
      t(
        'Extract the distribution and link css/mono.css in the document head. Add the script with defer so it finds the controls after parsing.',
        'فكّ ضغط الحزمة واربط ملف css/mono.css في رأس الصفحة. استخدم defer ليعمل السكربت بعد تحليل عناصر الصفحة.',
      ),
      t(
        'A colored button alone does not toggle. Include the script and data-mono-press.',
        'لن يتبدل الزر بمجرد تلوينه. أضف السكربت والسمة data-mono-press.',
      ),
      t(
        'Rename the button and check its pressed state with Space.',
        'غيّر تسمية الزر واختبر حالته بمفتاح المسافة.',
      ),
      `<button class="mono-btn mono-primary mono-raised" data-mono-press aria-pressed="false">${t('Pin this page', 'تثبيت الصفحة')}</button>`,
    ],
    [
      t('Type, color and depth', 'الخط واللون والظل'),
      '/foundations/',
      t(
        'Start with a paper surface. Use a title role for its label and muted text for the date.',
        'ابدأ بسطح ورقي. اختر نمط العنوان للاسم ولونًا هادئًا للتاريخ.',
      ),
      t(
        'The elevation utility needs css/utilities.css. Do not rely on a shadow to signal focus.',
        'يتطلب الظل ملف css/utilities.css. لا تعتمد عليه وحده لتوضيح التركيز.',
      ),
      t(
        'Compare elevation 1 and 3, then increase the padding to mono-p-4.',
        'قارن مستويي الظل 1 و3 ثم زد الحشوة إلى mono-p-4.',
      ),
      `<article class="mono-paper mono-elevation-1 mono-p-3">
  <h2 class="mono-title">${t('Museum opening', 'افتتاح المتحف')}</h2>
  <time class="mono-text-muted" datetime="2027-01-08">${t('8 January', '٨ يناير')}</time>
</article>`,
    ],
    [
      t('A responsive grid', 'شبكة متجاوبة'),
      '/layout/',
      t(
        'Inside a container, give each direct child of a row six tracks from the small breakpoint. They stack by default.',
        'ضع صفًا داخل حاوية وخصّص لكل ابن مباشر ستة أعمدة بدءًا من العرض الصغير. تتراص العناصر قبل ذلك.',
      ),
      t(
        'Place the column on the immediate child of the row.',
        'طبّق فئة العمود على الابن المباشر للصف.',
      ),
      t(
        'Try 375 and 768 pixels. Change the split to four and eight tracks.',
        'جرّب عرض 375 ثم 768 بكسل. وزّع الأعمدة بنسبة أربعة إلى ثمانية.',
      ),
      `<main class="mono-container">
  <div class="mono-row">
    <div class="mono-col-sm-6 mono-well">${t('Local', 'محلي')}</div>
    <div class="mono-col-sm-6 mono-well">${t('Regional', 'إقليمي')}</div>
  </div>
</main>`,
    ],
    [
      t('Compose a search field', 'بناء حقل بحث'),
      '/components/search-bar/',
      t(
        'Pair an explicit label with a search field. A cluster lets a secondary action wrap when space is limited.',
        'اربط حقل البحث بتسمية واضحة. تسمح المجموعة بانتقال الزر لسطر جديد عند ضيق المساحة.',
      ),
      t(
        'Set the button type so clearing a value does not submit the form.',
        'حدّد نوع الزر حتى لا يرسل النموذج عند مسح القيمة.',
      ),
      t(
        'Type a phrase and reset it. Try the outlined button style.',
        'اكتب عبارة وامسحها ثم جرّب الزر المحدّد بإطار.',
      ),
      `<form class="mono-cluster">
  <label>${t('Find a station', 'ابحث عن محطة')}<input type="search" class="mono-input"></label>
  <button class="mono-btn mono-flat" type="reset">${t('Clear', 'مسح')}</button>
</form>`,
    ],
    [
      t('Navigation and structure', 'التنقل وبنية التطبيق'),
      '/layout/',
      t(
        'Give the toolbar a clear label. A disclosure changes the visibility of the region identified by its target.',
        'سمِّ شريط الأدوات. يتحكم الزر في ظهور القسم الذي يطابق معرّفه.',
      ),
      t(
        'Target IDs have to be unique. Write the ID without a hash.',
        'يجب أن يكون المعرّف فريدًا. اكتبه دون علامة المربع.',
      ),
      t(
        'Add a second independent disclosure. Verify both states with Enter.',
        'أضف زر كشف مستقلًا واختبر الحالتين بمفتاح الإدخال.',
      ),
      `<header class="mono-toolbar"><button class="mono-btn" data-mono-toggle="inbox">${t('Inbox', 'البريد الوارد')}</button></header>
<section id="inbox" class="mono-paper" hidden>${t('No unread messages', 'لا رسائل غير مقروءة')}</section>`,
    ],
    [
      t('Listen for events', 'الاستماع للأحداث'),
      '/api/',
      t(
        'Open a native dialog through a trigger. In JavaScript, subscribe to mono:close on the dialog before interacting.',
        'افتح حوارًا أصليًا بزر. استمع إلى الحدث mono:close على عنصر الحوار قبل التفاعل.',
      ),
      t(
        'Listen on the dialog or an ancestor, since a sibling button will miss the event.',
        'اربط مستمع الحدث بالحوار أو بأحد العناصر التي تحتويه، فالزر المجاور لا يستقبل الحدث.',
      ),
      t(
        'Update the output on mono:open as well. Compare Escape and Close.',
        'حدّث النتيجة عند mono:open أيضًا. قارن بين مفتاح الهروب وزر الإغلاق.',
      ),
      `<button class="mono-btn mono-raised" data-mono-open="details">${t('Details', 'التفاصيل')}</button>
<dialog id="details" class="mono-dialog" aria-label="${t('Details', 'التفاصيل')}">
  <p>${t('Delivery takes two days.', 'يستغرق التوصيل يومين.')}</p>
  <button class="mono-btn" data-mono-close>${t('Close', 'إغلاق')}</button>
</dialog>
<output aria-live="polite"></output>`,
      `document.querySelector('dialog').addEventListener('mono:close', () => {
  document.querySelector('output').value = '${t('Closed', 'أُغلق الحوار')}'
})`,
    ],
    [
      t('Validate at the field', 'التحقق من الحقول'),
      '/components/validation/',
      t(
        'Connect a required email input to an error message by ID. Submit to read the browser’s localized feedback.',
        'اربط حقل البريد الإلزامي برسالة خطأ عبر المعرّف. أرسل النموذج لرؤية رسالة المتصفح.',
      ),
      t(
        'Keep the required attribute. Styling alone cannot enforce a constraint.',
        'أبقِ السمة required، فالتنسيق وحده لا يفرض شرطًا.',
      ),
      t(
        'Test a blank value, a partial address and a valid example.com address.',
        'اختبر قيمة فارغة وعنوانًا ناقصًا ثم بريدًا صالحًا على example.com.',
      ),
      `<form data-mono-validate class="mono-stack">
  <label>${t('Email', 'البريد الإلكتروني')}<input class="mono-input" type="email" required data-mono-error="hint" aria-describedby="hint"></label>
  <output id="hint" aria-live="polite"></output>
  <button class="mono-btn mono-solid">${t('Check', 'تحقق')}</button>
</form>`,
      `document.querySelector('form').onsubmit = event => {
  event.preventDefault()
  document.querySelector('output').value = '${t('Valid address', 'عنوان صالح')}'
}`,
    ],
    [
      t('Icons with names', 'تسمية الأيقونات'),
      '/icons/',
      t(
        'Import icons/material/index.css. Pair the icon with visible text. Screen readers should hear the label only once.',
        'حمّل icons/material/index.css وأضف نصًا مرئيًا إلى الأيقونة كي ينطق قارئ الشاشة الاسم مرة واحدة.',
      ),
      t(
        'Avoid hiding the button itself from assistive technology.',
        'أخفِ الأيقونة الزخرفية عن التقنيات المساعدة واترك الزر متاحًا.',
      ),
      t(
        'Pick a different glyph in the icon browser and paste its class list.',
        'اختر رمزًا من المستعرض والصق فئاته.',
      ),
      `<button class="mono-btn mono-outlined" data-mono-press aria-pressed="false">
  <span class="mono-material mono-material-star" aria-hidden="true"></span>
  ${t('Favorite', 'المفضلة')}
</button>`,
    ],
    [
      t('Sort a data table', 'ترتيب جدول البيانات'),
      '/components/interactive-table/',
      t(
        'Put a button inside a column header and sort a numeric column. The component updates aria-sort with the current direction.',
        'ضع زرًا في رأس العمود الرقمي لترتيب القيم. يحدّث المكوّن السمة aria-sort.',
      ),
      t(
        'Use a raw numeric data-mono-value when rendering a formatted currency.',
        'عند عرض عملة منسقة، استخدم رقمًا خامًا في data-mono-value.',
      ),
      t(
        'Add a row for 12 units. Test ascending and descending order.',
        'أضف صفًا بقيمة 12 واختبر الاتجاهين.',
      ),
      `<table class="mono-table" data-mono-table>
  <thead><tr><th>${t('Item', 'الصنف')}</th><th data-mono-sort="number"><button>${t('Units', 'العدد')} ↕</button></th></tr></thead>
  <tbody><tr><td>${t('Pens', 'أقلام')}</td><td>20</td></tr>
  <tr><td>${t('Books', 'كتب')}</td><td>4</td></tr></tbody>
</table>`,
    ],
    [
      t('Search long lists', 'البحث في القوائم الطويلة'),
      '/components/searchable-select/',
      t(
        'Enhance a native select. The original options remain the source of the values submitted by the form.',
        'حسّن قائمة اختيار أصلية. تبقى الخيارات الأصلية مصدر القيم المرسلة.',
      ),
      t(
        'Use one selection per field. Multiple selection is not part of this control.',
        'اختر قيمة واحدة في الحقل، فهو لا يدعم الاختيار المتعدد.',
      ),
      t(
        'Search by a partial name and choose a result with the arrow keys and Enter.',
        'ابحث بجزء من الاسم واختر نتيجة بالأسهم ومفتاح الإدخال.',
      ),
      `<label for="city">${t('City', 'المدينة')}</label>
<select id="city" name="city" class="mono-select" data-mono-searchable>
  <option>${t('Cairo', 'القاهرة')}</option>
  <option>${t('Alexandria', 'الإسكندرية')}</option>
  <option>${t('Aswan', 'أسوان')}</option>
</select>`,
      '',
      '',
      340,
    ],
    [
      t('Scope a theme', 'حصر المظهر في قسم'),
      '/customization/',
      t(
        'Apply the theme to a parent and opt in to the app background. Compare the nested sample with the outer page.',
        'ضع المظهر على العنصر الأب وطبّق خلفية التطبيق. قارن العينة الداخلية بالصفحة.',
      ),
      t(
        'A named theme supplies its own palette. Override the color on that scope.',
        'لكل مظهر لوحة ألوانه. عدّل اللون داخل النطاق نفسه.',
      ),
      t(
        'Switch professional to contrast. Verify the surrounding text is unchanged.',
        'بدّل professional إلى contrast وتأكد من ثبات النص المحيط.',
      ),
      `<p>${t('Standard account', 'حساب عادي')}</p>
<div class="mono-app mono-p-3" data-mono-theme="professional">
  <button class="mono-btn mono-raised" aria-pressed="false" data-mono-press>${t('Priority', 'أولوية')}</button>
</div>`,
    ],
    [
      t('Define a token', 'تعريف خاصية تصميم'),
      '/tokens/',
      t(
        'Assign a primary color and shape to a project section. The button inherits both properties.',
        'حدّد لونًا أساسيًا وشكلًا لقسم المشروع. يرث الزر الخاصيتين.',
      ),
      t(
        'Changing the primary color can reduce contrast. Check the foreground too.',
        'قد يقلل تعديل اللون الأساسي التباين. افحص لون النص أيضًا.',
      ),
      t(
        'Set --mono-primary to a pale color and choose a darker --mono-on-primary.',
        'جرّب لونًا فاتحًا للخاصية --mono-primary واختر لونًا داكنًا للخاصية --mono-on-primary.',
      ),
      `<div class="station"><button class="mono-btn mono-raised" data-mono-press aria-pressed="false">${t('Save station', 'حفظ المحطة')}</button></div>`,
      '',
      '.station { --mono-primary: #00695c; --mono-on-primary: #fff; --mono-radius: 6px; }',
    ],
    [
      t('Density and dark surfaces', 'الكثافة والأسطح الداكنة'),
      '/studio/theme/',
      t(
        'Set the surface palette and control dimensions independently. A compact toolbar can live inside a comfortable page.',
        'حدّد ألوان الأسطح وأبعاد الحقول على نحو مستقل. يمكن دمج شريط مدمج في صفحة واسعة.',
      ),
      t(
        'Keep touch targets large enough when reducing space.',
        'احرص على مساحة لمس كافية عند تقليل التباعد.',
      ),
      t(
        'Compare compact, standard and comfortable. Measure a control in each mode.',
        'قارن حالات الكثافة الثلاث وقس ارتفاع الحقل في كل حالة.',
      ),
      `<div class="mono-app mono-p-3" data-mono-theme="dark" data-mono-density="compact">
  <label>${t('Filter', 'تصفية')}<input class="mono-input" type="search"></label>
</div>`,
    ],
    [
      t('Arabic interfaces', 'الواجهات العربية'),
      '/usage/',
      t(
        'Set lang and dir on the region. Arabic line height leaves room for marks. Isolate the tracking ID inside bdi.',
        'حدّد اللغة والاتجاه على القسم. يسمح ارتفاع السطر بالتشكيل. اعزل رقم التتبع داخل bdi.',
      ),
      t(
        'Text alignment alone does not change reading direction.',
        'محاذاة النص وحدها لا تغيّر اتجاه القراءة.',
      ),
      t(
        'Replace the code with a long Latin identifier and try narrow widths.',
        'استبدل الرمز بمعرّف لاتيني طويل وجرّب العرض الضيق.',
      ),
      '<article lang="ar" dir="rtl" class="mono-type mono-paper"><h2 class="mono-title">حالة الطلب</h2><p>وصلت الشحنة <bdi>CA-308</bdi> إلى مركز التوزيع.</p></article>',
    ],
    [
      t('Keyboard testing', 'اختبار لوحة المفاتيح'),
      '/api/',
      t(
        'Make the trigger a real button. Tab into it, press Space and check the expanded announcement.',
        'استخدم زرًا حقيقيًا. انتقل إليه بمفتاح Tab واضغط المسافة وتحقق من إعلان حالة الفتح.',
      ),
      t(
        'Avoid positive tabindex values. Follow the reading order in the markup.',
        'تجنّب القيم الموجبة للسمة tabindex واتبع ترتيب القراءة في الشيفرة.',
      ),
      t(
        'Open the region, reach the next field, then return with Shift and Tab.',
        'افتح القسم وانتقل إلى الحقل التالي ثم عُد باستخدام Shift وTab.',
      ),
      `<button class="mono-btn mono-outlined" data-mono-toggle="more">${t('More options', 'خيارات إضافية')}</button>
<div id="more" hidden><label>${t('Notes', 'ملاحظات')}<input class="mono-input"></label></div>`,
    ],
    [
      t('Mount and unmount in a framework', 'الربط مع أطر العمل'),
      '/api/',
      t(
        'Call init after rendering. Return its cleanup from a React effect or Svelte onMount, or call it in Vue onBeforeUnmount.',
        'استدعِ init بعد العرض. أعد دالة التنظيف من تأثير React أو من onMount في Svelte أو استدعها داخل onBeforeUnmount في Vue.',
      ),
      t(
        'Do not initialize a component during server rendering. Use the mounted DOM element.',
        'لا تهيّئ المكوّن أثناء العرض على الخادم. استخدم العنصر بعد تركيبه.',
      ),
      t(
        'Mount the button, remove it, then mount it again. Each press should change its state exactly once.',
        'ركّب الزر وأزله ثم أعد تركيبه. تأكّد من أن كل ضغطة تغيّر حالته مرة واحدة فقط.',
      ),
      `<button id="mount" class="mono-btn" aria-controls="slot" aria-expanded="false">${t('Mount or remove', 'تركيب أو إزالة')}</button>
<div id="slot" hidden></div>`,
      `const panel = document.getElementById('slot')
const trigger = document.getElementById('mount')
let cleanup
trigger.onclick = () => {
  if (cleanup) {
    cleanup()
    panel.replaceChildren()
    cleanup = null
  } else {
    const button = document.createElement('button')
    button.className = 'mono-btn mono-raised'
    button.dataset.monoPress = ''
    button.setAttribute('aria-pressed', 'false')
    button.textContent = '${t('Pin', 'تثبيت')}'
    panel.append(button)
    cleanup = MonoUI.init(panel)
  }
  panel.hidden = !cleanup
  trigger.setAttribute('aria-expanded', String(!panel.hidden))
}`,
    ],
    [
      t('Modular imports', 'الاستيراد الانتقائي'),
      '/installation/',
      t(
        'For this button use @arabdev/mono-ui/foundation and @arabdev/mono-ui/components/button with a CSS-aware bundler.',
        'لهذا الزر استورد @arabdev/mono-ui/foundation و@arabdev/mono-ui/components/button بأداة تدعم CSS.',
      ),
      t(
        'An icon class requires a separate icon stylesheet.',
        'تتطلب فئة الأيقونة ملف تنسيق خاصًا بالمجموعة.',
      ),
      t(
        'Build the project in lesson 18. In src/styles.js replace the full CSS import with the two imports above, in that order. Rebuild and compare the CSS sizes.',
        'ابنِ مشروع الدرس 18. في src/styles.js استبدل استيراد ملف التنسيق الكامل بالاستيرادين أعلاه بالترتيب. أعد البناء وقارن حجم التنسيقات.',
      ),
      `<a class="mono-btn mono-outlined" href="#note">${t('Jump to note', 'انتقل إلى الملاحظة')}</a><p id="note" tabindex="-1">${t('End of chapter', 'نهاية الفصل')}</p>`,
    ],
    [
      t('Production deployment', 'النشر للإنتاج'),
      '/downloads/',
      t(
        'Toggle a bookmark in the preview, then build this page with Vite, preview it locally and publish it to a static host.',
        'جرّب إضافة إشارة مرجعية وإزالتها في المعاينة، ثم ابنِ الصفحة باستخدام Vite وعاينها محليًا وانشرها على استضافة ثابتة.',
      ),
      t(
        'Moving the CSS without its relative font files breaks the font URLs.',
        'نقل ملف التنسيق دون ملفات الخطوط النسبية يعطّل المسارات.',
      ),
      t(
        'Verify the stylesheet and script return HTTP 200 after deployment.',
        'تحقّق من استجابة 200 لملف التنسيق والسكربت بعد النشر.',
      ),
      `<h1>${t('Reading list', 'قائمة القراءة')}</h1>
<button type="button" class="mono-btn mono-raised mono-primary" data-mono-press aria-pressed="false">${t('Bookmark', 'إضافة إشارة مرجعية')}</button>
<output aria-live="polite">${t('Unmarked', 'بلا إشارة')}</output>`,
      `const pin = document.querySelector('[data-mono-press]')
const label = document.querySelector('output')
pin.addEventListener('mono:change', event => {
  label.textContent = event.detail.pressed ? '${t('Marked', 'تم وضع الإشارة')}' : '${t('Unmarked', 'بلا إشارة')}'
})`,
    ],
    [
      t('Build a reusable pattern', 'بناء نمط قابل لإعادة الاستخدام'),
      '/customization/',
      t(
        'Compose a small local pattern from a card, a title and a value. Keep project-specific styles under your own class.',
        'اجمع بطاقة وعنوانًا وقيمة في نمط محلي صغير. احصر تنسيقات المشروع في فئة خاصة بك.',
      ),
      t(
        'Avoid changing all cards to solve a one-view problem.',
        'تجنب تعديل كل البطاقات لحل مشكلة في شاشة واحدة.',
      ),
      t('Create a second metric with its own accent color.', 'أنشئ مؤشرًا ثانيًا بلون مختلف.'),
      `<article class="mono-card metric"><h2 class="mono-card-title">${t('Books on loan', 'الكتب المعارة')}</h2><strong class="mono-display-1">24</strong></article>`,
      '',
      '.metric { border-inline-start: 4px solid var(--mono-primary); }',
    ],
    [
      t('Finish a small app', 'إنجاز تطبيق صغير'),
      '/templates/',
      t(
        'Build a task list in three steps. Handle form submission, add a checkbox with a title, then use the checked rows to update the count. Removing completed tasks returns focus to the input. The list stays in memory.',
        'أنشئ قائمة مهام في ثلاث خطوات. عالج إرسال النموذج، وأضف خانة اختيار بعنوان، ثم حدّث العداد من الصفوف المحددة. يعود التركيز إلى الحقل بعد حذف المهام المكتملة. تبقى القائمة في ذاكرة الصفحة.',
      ),
      t(
        'An HTML string built from a task title can turn its contents into markup. Assign the title with textContent.',
        'قد يفسّر المتصفح عنوان المهمة كوسوم عند دمجه في نص HTML. عيّن العنوان باستخدام textContent.',
      ),
      t(
        'Add two tasks and mark one complete. Clear it using the keyboard. Then make the counter show remaining tasks instead of completed ones.',
        'أضف مهمتين وحدّد إحداهما كمكتملة. احذفها بلوحة المفاتيح. ثم عدّل العداد ليعرض المهام المتبقية بدل المكتملة.',
      ),
      `<main class="mono-panel">
  <h2 class="mono-panel-header">${t('Tasks', 'المهام')}</h2>
  <div class="mono-panel-body">
    <form class="mono-cluster">
      <label class="mono-grow">${t('New task', 'مهمة جديدة')}
        <input required class="mono-input" maxlength="120" dir="auto">
      </label>
      <button class="mono-btn mono-raised">${t('Add', 'إضافة')}</button>
    </form>
    <ul class="mono-list"></ul>
    <div class="mono-split">
      <output></output>
      <button id="clear" class="mono-btn mono-flat" disabled>
        ${t('Clear completed', 'حذف المكتمل')}
      </button>
    </div>
  </div>
</main>`,
      `const field = document.querySelector('input')
const list = document.querySelector('ul')
const clear = document.querySelector('#clear')
const count = document.querySelector('output')

function refresh() {
  const completed = list.querySelectorAll(':checked').length
  count.value = '${t('Completed', 'المكتمل')} ' + completed + ' / ' + list.children.length
  clear.disabled = completed === 0
}

document.querySelector('form').onsubmit = event => {
  event.preventDefault()
  field.value = field.value.trim()
  if (!field.reportValidity()) return

  const row = document.createElement('li')
  const label = document.createElement('label')
  label.className = 'mono-check'
  const check = document.createElement('input')
  check.type = 'checkbox'
  const title = document.createElement('bdi')
  title.textContent = field.value
  label.append(check, title)
  row.append(label)
  list.append(row)
  field.value = ''
  field.focus()
  refresh()
}

list.onchange = refresh
clear.onclick = () => {
  for (const check of list.querySelectorAll(':checked')) {
    check.closest('li').remove()
  }
  refresh()
  field.focus()
}
refresh()`,
      '.mono-list bdi { min-inline-size: 0; overflow-wrap: anywhere; }',
      415,
    ],
  ]
  return rows.map(
    ([name, related, description, mistake, exercise, html, js = '', css = '', height = 225], i) => ({
      name,
      related,
      description,
      mistake,
      exercise,
      checkpoint: checks[i],
      html,
      js,
      css,
      height,
      slug: (ar ? 'ar-' : '') + 'lesson-' + (i + 1),
      rtl: ar || i === 13,
    }),
  )
}
