import { heartIcon, buddyIcon } from './sticker-shelf.js';
import { stickerDefinition } from './stickers.js';
import { art, uiIcon } from './art.js';
import { stickerGame, crossedTargets, otherSticker } from './sticker-game.js';
import { playScenery, treasureIcon } from './sticker-world.js';
import { stickerMotion } from './sticker-motion.js';

const sounds={hop:'hop',bounce:'hop',launch:'chime',fly:'tweet',swim:'splash',
  glide:'bell',roll:'pluck',dance:'pluck',bloom:'chime',twirl:'chime'};

function stageView(game, nikud, more) {
  const {index,name,id,motif,item,positions,token,task}=game;
  const icon=treasureIcon(token);
  const instruction=nikud?'גִּרְרִי אֶת הַמַּדְבֵּקָה אוֹ גְּעִי בַּחֲפָצִים':'גררי את המדבקה או געי בחפצים';
  const hint=nikud?'גְּעִי בִּי!':'געי בי!';
  const picture=art(motif, 'sticker-hero');
  const rider=motif==='slide'?'<circle class="sticker-slide-rider" cx="89" cy="25" r="11" fill="#439d92" stroke="#fff9cd" stroke-width="3" opacity="0"/>':'';
  return `<div class="sticker-studio">
    <div class="sticker-banner">
      <button type="button" data-stage="audio" class="studio-round"></button>
      <div><small>✦ ${nikud?'מַדְבֵּקָה':'מדבקה'} <bdi dir="ltr">${String(index+1).padStart(3,'0')}</bdi> ✦</small>
        <h2 id="sticker-name">${name}</h2></div>
      <button type="button" data-stage="close" class="studio-round" aria-label="סגירה וחזרה למשחק">${uiIcon('close')}</button>
    </div>
    <div class="sticker-field" dir="ltr" role="group" aria-label="משחק עם המדבקה">
      ${playScenery(game.theme)}
      <div class="sticker-mover">
        <button type="button" class="sticker-actor" data-sticker="${id}" data-stage="actor" aria-label="${name} · ${hint}">
          <span class="sticker-prop">${picture.replace('</svg>',rider+'</svg>')}</span>
          <span class="sticker-caption" hidden></span>
        </button>
      </div>
      ${positions.map(([x,y],i)=>`<button type="button" class="sticker-target" style="left:${100*x}%;top:${100*y}%"
        data-target="${i}" aria-label="${item} ${i+1}"><span>${icon}</span></button>`).join('')}
      <div class="sticker-sparks" aria-hidden="true"></div>
      <p class="sticker-call" dir="rtl" aria-hidden="true"></p>
    </div>
    <div class="sticker-console">
      <div class="sticker-goal">
        <strong id="sticker-task">${task}</strong>
        <div class="sticker-slots" aria-hidden="true">${positions.map(()=>`<span>${icon}</span>`).join('')}</div>
      </div>
      <p id="sticker-how">${instruction}</p>
      <span class="sticker-status" role="status" aria-live="polite" aria-atomic="true"></span>
      <div class="stage-picks">
        <button type="button" data-stage="favorite">${heartIcon}<span></span></button>
        <button type="button" data-stage="buddy">${buddyIcon}<span></span></button>
      </div>
      <div class="sticker-actions">
        <button type="button" data-stage="magic">${treasureIcon('star')} ${nikud?'עוֹד קֶסֶם':'עוד קסם'}</button>
        ${more?`<button type="button" data-stage="other">${uiIcon('album')} ${nikud?'עוֹד מַדְבֵּקָה':'עוד מדבקה'}</button>`:''}
      </div>
    </div>
  </div>`;
}

