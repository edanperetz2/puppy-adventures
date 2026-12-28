import { SESSION_LENGTH } from './adventure.js?v=2.2.2-six';
import { uiIcon } from './art.js';
import { finishLastStep } from './round-lifecycle.js';
import { rewardSticker } from './playable-stickers.js';
import { escapeHtml } from './profiles.js';
import { hebrewText } from './hebrew-display.js';

export const playKey = kind => 'ariel-play-v1:' + kind;
export function readPlay(storage, game) {
  try {
    const s=JSON.parse(storage.getItem(playKey(game.id)));
    if (s?.version===1 && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(s.id)
      && Number.isInteger(s.index) && s.index>=0 && s.index<SESSION_LENGTH && typeof s.solved==='boolean'
      && typeof s.done==='boolean' && (!s.done || (s.index===SESSION_LENGTH-1 && s.solved))
      && Array.isArray(s.helped) && s.helped.every(i=>Number.isInteger(i)&&i>=0&&i<=s.index)
      && game.valid(s.data,s)) return s;
  } catch { /* A damaged activity draft is independent of all other saves. */ }
  return null;
}
export function startPlay(storage, game, again=false, mathMax) {
  const saved=readPlay(storage,game);
  if(saved && !(again && saved.done))return saved;
  return {version:1,id:crypto.randomUUID(),index:0,solved:false,done:false,at:Date.now(),helped:[],data:game.create(Math.random,!saved,mathMax)};
}
// Leave room for touch controls on a short phone while keeping Back in view.
// Wait for the shared round shell to place its heading and the Next button.
export function fitTask(ctx,body) {
  const frame=requestAnimationFrame(()=>{
    const page=body.closest('main');
    if(!page || !body.isConnected)return;
    const bottom=(page.querySelector('[data-next-play]')||body).getBoundingClientRect().bottom;
    if(bottom>window.innerHeight-10 && page.getBoundingClientRect().top>0)
      page.scrollIntoView({block:'start',behavior:'instant'});
  });
  return ()=>cancelAnimationFrame(frame);
}

// A tab left on an earlier screen must not rewind a newer draft, including
// the finished ticket. Start-over is allowed only on an explicit new round.
export function storePlay(storage,game,round,starting=false) {
  try {
    const saved=readPlay(storage,game);
    if(saved) {
      if(saved.id!==round.id && !(starting && saved.done && !round.started && !round.done))return false;
      if(saved.id===round.id && (saved.done || saved.index>round.index ||
        (saved.index===round.index && saved.solved && !round.solved)))return false;
    }
    storage.setItem(playKey(game.id),JSON.stringify(round));
    return true;
  } catch { return false; }
}

