import {icon,escape,snippet} from './layout.js'
export function homepage(ar,version,components) {
 const t=(a,b)=>ar?b:a, link=p=>(ar?'/ar':'')+p
 const tasks=[
  [t('Review the type scale','مراجعة مقاسات الخطوط'),true,'MP','#67449a'],
  [t('Test keyboard navigation','اختبار التنقل بلوحة المفاتيح'),true,'NH','#216860'],
  [t('Check the Arabic layout','فحص التخطيط العربي'),false,'YS','#ab4536'],
  [t('Publish the release notes','نشر ملاحظات الإصدار'),false,'JR','#3869a1']
 ]
 const start=`<link rel="stylesheet" href="css/mono.min.css">
<link rel="stylesheet" href="fonts/roboto/index.css">
<script src="js/mono.min.js" defer></script>

<button class="mono-btn mono-raised mono-primary"
        data-mono-press aria-pressed="false">
  ${t('Follow project','متابعة المشروع')}
</button>`
 const tools=[
  ['extension','/components/',t('Components','المكوّنات'),t('See controls, dialogs and tables in action.','جرّب الحقول ومربعات الحوار والجداول.')],
  ['format_paint','/typography/',t('Typography & fonts','الخطوط والطباعة'),t('Compare twelve families across scripts.','قارن بين اثنتي عشرة عائلة خطوط.')],
  ['insert_emoticon','/icons/',t('Icon browser','مستعرض الأيقونات'),t('Find icons in three collections.','ابحث في ثلاث مجموعات من الأيقونات.')],
  ['tune','/studio/theme/',t('Mono Studio','استوديو مونو'),t('Choose a palette and export a theme.','اختر الألوان وصدّر المظهر.')],
 ]
 return `<section class="welcome">
  <div class="home-width welcome-inner">
    <div class="home-copy"><h1 dir="ltr">Mono UI</h1>
      <p>${t('Build web interfaces with Material Design components, plain HTML, CSS and JavaScript.','ابنِ واجهات الويب بمكوّنات ماتيريال باستخدام HTML وCSS وJavaScript.')}</p>
      <div class="home-actions">
        <a class="start" href="${link('/overview/')}">${t('Get started','ابدأ الآن')}${icon('arrow_forward')}</a>
        <a href="/downloads/mono-ui-${version}.zip" download>${icon('file_download')}${t('Download','تنزيل')}</a>
      </div>
      <div class="home-meta"><bdi>v${version}</bdi> · MIT · <a href="/downloads/mono-ui-${version}-source.zip" download>${t('Source code','الشيفرة المصدرية')}</a></div>
    </div>
    <div class="home-demo">
      <section class="mono-app mono-card task-sheet" data-mono-theme="classic" id="home-example">
        <div class="task-heading">${icon('assignment')}<h2>${t('Release checklist','قائمة الإصدار')}</h2><button class="mono-btn mono-icon-btn mono-minimal" id="restore-tasks" aria-label="${t('Reset checklist','إعادة ضبط القائمة')}" title="${t('Reset','إعادة ضبط')}">${icon('refresh')}</button></div>
        <div class="completion"><progress class="mono-progress" aria-label="${t('Progress','التقدّم')}" max="4" value="2"></progress><output dir="ltr" aria-live="polite">2 / 4</output></div>
        <div id="task-items">${tasks.map(([text,done,initial,color])=>`<label class="mono-check"><input type="checkbox" ${done?'checked':''}><span>${escape(text)}</span><bdi style="background:${color}" aria-hidden="true">${initial}</bdi></label>`).join('')}</div>
        <div class="task-foot"><button class="mono-btn mono-flat" data-mono-open="add-task">${icon('add')}${t('Add task','إضافة مهمة')}</button>
        <label>${t('Theme','المظهر')}<select id="home-theme">${[['classic','Classic','كلاسيكي'],['professional','Professional','احترافي'],['minimal','Minimal','بسيط'],['dark','Dark','داكن'],['contrast','High contrast','تباين عالٍ']].map(([k,en,a])=>`<option value="${k}">${t(en,a)}</option>`).join('')}</select></label></div>
        <dialog class="mono-dialog" id="add-task" aria-labelledby="task-title"><form method="dialog">
          <h2 class="mono-dialog-title" id="task-title">${t('Add a task','إضافة مهمة')}</h2>
          <label>${t('Task name','اسم المهمة')}<input class="mono-input" required autofocus maxlength="65" pattern=".*\\S.*" name="task" dir="auto"></label>
          <div class="mono-dialog-actions"><button type="button" data-mono-close class="mono-btn mono-flat">${t('Cancel','إلغاء')}</button><button class="mono-btn mono-raised mono-primary">${t('Add','إضافة')}</button></div>
        </form></dialog>
      </section>
    </div>
  </div>
 </section>
 <div class="home-width getting">
  <section><h2>${t('Quick start','بداية سريعة')}</h2><p>${t('Unzip Mono UI and add these lines to your page.','فكّ ضغط الحزمة وأضف هذه الأسطر إلى صفحتك.')}</p>
   ${snippet(start)}
   <a class="home-more" href="${link('/installation/')}">${t('Installation guide','دليل التثبيت')} ${icon('arrow_forward')}</a>
  </section>
  <section><h2>${t('Explore the library','استكشف المكتبة')}</h2>
   <div class="home-resources">${tools.map(([symbol,dest,name,sub])=>`<a href="${link(dest)}">${icon(symbol)}<span><strong>${name}</strong><small>${sub}</small></span>${icon('chevron_right')}</a>`).join('')}</div>
  </section>
 </div>
 <section class="projects"><div class="home-width"><h2>${t('Start with a working example','ابدأ بمثال عملي')}</h2>
 <div class="project-strip">${[['admin',t('Admin dashboard','لوحة الإدارة')],['files',t('File manager','مدير الملفات')],['arabic',t('Arabic website','موقع عربي')]].map(([slug,name])=>`<a href="/templates/${slug}/"><div class="site-thumb"><iframe loading="lazy" inert aria-hidden="true" tabindex="-1" title="${name}" src="/templates/${slug}/"></iframe></div><strong>${name}${icon('arrow_forward')}</strong></a>`).join('')}</div>
 <a class="home-more" href="${link('/templates/')}">${t('All templates','جميع القوالب')} ${icon('arrow_forward')}</a></div></section>`
}