// A visit is disposable. Only the IDs of already earned stickers come in.
// Neither reaching the third target nor replaying calls the reward system.
export function createStickerStage({player, motion, shelf}) {
  let visit;
  function close() { visit?.close(); }
  function open(opener, owned, {nikud=true,sound=false}) {
    const id=opener.dataset.sticker;
    if (!owned.includes(id) || !stickerDefinition(id)) return;
    close();
    const dialog=document.createElement('dialog');
    dialog.className='sticker-stage';
    dialog.dir='rtl'; dialog.lang='he';
    dialog.setAttribute('aria-labelledby','sticker-name');
    dialog.setAttribute('aria-describedby','sticker-task sticker-how');
    document.body.append(dialog);
    const overflow=document.body.style.overflow;
    const get=selector=>dialog.querySelector(selector);
    const control=key=>get(`[data-stage="${key}"]`);
    let cleanup, closed=false, changed=false;

    function finish() {
      if (closed) return;
      closed=true;
      cleanup?.();
      if (dialog.open) dialog.close();
      dialog.remove();
      document.body.style.overflow=overflow;
      visit=null;
      if (changed && opener.isConnected) shelf.refresh(opener);
      if (opener.isConnected) opener.focus({preventScroll:true});
    }

    function show(current,replay=0) {
      cleanup?.();
      const game=stickerGame(current,replay,nikud);
      dialog.innerHTML=stageView(game,nikud,owned.length>1);
      const field=get('.sticker-field'), actor=control('actor'), magic=control('magic');
      const targets=[...field.querySelectorAll('[data-target]')];
      const slots=[...dialog.querySelectorAll('.sticker-slots span')];
      const fx=stickerMotion(field,game,motion);
      const call=get('.sticker-call'), status=get('.sticker-status');
      const found=new Set();
      let pointer, afterDrag=false, callTimer, finalTimer;
      const done=()=>found.size===targets.length;
      const events=new AbortController();
      const listen=(parent,type,listener)=>parent.addEventListener(type,listener,{signal:events.signal});
      cleanup=()=>{
        events.abort();
        clearTimeout(callTimer);
        clearTimeout(finalTimer);
        player.stop();
        fx.stop();
      };
      function paintPicks() {
        const picks = shelf.read();
        const favorite = picks.favorites.includes(current);
        const companion = picks.buddy === current;
        for (const [key, pressed, label] of [
          ['favorite', favorite, favorite ? 'באהובות' : 'לאהובות'],
          ['buddy', companion, companion ? 'איתי במסע' : 'לקחת איתי'],
        ]) {
          const button = control(key);
          button.setAttribute('aria-pressed', String(pressed));
          button.setAttribute('aria-label', key === 'favorite' ? 'מדבקה אהובה' : 'ליווי בהרפתקאות');
          button.querySelector('span').textContent = label;
        }
      }
      paintPicks();
      for (const kind of ['favorite','buddy']) listen(control(kind), 'click', () => {
        if (!shelf.toggle(current, kind)) return say('לא הצלחנו לשמור את הבחירה');
        changed = true;
        paintPicks();
        const on = control(kind).getAttribute('aria-pressed') === 'true';
        if (on) fx.burst([.5,.5],kind === 'favorite' ? 'heart' : 'star',8);
        say(kind === 'favorite' ? (on ? 'נוספה לאהובות!' : 'יצאה מהאהובות')
          : (on ? 'יוצאות יחד!' : 'חזרה לאלבום'));
      });
      function audioButton() {
        const button=control('audio');
        button.innerHTML=uiIcon(sound?'sound':'muted');
        button.setAttribute('aria-pressed',String(sound));
        button.setAttribute('aria-label',sound?'כיבוי הקול במשחק המדבקה':'הפעלת הקול במשחק המדבקה');
      }
      function say(text) {
        clearTimeout(callTimer);
        call.textContent=text;
        status.textContent=text;
        callTimer=setTimeout(()=>{call.textContent='';},1550);
      }
      function react(enter=false) {
        player.play(actor,{sound,nikud},sounds[game.travel]);
        fx.react(enter);
        say(game.caption);
      }
      function celebrate() {
        const cheer=nikud?'כָּל הַכָּבוֹד!':'כל הכבוד!';
        field.classList.add('sticker-win');
        get('.sticker-goal strong').textContent=cheer;
        get('#sticker-how').textContent=nikud?'אָסַפְתְּ אֶת כֻּלָּם!':'אספת את כולם!';
        magic.innerHTML=uiIcon('again')+' '+(nikud?'עוֹד פַּעַם':'עוד פעם');
        say(nikud?'הִצְלַחְתְּ!':'הצלחת!');
        fx.celebrate();
      }
      function collect(i,dragging=false) {
        if (!targets[i] || found.has(i)) return;
        const focus=targets[i]===document.activeElement;
        found.add(i);
        targets[i].disabled=true;
        slots[found.size-1].classList.add('filled');
        const point=game.positions[i];
        if (!dragging) fx.move(point);
        fx.burst(point);
        clearTimeout(callTimer);
        call.textContent='';
        status.textContent=`${found.size} מתוך ${targets.length}`;
        if (sound) player.playClip(['pluck','bell','chime'][found.size-1]);
        if (done()) {
          if (!motion()) celebrate();
          else finalTimer=setTimeout(celebrate,380);
        }
        if (focus) (targets.find(target=>!target.disabled)||magic).focus({preventScroll:true});
      }
      function point(event) {
        const rect=field.getBoundingClientRect();
        return [(event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height];
      }
      function drag(event) {
        if (pointer?.id!==event.pointerId) return;
        const here=point(event);
        const distance=Math.hypot(here[0]-pointer.start[0],here[1]-pointer.start[1])*field.clientWidth;
        if (!afterDrag && distance<7) return;
        afterDrag=true;
        if (done() && !field.classList.contains('sticker-win')) return;
        fx.move(here,true); fx.trail(here);
        for(const i of crossedTargets(game.positions,pointer.last,here,.127)) collect(i,true);
        pointer.last=here;
      }
      listen(field,'pointerdown',event=>{
        if(pointer || event.button!==0 || !event.isPrimary) return;
        afterDrag=false;
        const start=point(event);
        pointer={id:event.pointerId,start,last:start};
        (event.target.closest('button')||field).setPointerCapture(event.pointerId);
      });
      listen(field,'pointermove',drag);
      listen(field,'pointerup',event=>{
        if(pointer?.id!==event.pointerId) return;
        drag(event); pointer=null;
      });
      for (const type of ['pointercancel','lostpointercapture']) listen(field,type,event=>{
        if (pointer?.id===event.pointerId) pointer=null;
      });
      listen(field,'click',event=>{
        if (afterDrag && event.detail) return;
        const target=event.target.closest('[data-target]');
        if (target) return collect(Number(target.dataset.target));
        if (actor.contains(event.target) || done()) return react();
        const here=point(event);
        const nearby=crossedTargets(game.positions,here,here,.127).find(i=>!found.has(i));
        if(nearby !== undefined) return collect(nearby);
        fx.move(here);
        fx.burst(here,'star',5);
      });
      listen(magic,'click',()=>{
        if (field.classList.contains('sticker-win')) show(current,replay+1);
        else if (!done()) react();
      });
      const other=control('other');
      if (other) listen(other,'click',()=>{
        const next=otherSticker(owned,current);
        if (next) show(next);
      });
      listen(control('audio'),'click',()=>{
        sound=!sound; audioButton();
        if(sound) react(); else player.stop();
      });
      listen(control('close'),'click',finish);
      audioButton();
      if (!dialog.open) dialog.showModal();
      actor.focus({preventScroll:true});
      react(true);
    }

    visit={close:finish};
    dialog.addEventListener('cancel',event=>{ event.preventDefault(); finish(); });
    dialog.addEventListener('close',finish);
    dialog.addEventListener('click',event=>{if (event.target===dialog) finish();});
    document.body.style.overflow='hidden';
    show(id);
  }
  return {open,close};
}
