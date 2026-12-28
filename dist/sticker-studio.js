import { art, pup, uiIcon } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { isSticker, stickerDefinition } from './stickers.js';
import { backdrop, scenes, studioIcon } from './studio-sets.js';

export const STUDIO_KEY='puppy-sticker-studio-v1';
const limit=6, pageSize=5, sizes=[17,23,30], tilts=[0,15,-15];
const picture=id=>id==='luli'?pup('luli'):art(id);
const label=id=>stickerDefinition(id)?.name||'לוּלִי';
const clamp=(n,min)=>Math.round(Math.max(min,Math.min(100-min,n))*10)/10;

export function studioButton(album=false) {
  return `<button type="button" data-action="studio" class="${album?'album-studio':''}">${studioIcon}
    <span>${album?'סְטוּדְיוֹ הַמַּדְבֵּקוֹת':'הַסְּטוּדְיוֹ'}</span>${album?uiIcon('arrow'):''}</button>`;
}

export function studioPalette(earned,{buddy,favorites=[]}) {
  const owned=new Set(earned.filter(isSticker));
  const result=[...new Set([buddy,...favorites,...[...owned].reverse()].filter(id=>owned.has(id)))];
  return result.length ? result : ['luli'];
}

function piece(id,x,y,size=1,tilt=0) {
  if(![0,1,2].includes(size))size=1;
  if(![0,1,2].includes(tilt))tilt=0;
  // The board is 8:5 and each sticker is square.
  const r=sizes[size]/2+1;
  return {id,x:clamp(x,r),y:clamp(y,r*1.6),size,tilt};
}

export function studioBoard(saved,palette) {
  if(!saved || !Array.isArray(saved.cast)) {
    const places=[[50,46],[20,70],[79,68]];
    return {scene:'sky',cast:palette.slice(0,3).map((id,i)=>piece(id,...places[i],i?1:2,i))};
  }
  const cast=saved.cast.filter(p=>p && palette.includes(p.id) && Number.isFinite(p.x) && Number.isFinite(p.y))
    .slice(0,limit).map(p=>piece(p.id,p.x,p.y,p.size,p.tilt));
  return {scene:typeof saved.scene==='string' && Object.hasOwn(scenes,saved.scene)?saved.scene:'sky',cast};
}