export function mountPlay(root,game,round,options) {
  let cleanup,disposed=false,finishing=false;
  const events=new AbortController();
  const say=(...keys)=>!disposed && options.say(keys.flat());
  const label=s=>hebrewText(s,options.nikud);
  const save=(interacted=true)=>{
    if (interacted && !round.done) { round.at = Date.now(); round.started = true; }
    storePlay(options.storage,game,round,!interacted);
  };
  const context=()=>{
    const index=round.index;
    return {index,roundId:round.id,assisted:round.helped.includes(index),data:round.data,nikud:options.nikud,stickers:options.stickers(),buddy:options.buddy?.(),solved:round.solved,
      save,render:paint,say,help(){if(!round.solved&&!round.helped.includes(index)){round.helped.push(index);save();}},
      solve(){if(disposed||round.index!==index||round.solved||round.done)return;round.solved=true;save();options.observe?.(round);paint();}};
  };
  const back='<button type="button" class="text-button" data-return-play>'+uiIcon(options.backHome?'home':'arrow')+(options.backHome?' לבית החברים':' חזרה למסלול')+'</button>';
  function paint() {
    if(disposed)return;
    cleanup?.();cleanup=null;
    const ctx=context();
    if(round.done) {
      root.innerHTML=`<div class="play-nav">${back}</div><section class="play-finished"><h1 tabindex="-1">${label('כָּל הַכָּבוֹד, אַרִיאֵל!')}</h1>${game.keepsake?.(ctx)||''}
        ${round.sticker?`<div class="play-prize">${rewardSticker(round.sticker,'star','reward-sticker')}<p>${label('מַדְבֵּקָה חֲדָשָׁה לָאַלְבּוֹם שֶׁלָּךְ!')}</p></div>`:''}<div class="play-finish-actions"><button class="primary-button" data-again-play>${label('מְשַׂחֲקוֹת שׁוּב')}</button><button class="secondary-button" data-action="album">האלבום שלי</button></div></section>`;
      return;
    }
    const oldPageFocus=document.activeElement?.matches('[data-post-page]');
    const oldFocus=document.activeElement?.closest('[data-play]');
    const previousAction=oldFocus?.dataset.play, previousValue=oldFocus?.dataset.value;
    const title=game.heading?.(ctx)||label(game.title);
    root.innerHTML=`<div class="play-nav">${back}<span class="play-step">${label('צַעַד')} ${round.index+1} ${label('מִתּוֹךְ')} ${SESSION_LENGTH}</span></div>
      <div class="play-heading"><h1 tabindex="-1">${escapeHtml(title)}</h1><button class="circle-button" data-repeat-play aria-label="שמיעת ההוראות שוב">${uiIcon('sound')}</button></div>
      <div class="play-progress" aria-hidden="true">${Array.from({length:SESSION_LENGTH},(_,i)=>`<i class="${i<round.index||i===round.index&&round.solved?'filled':i===round.index?'current':''}"></i>`).join('')}</div>
      <div class="play-body">${game.view(ctx)}</div>${round.solved?`<button type="button" class="primary-button play-next" data-next-play>${label(round.index===SESSION_LENGTH-1?'לַסִּיּוּם':'לַצַּעַד הַבָּא')} ${uiIcon('arrow')}</button>`:''}`;
    cleanup=game.mount?.(ctx,root.querySelector('.play-body'));
    if(oldFocus) {
      const next=[...root.querySelectorAll('[data-play]:not(:disabled)')].find(b=>b.dataset.play===previousAction&&b.dataset.value===previousValue);
      (next||root.querySelector('[data-next-play]')||root.querySelector('[data-play]:not(:disabled)')||root.querySelector('h1'))?.focus({preventScroll:true});
    }
    if(oldPageFocus)root.querySelector('[data-post-page]')?.focus({preventScroll:true});
  }
  const focusTitle=()=>{root.querySelector('h1')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});};
  const replay=()=>round.done?say('correct-1'):say(game.cue(context()));
  const shellButtons='[data-next-play],[data-repeat-play],[data-return-play],[data-again-play]';
  // A browser may omit the native click on the first tap after a drag. Commit a
  // stationary tap at touchend, before WebKit can redirect focus to the old step.
  let navigationTouch;
  root.addEventListener('touchstart',event=>{
    const button=event.target.closest(shellButtons);
    navigationTouch=button && !button.disabled && event.touches.length===1
      ? {button,start:event.touches[0]} : null;
  },{passive:true,signal:events.signal});
  root.addEventListener('touchcancel',()=>{navigationTouch=null;},{signal:events.signal});
  root.addEventListener('touchend',event=>{
    const touch=navigationTouch, end=event.changedTouches[0];
    navigationTouch=null;
    if(!touch || !end || !event.cancelable || event.touches.length || !root.contains(touch.button) ||
      end.identifier!==touch.start.identifier || Math.hypot(end.clientX-touch.start.clientX,end.clientY-touch.start.clientY)>=12)return;
    event.preventDefault();
    touch.button.click();
  },{passive:false,signal:events.signal});
  root.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b||b.disabled||!root.contains(b))return;
    if(b.hasAttribute('data-return-play')){options.back();return;}
    if(b.hasAttribute('data-repeat-play')){options.enableSound();replay();return;}
    if(b.hasAttribute('data-again-play')&&round.done){options.again();return;}
    if('play' in b.dataset && !round.done){game.act(context(),b.dataset.play,b.dataset.value);return;}
    if(!b.hasAttribute('data-next-play')||!round.solved||round.done||finishing)return;
    if(round.index===SESSION_LENGTH-1){
      finishing=true;
      try {
        const result=finishLastStep(round,SESSION_LENGTH,round.solved,()=>({sticker:options.award(round)}));
        if(!result)return;
        round.sticker=result.sticker || null;
        round.done=true;save();paint();focusTitle();say(round.sticker?'complete':'correct-1');
      } finally {finishing=false;}
    } else {
      round.index++;round.solved=false;save();paint();focusTitle();replay();
    }
  },{signal:events.signal});
  paint();save(false);
  return {replay,destroy(){disposed=true;cleanup?.();events.abort();}};
}
