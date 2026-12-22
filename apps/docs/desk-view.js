import { icon, escape } from './layout.js'

export function desk(ar) {
  const t = (en, arabic) => (ar ? arabic : en)
  const groups = [
    ['all', 'assignment', t('All tasks', 'كل المهام')],
    ['open', 'check_circle_outline', t('Open', 'مفتوحة')],
    ['done', 'check_circle', t('Done', 'مكتملة')],
  ]
  const tasks = [
    [t('Review the type scale', 'مراجعة مقاسات الخطوط'), true, 'MP'],
    [t('Test keyboard navigation', 'اختبار التنقل بلوحة المفاتيح'), true, 'NH'],
    [t('Check the Arabic layout', 'فحص التخطيط العربي'), false, 'YS'],
    [t('Publish the release notes', 'نشر ملاحظات الإصدار'), false, 'JR'],
  ]
  const options = (rows) =>
    rows.map(([key, en, a]) => `<option value="${key}">${t(en, a)}</option>`).join('')
  return `<section class="mono-app mono-card desk" data-mono-theme="professional" data-mono-density="compact" id="home-example" aria-labelledby="desk-title">
  <div class="desk-bar">${icon('view_quilt')}<h2 id="desk-title">${t('Project desk', 'مكتب المشروع')}</h2>
  <button type="button" class="mono-btn mono-icon-btn mono-minimal" id="restore-tasks" aria-label="${t('Reset project', 'إعادة ضبط المشروع')}" title="${t('Reset project', 'إعادة ضبط المشروع')}">${icon('refresh')}</button></div>
  <div class="desk-tools mono-toolbar">
   <button type="button" class="mono-btn mono-raised mono-primary" data-mono-open="add-task">${icon('add')}${t('Add task', 'أضف مهمة')}</button>
   <label>${icon('palette')}<select id="home-theme" aria-label="${t('Demo theme', 'مظهر النموذج')}">${options(
     [
       ['professional', 'Professional', 'احترافي'],
       ['classic', 'Classic', 'كلاسيكي'],
       ['minimal', 'Minimal', 'بسيط'],
       ['dark', 'Dark', 'داكن'],
       ['contrast', 'High contrast', 'تباين عالٍ'],
     ],
   )}</select></label>
   <label>${icon('view_list')}<select id="home-density" aria-label="${t('Demo density', 'كثافة النموذج')}">${options(
     [
       ['compact', 'Compact', 'مدمج'],
       ['standard', 'Standard', 'قياسي'],
       ['comfortable', 'Comfortable', 'مريح'],
     ],
   )}</select></label>
  </div>
  <div class="desk-body">
   <div class="desk-folders" role="group" aria-label="${t('Filter tasks', 'تصفية المهام')}">
    ${groups.map(([key, symbol, title], i) => `<button type="button" data-view="${key}" aria-pressed="${!i}">${icon(symbol)}${title}<bdi>${[4, 2, 2][i]}</bdi></button>`).join('')}
   </div>
   <div class="desk-sheet">
    <table class="mono-table mono-bordered mono-sticky" data-mono-table aria-labelledby="desk-title">
    <thead><tr>${[t('Task', 'المهمة'), t('Owner', 'المكلّف'), t('Status', 'الحالة')].map((label) => `<th scope="col" data-mono-sort><button type="button">${label}</button></th>`).join('')}<th scope="col"><span class="mono-sr-only">${t('Actions', 'الخيارات')}</span></th></tr></thead>
    <tbody id="task-items">${tasks
      .map(
        ([label, done, owner]) => `<tr>
      <td><label class="mono-check"><input type="checkbox" ${done ? 'checked' : ''}><span dir="auto">${escape(label)}</span></label></td>
      <td><bdi>${owner}</bdi></td>
      <td><span class="desk-state">${done ? groups[2][2] : groups[1][2]}</span></td>
      <td><button type="button" class="mono-btn mono-icon-btn mono-minimal" data-mono-context="task-menu" aria-label="${t('Actions for', 'خيارات')} ${label}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button></td>
    </tr>`,
      )
      .join('')}</tbody></table>
    <p id="desk-empty" hidden>${t('No tasks in this view.', 'لا توجد مهام في هذا العرض.')}</p>
   </div>
  </div>
  <div class="mono-status-bar desk-status"><span>${t('Completed', 'مكتملة')}</span><progress class="mono-progress" aria-label="${t('Progress', 'التقدّم')}" max="4" value="2"></progress><output dir="ltr" aria-live="polite">2 / 4</output>
  <span class="desk-tip">${t('Sample data', 'بيانات تجريبية')}</span></div>
  <div id="task-menu" class="mono-menu" aria-label="${t('Task actions', 'خيارات المهمة')}" hidden>
   <button role="menuitem" data-action="toggle">${t('Change status', 'تغيير الحالة')}</button>
   <button role="menuitem" data-action="duplicate">${t('Duplicate', 'نسخ المهمة')}</button>
   <button role="menuitem" data-action="remove">${t('Remove', 'حذف المهمة')}</button>
  </div>
  <dialog class="mono-dialog" id="add-task" aria-labelledby="task-title"><form method="dialog">
   <h2 class="mono-dialog-title" id="task-title">${t('Add a task', 'إضافة مهمة')}</h2>
   <label>${t('Task name', 'اسم المهمة')}<input class="mono-input" required autofocus maxlength="65" pattern=".*\\S.*" name="task" dir="auto"></label>
   <div class="mono-dialog-actions"><button type="button" data-mono-close class="mono-btn mono-flat">${t('Cancel', 'إلغاء')}</button><button class="mono-btn mono-raised mono-primary">${t('Add', 'إضافة')}</button></div>
  </form></dialog>
 </section>`
}
