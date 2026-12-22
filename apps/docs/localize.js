// Arabic text for the static typography fragments. The generator retains
// the examples and source snippets verbatim so both locales run the same code.
const common = {
  'Copy code': 'نسخ الشفرة',
  Source: 'المصدر',
  'Sources and checksums': 'المصادر وقيم التحقق',
  or: 'أو',
}

const library = {
  'Font previews': 'معاينة الخطوط',
  'Preview text': 'نص المعاينة',
  'Type something to preview…': 'اكتب نصًا لمعاينته…',
  'Preview weight': 'وزن الخط في المعاينة',
  'Preview size': 'حجم الخط في المعاينة',
  'Grid view': 'عرض شبكي',
  'List view': 'عرض قائمة',
  'Reset previews': 'إعادة ضبط المعاينة',
  'Filter by script': 'تصفية حسب نظام الكتابة',
  'All scripts': 'كل أنظمة الكتابة',
  'Try a font pairing': 'جرّب تنسيق خطّين',
  Heading: 'العنوان',
  Body: 'النص',
  'Recommended pairings': 'تنسيقات مقترحة',
  'Sample heading': 'عنوان المعاينة',
  'Sample paragraph': 'فقرة المعاينة',
  'Click either line to edit the text.': 'اختر العنوان أو الفقرة لتعديل النص.',
  'A morning by the Nile': 'صباح على ضفاف النيل',
  'From the bridge you can see the first ferry making its way to the other bank.':
    'من فوق الجسر، ترى أول عبّارة في طريقها إلى الضفة الأخرى.',
  Arabic: 'العربية',
  Cyrillic: 'السيريلية',
  Devanagari: 'الديفاناغارية',
  Hebrew: 'العبرية',
  Greek: 'اليونانية',
  Latin: 'اللاتينية',
  Vietnamese: 'الفيتنامية',
  'Sort by': 'ترتيب حسب',
  'Sort families': 'ترتيب عائلات الخطوط',
  Featured: 'المختارة',
  Name: 'الاسم',
  Weights: 'الأوزان',
  'Font families': 'عائلات الخطوط',
  'Select a family for weights, character sets and imports. Each preview uses the closest available weight. Unsupported characters use a fallback font.':
    'اختر عائلة خطوط لعرض الأوزان ومجموعات المحارف وطريقة الاستيراد. تعرض المعاينة أقرب وزن متاح وتستخدم خطًا بديلًا للمحارف غير المدعومة.',
  'Sans serif': 'بلا زوائد',
  'Arabic & Latin': 'عربي ولاتيني',
  'Slab serif': 'زوائد مربّعة',
  Monospace: 'ثابت العرض',
  Display: 'للعرض',
  'Close family': 'إغلاق تفاصيل الخط',
  'Default UI typeface for controls, navigation and body copy.':
    'الخط الافتراضي للنصوص وعناصر التحكّم والتنقّل في الواجهة.',
  'Use in compact toolbars, schedules and dense data tables.':
    'يناسب أشرطة الأدوات الصغيرة والجداول الزمنية وجداول البيانات المكتظّة.',
  'Set article titles and editorial headlines in this sturdy serif.':
    'تُبرز الزوائد المربّعة عناوين المقالات والأخبار.',
  'Align code, terminal output and technical readouts.':
    'تساعد الحروف المتساوية العرض على محاذاة الشفرة ومخرجات الطرفية والقراءات التقنية.',
  'Use for general-purpose websites and long-form reading.':
    'يناسب المواقع العامة وقراءة النصوص الطويلة.',
  'Use its rounded details to soften application interfaces.':
    'تمنح التفاصيل المستديرة واجهات التطبيقات مظهرًا لطيفًا.',
  'The successor to Source Sans Pro works well in documentation and professional interfaces.':
    'الجيل التالي من Source Sans Pro، ويناسب التوثيق وواجهات العمل.',
  'Combine Latin, Greek and Cyrillic in multilingual content.':
    'اجمع بين الحروف اللاتينية واليونانية والسيريلية في المحتوى متعدّد اللغات.',
  'Use for Arabic text, Arabic numerals and right-to-left interfaces.':
    'يناسب النصوص والأرقام العربية والواجهات التي تُقرأ من اليمين إلى اليسار.',
  'Reserve this typewriter face for an occasional short note.':
    'استخدم هذا الخط الذي يحاكي الآلة الكاتبة في ملاحظة قصيرة من حين لآخر.',
  'Use this geometric family for Arabic headings and bilingual navigation.':
    'يلائم هذا الخط الهندسي العناوين العربية وقوائم التنقّل ثنائية اللغة.',
  'Use Tajawal for Arabic application text and bilingual reading layouts.':
    'استخدم تجوّل لنصوص التطبيقات العربية وصفحات القراءة ثنائية اللغة.',
  'Open in Studio': 'فتح في الاستوديو',
  'Download family': 'تنزيل العائلة',
  'Available weights': 'الأوزان المتاحة',
  'Use any value within the range. The samples show steps of 100. Upright only.':
    'اختر أي قيمة ضمن النطاق. تفصل بين العينات مئة درجة. يتوفر النمط القائم فقط.',
  'Choose one of the weights below. Upright only.': 'اختر أحد الأوزان التالية. يتوفر النمط القائم فقط.',
  'Character sets': 'مجموعات المحارف',
  'Unzip this family at your site root. Include the stylesheet in your page head and apply the class below.':
    'فك ضغط ملف الخط في المجلد الرئيسي للموقع. أضف رابط ملف التنسيق إلى رأس الصفحة، ثم طبّق الفئة الموضحة أدناه.',
  'Bundler import': 'الاستيراد باستخدام أداة التجميع',
  'Install Mono UI with npm': 'ثبّت مونو عبر npm',
  'before using this import.': 'قبل استخدام هذا الاستيراد.',
  'Original source': 'المصدر الأصلي',
}
const scripts = {
  arabic: 'العربية',
  greek: 'اليونانية',
  'greek extended': 'اليونانية الموسّعة',
  hebrew: 'العبرية',
  latin: 'اللاتينية',
  'latin extended': 'اللاتينية الموسّعة',
  vietnamese: 'الفيتنامية',
  devanagari: 'الديفاناغارية',
  math: 'الرياضيات',
  symbols: 'الرموز',
  cyrillic: 'السيريلية',
  'cyrillic extended': 'السيريلية الموسّعة',
}
const weightNames = [
  'رفيع جدًا',
  'خفيف جدًا',
  'خفيف',
  'عادي',
  'متوسط',
  'شبه عريض',
  'عريض',
  'عريض جدًا',
  'ثقيل',
]
function familyLabel(value) {
  if (/^[A-Za-z ]+ [1-9]00$/.test(value)) {
    const n = Number(value.slice(-3))
    return weightNames[n / 100 - 1] + ' ' + n
  }
  if (value.endsWith(' families')) return Number.parseInt(value) + ' عائلة'
  if (value.endsWith(' variable')) return 'متغيّر <bdi dir="ltr">' + value.split(' ')[0] + '</bdi>'
  if (value.startsWith('Variable weight · '))
    return 'وزن متغيّر · <bdi dir="ltr">' + value.slice(18) + '</bdi>'
  if (value.endsWith(' weights')) return Number.parseInt(value) + ' أوزان'
  if (value === '1 weight') return 'وزن واحد'
  if (value.startsWith('Download ')) return 'تنزيل ' + value.slice(9)
  if (value.startsWith('Designed by ')) return 'تصميم ' + value.slice(12)
  if (value.startsWith('Self-host ')) return 'استضافة ' + value.slice(10) + ' محليًا'
  if (value.endsWith('.')) {
    const items = value.slice(0, -1).split(', ')
    if (items.every((key) => Object.hasOwn(scripts, key)))
      return items.map((key) => scripts[key]).join('، ') + '.'
  }
  return value
}

