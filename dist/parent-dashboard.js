import { uiIcon, art } from './art.js';
import { itemLabel } from './learning-parent.js';
import { learningSummary, learningStage } from './learning.js';
import { isPracticeAvailable, isChapterAvailable } from './availability.js';
import { escapeHtml } from './profiles.js';
import { hebrewText } from './hebrew-display.js';

const subjects = {all:'הכול', hebrew:'עברית', english:'אנגלית', math:'חשבון', letters:'אותיות'};
const stages = {seen:'היכרות', new:'היכרות', modeled:'אחרי דוגמה', practice:'התנסות', supported:'עם עזרה', independent:'ללא רמז', remembered:'גם ביום אחר'};
const reasons = {explore:'להיכרות', together:'לתרגול יחד', revisit:'לחזרה', step:'לצעד הבא', resume:'להמשך'};

// These are distinct learning items, not answers or an estimate of proficiency.
// The daily record only keeps a limited number of success dates per item.
export function snapshot(items, subject='all') {
  const entries=Object.entries(items).filter(([id,item])=>
    isPracticeAvailable(item.domain) && isChapterAvailable(id.split(':')[0]) &&
    (subject==='all' || item.domain===subject));
  const counts=learningSummary(Object.fromEntries(entries));
  const totals=[counts.remembered,counts.independent,counts.supported,counts.first+counts.practice+counts.modeled];
  const recent=entries.sort((a,b)=>b[1].last-a[1].last).slice(0,4).map(([id,item])=>({
    id, stage:learningStage(item),
  }));
  return {seen:counts.seen, totals, recent};
}

export function subjectPick(picks, subject, letters) {
  if (subject==='letters') return {activity:letters,focus:[],reason:letters.he[1],kind:'explore'};
  return subject==='all' ? picks[0] : picks.find(pick=>pick.activity.group===subject);
}

function chart({seen,totals}, subject) {
  if (!seen) return `<div class="insight-empty">${art('book')}
    <div><strong>כאן יופיעו רגעים מהמשחק</strong>
    <p>אחרי התרגול הראשון ${subject==='all'?'':'בתחום הזה '}תוכלו לראות מה אריאל פגשה ומה ניסתה בעצמה.</p></div></div>`;
  const legend=['גם ביום אחר','ללא רמז','עם עזרה','היכרות והתנסות'];
  const end=i=>100*totals.slice(0,i+1).reduce((a,b)=>a+b,0)/seen+'%';
  return `<div class="insight-chart">
    <div class="insight-ring" style="--a:${end(0)};--b:${end(1)};--c:${end(2)}">
      <div><strong>${seen.toLocaleString('en-US')}</strong><small>פריטים</small></div>
    </div>
    <dl>${legend.map((text,i)=>`<div><dt>${text}</dt><dd>${totals[i].toLocaleString('en-US')}</dd></div>`).join('')}</dl>
  </div>
  <p class="insight-caption">כל פריט מופיע פעם אחת. ״גם ביום אחר״ מציין הצלחה ללא רמז בימים שונים, בהפרש של 20 שעות לפחות.</p>`;
}

function suggestion(pick) {
  if (!pick) return '';
  const {activity,reason,kind}=pick;
  return `<button type="button" class="insight-pick" data-parent-pick>
    <i>${art({hebrew:'book',english:'bird',letters:'pencil',math:'apple'}[activity.group])}</i>
    <span><small>${reasons[kind]} · ${subjects[activity.group]} · פתיחת משחק</small>
    <strong>${escapeHtml(hebrewText(activity.he[0],false))}</strong>
    <span>${escapeHtml(hebrewText(reason,false))}</span></span>
    ${uiIcon('arrow')}</button>`;
}

export function mountDashboard(panel,{read,launch}) {
  let subject='all',pick;
  function render() {
    if (!panel.isConnected) return;
    const {progress,items,picks,letters}=read();
    const focused=panel.contains(document.activeElement) ? document.activeElement : null;
    const open=panel.querySelector('details')?.open;
    const data=snapshot(items,subject);
    pick=subjectPick(picks,subject,letters);
    panel.innerHTML=`<div class="insight-stats">
      <span>${art('star')}<span><b>${progress.sessions}</b> הרפתקאות</span></span>
      <span>${uiIcon('album')}<span><b>${progress.stickers.length}</b> מדבקות</span></span>
    </div>
    <h3>מה אריאל כבר פגשה במשחק?</h3>
    <div class="insight-tabs" role="group" aria-label="בחירת תחום">
      ${Object.entries(subjects).map(([id,title])=>`<button type="button" data-subject="${id}" aria-pressed="${subject===id}">${title}</button>`).join('')}
    </div>
    <div aria-live="polite" aria-atomic="true">${chart(data,subject)}</div>
    ${suggestion(pick)}
    ${data.recent.length?`<details ${open?'open':''}><summary>מה תרגלנו לאחרונה?</summary>
      <ul>${data.recent.map(({id,stage})=>`<li><bdi>${escapeHtml(itemLabel(id))}</bdi><span>${stages[stage]}</span></li>`).join('')}</ul>
      <small>הפריטים מסודרים לפי זמן התרגול האחרון. מוצג השלב הגבוה ביותר שנצפה בכל פריט.</small></details>`:''}
    <button type="button" data-target="progress-panel" class="insight-more">סיכום הרפתקאות ופירוט הלמידה ${uiIcon('arrow')}</button>`;
    if (focused) {
      const target = focused.dataset.subject ? `[data-subject="${subject}"]` :
        focused.matches('summary') ? 'summary' : focused.dataset.target ? '[data-target]' : '[data-parent-pick]';
      panel.querySelector(target)?.focus({preventScroll:true});
    }
  }
  panel.addEventListener('click', event=>{
    const tab=event.target.closest('[data-subject]');
    if (tab && Object.hasOwn(subjects,tab.dataset.subject)) {
      subject=tab.dataset.subject;
      render();
    }
    if (pick && event.target.closest('[data-parent-pick]')) launch(pick);
  });
  render();
  return render;
}