export function mountStudio(root,{storage,earned,shelf,nikud,chime}) {
  const text=s=>hebrewText(s,nikud);
  const palette=studioPalette(earned,shelf);
  const events=new AbortController();
  const listen=(event,fn)=>root.addEventListener(event,fn,{signal:events.signal});
  const history=[];
  let saved;
  try { saved=JSON.parse(storage.getItem(STUDIO_KEY)); } catch { /* New or private session. */ }
  let board=studioBoard(saved,palette);
  let selected=board.cast.length?0:-1, pending=selected<0?palette[0]:null, page=0, drag, ignoreClick=false, timer;
  const pages=Math.ceil(palette.length/pageSize);
  const get=s=>root.querySelector(s);
  const showLabel='הַהוֹפָעָה שֶׁלִּי';
  root.innerHTML=text(`<div class="set-title"><div>${studioIcon}<h1 tabindex="-1">סְטוּדְיוֹ הַמַּדְבֵּקוֹת</h1></div>
    <button data-action="home" aria-label="לַבַּיִת">${uiIcon('home')}</button></div>
    <div class="set-picker">${Object.entries(scenes).map(([scene,title])=>`<button data-scene="${scene}">${art({sky:'rocket',garden:'flower',sea:'fish'}[scene])} ${title}</button>`).join('')}</div>
    <div class="set-body">
      <section class="set-board" aria-label="הַבָּמָה">
        <button class="set-drop" aria-label="הַנָּחָה עַל הַבָּמָה"></button>
        <div class="set-cast"></div>
        <div class="set-lights" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="left:${(i*53+9)%96}%;top:${(i*31+8)%94}%;--delay:${i%6*.14}s">✦</i>`).join('')}</div>
      </section>
      <div class="set-instruction" role="status"></div>
      <div class="set-tools">
        <button data-edit="size" aria-label="גֹּדֶל"><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M10 14 4 20m0-6v6h6M14 10l6-6m-6 0h6v6"/></svg>גֹּדֶל</button>
        <button data-edit="tilt">${uiIcon('again')}סִבּוּב</button>
        <button data-edit="remove">${uiIcon('close')}הֲסָרָה</button>
        <button data-edit="undo">${uiIcon('arrow')}בִּטּוּל</button>
      </div>
      <div class="set-rack"><button data-page="-1" aria-label="לַקּוֹדְמוֹת">${uiIcon('arrow')}</button>
        <div class="set-palette"></div><button data-page="1" aria-label="לַבָּאוֹת">${uiIcon('arrow')}</button></div>
      ${pages>1?`<label class="set-pages">הַמַּדְבֵּקוֹת שֶׁלִּי
        <select dir="ltr" data-set-page>${Array.from({length:pages},(_,i)=>`<option value="${i}">${i*pageSize+1} – ${Math.min((i+1)*pageSize,palette.length)} / ${palette.length}</option>`).join('')}</select>
      </label>`:''}
      <div class="set-bottom"><button data-show>${showLabel}</button>
        <button data-action="album">לָאַלְבּוֹם</button></div>
      <p class="set-save" role="alert"></p>
    </div>`);
  const stage=get('.set-board'), drop=get('.set-drop'), holder=get('.set-cast');
  const tip=get('.set-instruction'), show=get('[data-show]');
  function stop() {
    clearTimeout(timer);
    stage.classList.remove('on-show');
    show.setAttribute('aria-pressed','false');
    show.innerHTML=`<i aria-hidden="true"></i>${text(showLabel)}`;
  }
  function paint() {
    stop();
    if(stage.dataset.set!==board.scene) {
      stage.dataset.set=board.scene;
      drop.innerHTML=backdrop(board.scene);
    }
    for(const b of root.querySelectorAll('[data-scene]'))b.setAttribute('aria-pressed',String(b.dataset.scene===board.scene));
    holder.innerHTML=board.cast.map(({id,x,y,size,tilt},i)=>`<button class="set-piece" data-piece="${i}"
      aria-label="${text(label(id))}" aria-pressed="${i===selected}"
      style="left:${x}%;top:${y}%;width:${sizes[size]}%;--angle:${tilts[tilt]}deg;--delay:${i*.18}s">
      <span>${picture(id)}</span></button>`).join('');
    for(const b of root.querySelectorAll('[data-edit]'))b.disabled=b.dataset.edit==='undo'?!history.length:selected<0;
    get('.set-palette').innerHTML=palette.slice(page*pageSize,(page+1)*pageSize).map(id=>
      `<button data-pick="${id}" aria-label="${text(label(id))}" aria-pressed="${id===pending}">${picture(id)}</button>`).join('');
    for(const b of root.querySelectorAll('[data-page]'))b.disabled=pages<=1;
    if(pages>1)get('[data-set-page]').value=String(page);
    show.disabled=!board.cast.length;
    tip.textContent=text(pending?'עַכְשָׁו נִגְּעִי בַּבָּמָה כְּדֵי לְהַנִּיחַ.':
      board.cast.length===limit?'הַבָּמָה מְלֵאָה! אֶפְשָׁר לְהָסִיר מַדְבֵּקָה.':'בַּחֲרִי מַדְבֵּקָה וְגַם מָקוֹם עַל הַבָּמָה.');
  }
  function commit(next,undo=false) {
    if(!undo) {history.push(board);if(history.length>30)history.shift();}
    board=next;pending=null;
    try {storage.setItem(STUDIO_KEY,JSON.stringify(board));get('.set-save').textContent='';}
    catch {get('.set-save').textContent=text('הַבָּמָה נִשְׁמֶרֶת רַק עַד הַיְּצִיאָה.');}
    paint();
  }
  function replace(i,item) {
    const cast=board.cast.slice();cast[i]=item;selected=i;
    commit({...board,cast});
  }
  function place(x,y) {
    if(pending&&board.cast.length<limit) {
      selected=board.cast.length;
      commit({...board,cast:[...board.cast,piece(pending,x,y)]});
    } else if(selected>=0) {
      const {id,size,tilt}=board.cast[selected];
      replace(selected,piece(id,x,y,size,tilt));
    }
  }
  function perform() {
    if(!board.cast.length)return;
    if(stage.classList.contains('on-show'))return stop();
    chime();stage.classList.add('on-show');show.setAttribute('aria-pressed','true');
    show.textContent=text('עֲצִירָה');timer=setTimeout(stop,4200);
  }
  function point(e) {
    const r=stage.getBoundingClientRect();
    return {x:(e.clientX-r.left)*100/r.width,y:(e.clientY-r.top)*100/r.height};
  }
  listen('change',e=>{
    if(e.target.matches('[data-set-page]')) {page=e.target.selectedIndex;paint();}
  });
  listen('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled||drag)return;
    if(ignoreClick&&e.detail&&stage.contains(b)){ignoreClick=false;return;}
    const d=b.dataset;
    if('show' in d)return perform();
    if(d.scene && board.scene!==d.scene)commit({...board,scene:d.scene});
    else if(d.page){page=(page+Number(d.page)+pages)%pages;paint();}
    else if(d.pick) {
      if(board.cast.length===limit){tip.textContent=text('כְּדֵי לְהוֹסִיף, הָסִירִי מַדְבֵּקָה מֵהַבָּמָה.');return;}
      selected=-1;pending=d.pick;paint();
      if(!e.detail)drop.focus({preventScroll:true});
    } else if('piece' in d) {
      selected=Number(d.piece);pending=null;paint();get('[data-piece="'+selected+'"]').focus({preventScroll:true});
    } else if(b===drop) {
      const {x,y}=e.detail?point(e):{x:50,y:50};place(x,y);
      if(!e.detail)get('[aria-pressed=true].set-piece')?.focus({preventScroll:true});
    } else if(d.edit==='undo' && history.length) {
      const previous=history.pop();selected=previous.cast.length-1;commit(previous,true);
    } else if(d.edit && selected>=0) {
      if(d.edit==='remove') {
        const cast=board.cast.filter((_,i)=>i!==selected);selected=cast.length-1;commit({...board,cast});
      } else {
        const p=board.cast[selected];
        replace(selected,piece(p.id,p.x,p.y,(p.size+Number(d.edit==='size'))%3,(p.tilt+Number(d.edit==='tilt'))%3));
      }
    }
  });
  listen('keydown',e=>{
    const b=e.target.closest('[data-piece]');
    const delta={ArrowUp:[0,-5],ArrowDown:[0,5],ArrowLeft:[-5,0],ArrowRight:[5,0]}[e.key];
    if(!b||!delta||drag)return;
    e.preventDefault();selected=Number(b.dataset.piece);
    const p=board.cast[selected];replace(selected,piece(p.id,p.x+delta[0],p.y+delta[1],p.size,p.tilt));
    get('[aria-pressed=true].set-piece').focus({preventScroll:true});
  });
  listen('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || drag)return;
    ignoreClick=false;
    const b=e.target.closest('[data-piece]');
    if(!b)return;
    stop();b.setPointerCapture(e.pointerId);
    drag={b,id:e.pointerId,i:Number(b.dataset.piece),from:point(e)};
  });
  listen('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const at=point(e),{i,b,from}=drag,p=board.cast[i];
    const dx=at.x-from.x,dy=at.y-from.y;
    if(!drag.to && Math.abs(dx)+Math.abs(dy)<1.4)return;
    drag.to=piece(p.id,p.x+dx,p.y+dy,p.size,p.tilt);
    b.style.left=drag.to.x+'%';b.style.top=drag.to.y+'%';b.classList.add('moving');
  });
  listen('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {i,to}=drag;drag=null;
    if(to){ignoreClick=true;replace(i,to);}
  });
  function cancelDrag(e) {
    if(drag?.id===e.pointerId){drag=null;paint();}
  }
  listen('pointercancel',cancelDrag);listen('lostpointercapture',cancelDrag);
  paint();
  return {destroy(){clearTimeout(timer);events.abort();}};
}