const scale = {
  'The size column shows the current computed size. Resize the window to see how the display and headline styles adapt.':
    'يعرض عمود المقاسات القيم التي يحسبها المتصفح حاليًا. غيّر عرض النافذة لتلاحظ كيف يتكيّف حجم العناوين ونصوص العرض.',
  'Display 4': 'عرض ٤',
  'Display 3': 'عرض ٣',
  'Display 2': 'عرض ٢',
  'Display 1': 'عرض ١',
  Headline: 'عنوان رئيسي',
  Title: 'عنوان',
  Subheading: 'عنوان فرعي',
  Body: 'نص أساسي',
  'Body strong': 'نص بارز',
  Caption: 'تعليق',
  Button: 'زر',
  Code: 'شفرة',
  'Choose a role': 'اختيار نمط النص',
  'A visual role doesn’t change document structure. Keep headings in semantic order and apply the class that suits their context. Use a caption for secondary information and body text for instructions.':
    'اختر مستوى العنوان وفق ترتيب العناوين في المستند، ثم طبّق الفئة التي تناسب مظهره. استخدم التعليقات للمعلومات الثانوية والنص الأساسي للتعليمات.',
  'Inspect the scale tokens': 'اطّلع على خصائص المقاسات',
  'adjust the sizes in Studio': 'عدّل المقاسات في الاستوديو',
}
const pairs = {
  'Link both families and the optional': 'اربط ملفَي الخطين وملف',
  'utilities stylesheet': 'تنسيق الفئات المساعدة',
  'for each pairing.': 'الاختياري لكل ثنائي.',
  Editorial: 'التحرير والنشر',
  'The slab serif gives a headline structure. Roboto keeps the body light and easy to scan.':
    'تُبرز الزوائد المربّعة العناوين، بينما يحافظ Roboto على خفّة النص وسهولة قراءته.',
  'Developer tools': 'أدوات المطوّرين',
  'Keep the interface in Source Sans 3 and reserve fixed-width characters for commands and output.':
    'استخدم Source Sans 3 لعناصر الواجهة، وخصّص الخط الثابت العرض للأوامر ومخرجاتها.',
  'Compact interfaces': 'الواجهات المدمجة',
  'Use the narrow face for short panel titles and give instructions more open letterforms.':
    'اختر الخط الضيّق للعناوين القصيرة في اللوحات، وخطًا أوسع للتعليمات.',
  'Arabic reading': 'القراءة بالعربية',
  'Use Alexandria for a distinct headline and Tajawal for the supporting text. Mark both elements as Arabic to preserve natural tracking.':
    'اختر Alexandria للعنوان وTajawal للنص المرافق. حدّد العربية لغةً للعنصرين للحفاظ على التباعد الطبيعي بين الحروف.',
  'Bilingual navigation': 'التنقّل بلغتين',
  'Match the weight across scripts. Give Arabic marks room with the language-aware line height.':
    'وحّد الوزن بين اللغتين. حدّد لغة العنصر كي يترك ارتفاع السطر مساحة كافية للتشكيل العربي.',
}
const usage = {
  'Start with the core': 'البدء بالملفات الأساسية',
  Shell: 'سطر الأوامر',
  Install: 'ثبّت حزمة',
  'from npm in your project directory.': 'عبر npm من مجلد مشروعك.',
  'With a bundler that supports CSS and WOFF2, import the core stylesheet and the fonts you need. These imports cover the English and Arabic body text below.':
    'إذا كنت تستخدم أداة بناء تدعم CSS وWOFF2، فاستورد ملف التنسيق الأساسي والخطوط التي تحتاج إليها. يستورد المثال التالي خطّين للنصوص الإنجليزية والعربية.',
  'For plain HTML, use the': 'لصفحات HTML العادية، استخدم',
  'CDN links': 'روابط شبكة توصيل المحتوى (CDN)',
  'host the files yourself': 'استضف الملفات على موقعك',
  'Install the CSS': 'ثبّت ملف CSS',
  'and link Roboto and Noto Sans Arabic.': 'واربط خطّي Roboto وNoto Sans Arabic.',
  Add: 'أضف',
  'to a container to set the base family, size, weight, spacing and line height. Text roles work on their own, too.':
    'إلى الحاوية لتحديد الخط الأساسي وحجمه ووزنه وتباعد الحروف وارتفاع السطر. يمكن أيضًا استخدام كل نمط على حدة.',
  'Override a single section': 'تخصيص قسم واحد',
  Link: 'اربط خط',
  'for the heading. Put the overrides on': 'للعنوان. أضف التعديلات إلى',
  'to apply them to the whole document, or on a parent to keep them local.':
    'لتطبيقها على المستند بأكمله، أو أضفها إلى العنصر الأب لحصرها في ذلك القسم.',
  'Responsive typography': 'خطوط متجاوبة',
  'Resize this window to see the heading scale. The lower and upper bounds use rem to respect the reader’s text size. Replace the clamp with a single rem value to disable fluid sizing.':
    'غيّر عرض النافذة لترى حجم العنوان يتغيّر. يراعي الحدّان الأدنى والأقصى تفضيلات القارئ باستخدام وحدة rem. لتثبيت الحجم، استبدل الدالة clamp بقيمة واحدة بوحدة rem.',
  'Arabic and mixed scripts': 'النصوص العربية والمختلطة',
  'Load Noto Sans Arabic alongside Roboto. Mark the language and direction explicitly. Mono UI allows more vertical space for Arabic and restores natural letter spacing. Use':
    'حمّل Noto Sans Arabic مع Roboto وحدّد اللغة والاتجاه صراحةً. تترك مونو مساحة رأسية أكبر للعربية وتعيد التباعد الطبيعي للحروف. استخدم',
  'to isolate a mixed-direction identifier.': 'لعزل المعرّفات ذات الاتجاه المختلط.',
  'To switch a whole section to': 'لتغيير خط قسم كامل إلى',
  ', link the family and override the Arabic token on its parent.':
    '، اربط ملف الخط وعدّل خاصية الخط العربي على العنصر الأب.',
  'Take the theme into your project': 'تطبيق السمة على مشروعك',
  'Open a family in': 'افتح عائلة الخطوط في',
  'Mono Studio': 'استوديو مونو',
  ', edit the preview and download its CSS. Place': '، وعدّل المعاينة ثم نزّل ملف التنسيق. ضع',
  'beside the': 'بجوار مجلدَي',
  and: 'و',
  'folders and link that file in your document. The theme includes the imports it needs. Save the Studio JSON separately to reopen your settings.':
    'واربط الملف بصفحتك. تتضمن السمة عمليات الاستيراد اللازمة. احفظ ملف JSON من الاستوديو على حدة لاستعادة إعداداتك لاحقًا.',
}
const utilities = {
  'Include the utility stylesheet alongside the core to apply a single property without changing a role. Family classes select a stack. Link the matching font separately.':
    'أضف ملف الفئات المساعدة بجانب الملف الأساسي لتعديل خاصية واحدة مع إبقاء نمط النص. تحدد فئات الخطوط قائمة البدائل، لذا اربط ملف الخط المطابق على حدة.',
  'Utility classes': 'الفئات المساعدة',
  'Use a slug from fonts/catalog.json, such as roboto-mono.':
    'اختر معرّفًا من ملف fonts/catalog.json مثل roboto-mono.',
  'Use steps of 100. Choose a supported weight in the family.':
    'اختر وزنًا تدعمه عائلة الخطوط بمضاعفات المئة.',
  'Align relative to the reading direction.': 'اضبط المحاذاة وفق اتجاه القراءة.',
  'Change the case of cased scripts.': 'بدّل بين الأحرف الكبيرة والصغيرة في اللغات التي تميّز بينهما.',
  'Use tabular numerals if available.': 'استخدم أرقامًا متساوية العرض عند توفرها.',
  'Allow long words to break or show an ellipsis on one line.':
    'اسمح بتقسيم الكلمات الطويلة أو اختصر النص في سطر واحد بعلامة الحذف.',
  'Visually hide accessible text until focused or active.':
    'أخفِ النص بصريًا حتى ينتقل التركيز إليه أو يُفعّل، مع بقائه متاحًا لقارئات الشاشة.',
}
const tokens = {
  'Override a base property or adjust a single role. The cascade layers run in order from':
    'عدّل خاصية أساسية أو نمط نص واحدًا. يبدأ ترتيب طبقات التنسيق من',
  to: 'ثم',
  '. Ordinary unlayered CSS wins over these layers.':
    '. تتقدّم قواعد CSS العادية خارج الطبقات على هذه الطبقات.',
  'All design tokens': 'جميع خصائص التصميم',
  'The defaults below come from': 'تأتي القيم الافتراضية التالية من',
  '. Aliases resolve on each element, so they follow the closest scoped override.':
    '. تُحسب المراجع عند كل عنصر لتتبع أقرب تعديل في نطاقه.',
  'Filter tokens': 'تصفية الخصائص',
  'e.g. headline': 'مثال headline',
  'No matching tokens.': 'لا توجد خصائص مطابقة.',
  'Generate CSS from JavaScript': 'توليد CSS باستخدام JavaScript',
  'Import the ESM entry point or load': 'استورد وحدة ESM أو حمّل',
  'for the': 'لإتاحة الكائن العام',
  'global. The helper returns CSS as text for a build or a local style element. It accepts known token keys, CSS values and a single class, ID or':
    '. تعيد الدالة نص CSS لاستخدامه أثناء البناء أو في عنصر تنسيق محلي. تقبل مفاتيح الخصائص المعروفة وقيم CSS ومحدّدًا واحدًا من نوع فئة أو معرّف أو',
  'selector. Invalid entries throw a TypeError.': '. تؤدي القيم غير الصالحة إلى خطأ TypeError.',
  'Include the core and Roboto Slab stylesheet, then apply':
    'اربط ملف التنسيق الأساسي وملف Roboto Slab، ثم طبّق الفئتين',
  and: 'و',
  'to the article. The': 'على المقال. يتضمّن التصديران',
  'exports contain the role definitions and default properties.':
    'تعريفات الأنماط والخصائص الافتراضية.',
}
const licenses = {
  'Keep the original notice and license file with every family you distribute. Mono UI bundles unmodified, upright WOFF2 subsets served by Google Fonts. The stylesheet paths point to the local copies.':
    'احتفظ بإشعار الحقوق الأصلي وملف الترخيص مع كل عائلة تعيد توزيعها. تتضمّن مونو مجموعات فرعية من ملفات WOFF2 الأصلية بالنمط القائم من Google Fonts. تشير مسارات ملفات التنسيق إلى النسخ المحلية.',
  'Third-party notices': 'إشعارات الجهات الخارجية',
  'MIT license': 'ترخيص المشروع (MIT)',
  'Project license': 'ترخيص المشروع',
  'Font log': 'سجل الخط',
  'Inspect printer’s mark': 'تفقّد علامة المطبعة',
  'ArabDev Press': 'مطبعة ArabDev',
}
const fragments = {
  '/typography/': library,
  '/scale/': scale,
  '/pairings/': pairs,
  '/usage/': usage,
  '/licenses/': licenses,
  '/utilities/': utilities,
  '/tokens/': tokens,
}

