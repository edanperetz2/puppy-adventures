import { lessons } from './lesson-routes.js';
import { readingScenes } from './lesson-readings.js';
import { STORIES } from './journey-content.js';
import { signs } from './train-rules.js';
import { riverStories } from './river-story.js';
import { verbEvidence } from './play-learning.js';
import { learningSummary, reviewPriority } from './learning.js';
import { WORDS, ANIMALS, COLORS, MISSIONS } from './content.js';
import { LETTERS } from './letters.js';
import { WORD_FORM_WORDS } from './word-form-match.js';
import { CHARACTERS } from './characters.js';
import { escapeHtml as esc } from './profiles.js';
import { CLOCK_MINUTES, CLOCK_TRANSFER, dailyRecall } from './daily.js';
import { isChapterAvailable, isPracticeAvailable } from './availability.js';
import { THEATER_PROPS, THEATER_SETS, theaterRecall } from './theater.js';
export function itemLabel(id){
  const parts=id.split(':'),last=parts.at(-1);
  if(parts[0]==='learn' && Object.hasOwn(lessons,parts[1])){
    const title=lessons[parts[1]][0];
    const label=parts[1]==='read'?readingScenes[Number(last.slice(6))]?.[3]
      : WORDS.find(w=>w.id===last)?.he || (/^\d+$/.test(last)?last:'');
    return label?title+' · '+label:title;
  }
  if(parts[0]==='flight'){
    const label=last.startsWith('stars-')?last.slice(6)+' כוכבים':last==='helicopter'?'האות ס במסוק'
      :last==='airplane'?'האות ט במטוס':last.split('-').join(' → ');
    return 'מטוסי על · '+label;
  }
  if(parts[0]==='train'){
    const [first,second]=last.split('-');
    if(parts[1]==='lights')return `רכבת הכוכבים · מ־${first} עד ${second} אורות`;
    if(parts[1]==='signs')return 'שלט ברכבת · '+(signs[last]?.[0]||'מילה');
    return 'חיות ברכבת · '+last.split('-').join(' → ');
  }
  if(parts[0]==='builder')return 'בוב הבנאי · '+({rows:'ספירת שורות',triangle:'זיהוי משולש',house:'האות י בבית'}[last]||last);
  if(parts[0]==='river')return 'הרפתקאות עם נטע · '+(riverStories[parts[1]]?.[last]?.label || 'משימה');
  if(parts[0]==='detective')return 'בלשית הסיפורים · '+({position:'מקום',color:'צבע',object:'חפץ',animal:'חיה'}[last]||last);
  if(parts[0]==='bridge')return 'הגשר של ראבל · '+last+' משבצות';
  if(parts[0]==='movement')return 'אנגלית בתנועה · '+last;
  if(parts[0]==='post-word')return 'כתיבה בגלויה · '+(WORDS.find(word=>word.id===last)?.he||last);
  if (parts[0] === 'word-form' && Object.hasOwn(WORD_FORM_WORDS, parts[1])) {
    const word = WORD_FORM_WORDS[parts[1]].find(entry => entry.id === last);
    return `התאמת מילים · ${word?.plain || last}`;
  }
  if (parts[0] === 'caption') return 'מתמונה למשפט · '+(WORDS.find(w=>w.id===last)?.pointed || last);
  if (id === 'story:direct:position') return 'סיפורים קטנים · בחירת מקום';
  if (parts[0] === 'story-place') return 'מילות מקום · '+({under:'מתחת',on:'על',near:'ליד',in:'בתוך',above:'מעל'}[last] || last);
  if(['read','workshop'].includes(parts[0]))return `${parts[0]==='workshop'?'בניית מילה':'קריאה'} · ${WORDS.find(w=>w.id===parts[1])?.pointed||parts[1]}`;
  if(parts[0]==='character')return `שמות · ${CHARACTERS.find(c=>c.id===parts[1])?.he||parts[1]}`;
  if(parts[0]==='letter'){const letter=LETTERS[parts[1]]?.find(l=>l.id===parts[2]);return `אות ${letter?.familiar||parts[2]} · ${last==='recognition'?'זיהוי':parts.includes('main')?'כתיבת דפוס / גדולה':'כתיבה'}`;}
  if(id===CLOCK_TRANSFER)return 'משימה קטנה · דקות מעבר לשעה';
  if(id===CLOCK_MINUTES)return 'משימה קטנה · דקות בשעון';
  if(parts[0]==='daily'&&parts[1]==='english')return `משימה קטנה · אנגלית · ${ANIMALS.find(w=>w.id===last)?.en||last}`;
  if(parts[0]==='theater') {
    if(parts[1]==='order'&&Object.hasOwn(THEATER_SETS,parts[2]))return `תיאטרון · סדר של ${last} פעולות · ${THEATER_SETS[parts[2]].name}`;
    if(parts[1]==='prop'&&Object.hasOwn(THEATER_PROPS,last))return `תיאטרון · הבנת רמז · ${THEATER_PROPS[last]}`;
    return { 'theater:party:combine': 'תיאטרון · חיבור קבוצות', 'theater:party:serve': 'תיאטרון · כוס אחת לכל חבר', 'theater:shadow:fit': 'תיאטרון · התאמת גודל הצל' }[id] || id;
  }
  if(parts[0]==='english')return `אנגלית · ${parts[1]==='single'?[...ANIMALS,...COLORS].find(w=>w.id===last)?.en||last:last.replaceAll('-',' ')}`;
  if(parts[0]==='clock')return `שעון · ${parts[1]}:${parts[2].padStart(2,'0')}`;
  if(parts[0]==='objects')return `כמויות · ${parts[1]==='tens'?'עשרות':parts[1]==='bonds'?'מה חסר':parts[1]==='takeaway'?'נותנים ונשאר':'בונים'} · ${parts[2]}`;
  if(parts[0]==='math'&&parts[1]==='write')return `כתיבת מספרים · ${last}`;
  if(parts[0]==='math'&&parts[1]==='dictation')return `כתיבת מספרים משמיעה · ${last}`;
  if(parts[0]==='math')return `חשבון · ${parts[1]==='count'?'ספירה עד '+parts[2]:`${parts[2]} + ${parts[3]}`}`;
  if (parts[0] === 'story') {
    const book = STORIES.find(story => story.id === parts[1]);
    return `${book?.title || 'סיפור'} · צעד ${Number(parts[2]) + 1}`;
  }
  if(parts[0]==='phonics')return `צלילי אנגלית · ${last.toUpperCase()}`;
  return id;
}
export function learningStatus(learner){
  if(learner.storageFailed || learner.status==='storage-error')return 'השמירה במכשיר לא הצליחה. השאירו את המשחק פתוח ונסו שוב.';
  if(!learner.getCode())return 'היסטוריית הלמידה והפארק שמורים במכשיר הזה. חברו אלבום לשיתוף בין המכשירים.';
  if(learner.status==='throttled')return 'הלמידה והפארק שמורים במכשיר. ננסה לשתף את העדכונים שוב אוטומטית בעוד מעט.';
  const receipt=learner.state.receipt?new Date(learner.state.receipt).toLocaleString('he-IL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  return learner.pending?`${learner.pending} עדכוני למידה / פארק שמורים כאן ומחכים לאישור האלבום.${receipt?` אישור אחרון: ${receipt}.`:''}`:learner.status==='syncing'?'בודקים עדכונים באלבום…':receipt?`האלבום אישר את השמירה ב־${receipt}. מכשירים נוספים יקבלו אותה בחיבור הבא.`:'ההיסטוריה שמורה כאן. ממתינים לחיבור לאלבום.';
}
function learningChart(counts, labels) {
  const rows = Object.entries(labels);
  return `<div class="evidence-chart">
    <div class="evidence-bar" aria-hidden="true">${rows.filter(([id]) => counts[id]).map(([id]) =>
      `<span data-evidence="${id}" style="flex-grow:${counts[id]}"></span>`).join('')}</div>
    <dl>${rows.map(([id,label]) => `<div data-evidence="${id}"><dt>${label}</dt><dd>${counts[id]}</dd></div>`).join('')}</dl>
  </div>`;
}

export function parentLearning(learner, verbs=null){
  const items=Object.fromEntries(Object.entries(learner.items).filter(([, item])=>isPracticeAvailable(item.domain)));
  const total=learningSummary(items);
  const movement = isPracticeAvailable('english') && verbEvidence(verbs);
  const review=Object.entries(items).filter(([id,v])=>isChapterAvailable(id.split(':')[0])&&(v.helped||v.independent)&&reviewPriority(v)>=1).sort((a,b)=>reviewPriority(b[1])-reviewPriority(a[1])).slice(0,4);
  const recently=Object.entries(items).sort((a,b)=>b[1].last-a[1].last).slice(0,8);
  const recall=dailyRecall(items);
  const animal=ANIMALS.find(word=>recall.animals.includes(word.id));
  const performed=theaterRecall(items);
  return `<section class="learning-parent"><h3>הצעדים הקטנים של הלמידה</h3><p class="learning-sync-status" role="status">${esc(learningStatus(learner))}</p>
    <h4>מה ראינו ב־${total.seen} פריטים שונים?</h4>
    ${learningChart(total, {first:'היכרות בלבד',modeled:'אחרי דוגמה',practice:'תרגול חופשי',supported:'עם עזרה',independent:'ללא רמז',remembered:'גם ביום אחר'})}
    <p class="parent-note">כל פריט נספר פעם אחת, לפי ההישג הגבוה ביותר שתועד. הצלחה ביום אחר היא זיהוי עצמאי בשני ימים שונים, בהפרש של 20 שעות לפחות.</p>
    ${movement?`<h4>אנגלית בתנועה · הסיבוב האחרון במכשיר הזה</h4>
      ${learningChart(movement,{example:'אחרי דוגמה',hint:'ביקשה רמז',retry:'ניסתה שוב',independent:'ללא עזרה'})}
      <p class="parent-note">כל תשובה נספרת פעם אחת. דוגמה שהמשחק מציג בתחילת הלימוד נספרת בנפרד מבקשת רמז.</p>`:''}
    ${recall.clock||animal||performed?`<h4>מה אריאל עשתה בעצמה גם ביום אחר?</h4><ul class="daily-recall">
      ${recall.clock?'<li>הזיזה את מחוג הדקות אל מעבר לשעה במשימת הרכבת.</li>':''}
      ${animal?`<li>זיהתה את המילה <bdi lang="en" dir="ltr">${esc(animal.en.toLowerCase())}</bdi> במשימת הבריכה.</li>`:''}
      ${performed?'<li>סידרה פעולות בסדר הנכון בתיאטרון, בשתי סצנות ובימים שונים.</li>':''}</ul>`:''}
    ${review.length?`<h4>מה כדאי לפגוש שוב?</h4><ul>${review.map(([id,v])=>`<li>${esc(itemLabel(id))} <small>· ${v.helped>=v.independent?'חיזוק בעזרת דוגמה':'חזרה קצרה כדי לזכור'}</small></li>`).join('')}</ul>`:'<p>כמה משחקים קצרים יתחילו לבנות המלצות אישיות. אין צורך למהר.</p>'}
    ${recently.length?`<details><summary>מה תרגלנו לאחרונה?</summary><ul>${recently.map(([id,v])=>`<li>${esc(itemLabel(id))} · ${v.independent} ללא רמז, ${v.helped} עם עזרה${v.practice?`, ${v.practice} התנסויות`:''}</li>`).join('')}</ul></details>`:''}
    <p class="parent-note">כתיבה חופשית ועל נייר נרשמת כהתנסות בלבד; צורת הציור אינה נבדקת. אפשר להסתכל יחד על האות ולבחור צעד קטן נוסף. ההרפתקה האחרונה נשמרת להמשך באותו מכשיר.</p><button class="secondary-button" type="button" data-learning-refresh>בדיקת שמירה ועדכונים</button></section>`;
}
