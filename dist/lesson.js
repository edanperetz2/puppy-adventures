import { uiIcon } from './art.js';
import { applyHebrewText } from './hebrew-display.js';
import { lessons, subjectOf, subjects } from './lesson-routes.js';
import { newTurn, planRound, canCheck, check, pacing, savePacing } from './lesson-engine.js';
import { guide, castRound, act } from './lesson-cast.js';
import { board, edit, visual } from './lesson-board.js';
import { bindPairs } from './lesson-pairs.js';
import { hebrewBanks } from './lesson-hebrew.js';
import { englishBanks } from './lesson-english.js';
import { mathBanks } from './lesson-math.js';
export const banks={...hebrewBanks,...englishBanks,...mathBanks};
const retryText='נְנַסֶּה שׁוּב? אֶפְשָׁר לְשַׁנּוֹת.';
const praise=['נֶהֱדָר!','כָּל הַכָּבוֹד!','הִצְלַחְתְּ!'];
const controls=(action,title,icon,disabled=false)=>`<button data-edit="${action}" ${disabled?'disabled':''}>${uiIcon(icon)}${title}</button>`;

export function mountLesson(root,key,api) {
  const {narrator,storage,settings}=api;
  const id=crypto.randomUUID();
  const bank=banks[key];
  const {questions,alternate}=planRound(bank,pacing(storage,key).level,settings());
  const leads=castRound(), outcomes=[];
  const subject=subjectOf(key);
  let index=0,turn,heard,busy=false,dead=false,speech=0,unlock=0;
  const complete=()=>outcomes.length===questions.length;
  const blocked=()=>turn.q.required && !heard;
  const pairs=['case','hand'].includes(key)?bindPairs(root,
    ()=>!dead && !complete() && performance.now()>=unlock && ['build','retry'].includes(turn.phase),
    (source,target)=>{
      const i=Number(source.dataset.i);
      const piece=source.dataset.edit==='pick'?i:turn.q.choices.indexOf(turn.answer[i]);
      change('pair',target,piece);
    }):null;
  function draw() {
    pairs?.cancel();
    const {q,phase,attempts,hint,guided}=turn;
    const done=phase==='solved', model=phase==='model';
    const showSolution=q.type!=='match' && key!=='place' && (done||model||(guided&&attempts.size>0));
    const playing=busy && blocked();
    const label=done?praise[index%3]:model?'נִרְאֶה דֻּגְמָה':guided?'נַעֲשֶׂה יַחַד':hint?q.hint:phase==='retry'?retryText:'';
    const pairHelp=turn.picked!==null?'עַכְשָׁו גְּעִי בַּזּוּג הַמַּתְאִים לְמַעְלָה.':'';
    const warning=blocked()&&!busy;
    const explanation=warning?(settings().sound?'נְנַסֶּה לִשְׁמֹעַ שׁוּב':'כְּדֵי לִשְׁמֹעַ, הַפְעִילִי קוֹל') :pairHelp||label;
    const focus=document.activeElement;
    const last=root.contains(focus) ? [focus.dataset.edit,focus.dataset.i]:null;
    root.dataset.phase=phase;
    root.dataset.lesson=key;
    root.innerHTML=`
      <div class="lesson-path">
        <button data-go="${subject}">${uiIcon('arrow')}${subjects[subject].title}</button>
        <h1 tabindex="-1">${lessons[key][0]}</h1>
        <span>${index+1} מתוך 6</span>
      </div>
      <div class="lesson-progress" aria-hidden="true">${questions.map((_,i)=>`<i class="${i<outcomes.length?'passed':i===index?'current':''}"></i>`).join('')}</div>
      <section class="lesson-card">
        <div class="lesson-stage">
          ${guide(leads[index],turn)}
          <div class="lesson-clue">${visual(q,turn)}</div>
          <div class="lesson-tools">
            ${q.voice?controls('sound',q.required?'שוב':'הקראה','sound',model):''}
            ${controls('hint','רמז','hint',done||model||blocked())}
          </div>
        </div>
        <h2>${q.prompt}</h2>
        <div class="lesson-feedback" role="status" aria-live="polite">${explanation}${showSolution?` <bdi>${q.solution}</bdi>`:''}</div>
        <fieldset class="lesson-board" ${done||model||blocked()?'disabled':''} aria-label="בניית התשובה">${board(turn)}</fieldset>
        <div class="lesson-actions">
         ${complete()?'':done?`<button class="primary-button" data-edit="next">הַבָּא ${uiIcon('arrow')}</button>`:
           model?`<button class="primary-button" data-edit="fresh">אֲנִי מְנַסָּה ${uiIcon('arrow')}</button>`:
           warning?`${settings().sound && key==='spell' && q.level>1?controls('offline','מילה אחרת','again'):''}<button class="primary-button" data-edit="sound">${uiIcon('sound')} הַשְׁמָעָה</button>`:
           `${controls('clear','ניקוי','close',!turn.history?.length||playing)}
           ${controls('undo','ביטול','again',!turn.history?.length||playing)}
           <button class="primary-button" data-edit="check" ${!canCheck(turn)||blocked()?'disabled':''}>${uiIcon(playing?'sound':'check')}${playing?'מַקְשִׁיבוֹת':'בְּדִיקָה'}</button>`}
        </div>
      </section>`;
    applyHebrewText(root,settings().nikud);
    if (last?.[0]) root.querySelector(`[data-edit="${last[0]}"]${last[1]===undefined?'':`[data-i="${last[1]}"]`}`)?.focus({preventScroll:true});
  }

  async function say() {
    const current=++speech, {q}=turn;
    if (!q.voice || dead) return;
    if (!settings().sound) { draw(); return; }
    busy=true;
    draw();
    const played=await narrator.say(q.voice,{quietFailure:true});
    if (dead || current!==speech) return;
    busy=false;
    if (played) heard=true;
    draw();
  }
  function start(q=questions[index],guided=false) {
    speech++;
    narrator.stop();
    busy=false;
    turn=newTurn(q,guided);
    heard=!q.required;
    unlock=performance.now()+240;
    if (q.required) void say();
    else draw();
    act(root,'enter',api.motion());
    api.focusTitle();
  }
  function submit() {
    if (!canCheck(turn)||blocked()) return;
    ++speech; narrator.stop(); busy=false;
    const result=check(turn);
    unlock=performance.now()+340;
    if (result) {
      outcomes.push(result);
      api.react('correct-1');
      if (complete()) {
        savePacing(storage,key,outcomes,bank.limit?.(settings())??bank.max);
        api.finish({id,key,outcomes});
        draw();
        act(root,'win',api.motion());
        return;
      }
      void narrator.say('correct-'+(1+index%3),{quietFailure:true});
    } else {
      api.react('try-again');
      void narrator.say('try-again',{quietFailure:true});
    }
    draw();
    act(root,result?'win':'retry',api.motion());
  }
  function click(e) {
    const button=e.target.closest('[data-edit]');
    if (!button||button.matches(':disabled')||dead||complete()) return;
    const action=button.dataset.edit;
    if (action==='sound') {
      if (!settings().sound) { root.parentElement.querySelector('.sound-toggle').click(); return; }
      if (!turn.q.required && key!=='place' && turn.phase!=='solved') turn.hint=true;
      void say(); return;
    }
    if (action==='cheer') {
      act(root,'tap',api.motion());
      return;
    }
    if (performance.now()<unlock) return;
    if (action==='offline' && blocked() && key==='spell') {
      // Installed starter words have guaranteed speech. Never advance the
      // harder skill for solving an easier replacement.
      start(alternate({...turn.q,level:0},index),true);
      return;
    }
    if (action==='next' && turn.phase==='solved') {index++; start(); return;}
    if (action==='fresh' && turn.phase==='model') {start(alternate(turn.q,index),true); return;}
    if (blocked() || ['model','solved'].includes(turn.phase)) return;
    if (action==='check') { submit(); return; }
    if (action==='hint') { turn.hint=true; draw(); act(root,'retry',api.motion()); return; }
    if (action==='count'){
      turn.crossed??=[];
      const i=Number(button.dataset.i);
      turn.crossed=turn.crossed.includes(i)?turn.crossed.filter(x=>x!==i):[...turn.crossed,i];
      draw();
      return;
    }
    change(action,Number(button.dataset.i));
  }
  function change(action,i,source) {
    edit(turn,action,i,source);
    turn.phase='build';
    draw();
    act(root,'edit',api.motion());
  }
  root.addEventListener('click',click);
  return {
    start,
    onAudio(status){root.classList.toggle('speaking',status==='speaking');},
    preferences(){ if (complete()) return; if (turn.q.required && settings().sound && !heard) void say(); else draw(); },
    destroy(){dead=true; ++speech; pairs?.destroy(); root.removeEventListener('click',click);}
  };
}