export function localize(path, html) {
  const labels = fragments[path]
  if (!labels) return html
  function translate(value) {
    if (Object.hasOwn(labels, value)) return labels[value]
    if (Object.hasOwn(common, value)) return common[value]
    return labels === library ? familyLabel(value) : value
  }
  // Work only on trusted build-time fragments and exact text/label matches.
  // Exclude SVG paths, code and the shared live-example HTML from translation.
  return html.replace(
    /<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>|<div class="rendered">[\s\S]*?<\/div>|<svg\b[\s\S]*?<\/svg>|<[^>]+>|[^<]+/g,
    (part) => {
      if (part.startsWith('<pre') || part.startsWith('<code'))
        return part.replace(/^<(pre|code)/, '<$1 dir="ltr"')
      if (part.startsWith('<div class="rendered">'))
        return part.replace('<div ', '<div lang="en" dir="ltr" ')
      if (part.startsWith('<')) {
        if (part.startsWith('<svg')) return part
        if (part.includes('type="range"')) part = part.replace('type="range"', 'dir="ltr" type="range"')
        if (part === '<dt>' || (labels === tokens && part === '<dd>'))
          return part.slice(0, -1) + ' dir="ltr">'
        if (part.includes('dir="auto"') && !part.includes('input') && !part.includes('contenteditable'))
          return part.replace('dir="auto"', 'lang="en" dir="auto"')
        return part.replace(
          /(aria-label|title|placeholder)="([^"]+)"/g,
          (_, attr, value) => `${attr}="${translate(value)}"`,
        )
      }
      return part.replace(
        /^(\s*)([\s\S]*?)(\s*)$/,
        (_, left, word, right) => left + translate(word) + right,
      )
    },
  )
}
