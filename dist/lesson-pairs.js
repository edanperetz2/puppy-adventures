import { handwrittenWord } from './word-form-view.js';

// Always draw the unpointed spelling. A vowel mark is part of the printed
// label, never a separate handwriting stroke or draggable tile.
function glyph(q,value,print) {
  if (!print && q.language==='he') return handwrittenWord(value);
  const text=print?q.labels[q.goal.indexOf(value)]??value.toUpperCase():value;
  return `<bdi lang="${q.language}">${text}</bdi>`;
}

export function pairExample({q,hint}) {
  const hebrew=q.language==='he';
  // Model the gesture with a different letter. Hint can show one real pair.
  const examples=hebrew?'אבשלד':'abmrd';
  const example=[...examples].find(v=>!q.goal.includes(v));
  const value=hint?q.goal[0]:example;
  const names=hebrew?['כְּתַב יָד','דְּפוּס']:['קְטַנָּה','גְּדוֹלָה'];
  const card=print=>`<span><i>${glyph(q,value,print)}</i>${names[Number(print)]}</span>`;
  return `<div class="pair-example${value.length>1?' words':''}" dir="${hebrew?'rtl':'ltr'}">
    ${card(q.reverse)}
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
    ${card(!q.reverse)}
  </div>`;
}

export function pairBoard({q,answer,picked,phase}) {
  const placed=phase==='model'?q.goal:answer;
  const targets=q.goal.map((value,i)=>{
    const mate=placed[i];
    return `<button type="button" class="pair-target${mate?' filled':''}" data-edit="pair" data-i="${i}">
      <span>${glyph(q,value,!q.reverse)}</span>
      <span class="pair-pocket">${mate?glyph(q,mate,q.reverse):'<i aria-label="כאן מניחים">+</i>'}</span>
    </button>`;
  });
  const choices=q.choices.map((v,i)=>`<button type="button" class="pair-piece" data-edit="pick" data-i="${i}"
    aria-pressed="${picked===i}" ${placed.includes(v)?'disabled':''}>${glyph(q,v,q.reverse)}</button>`);
  return `<div class="pair-board${q.goal[0].length>1?' words':''}" style="--pairs:${q.goal.length}" dir="${q.language==='he'?'rtl':'ltr'}">
    <div class="pair-targets">${targets.join('')}</div>
    <div class="pair-pieces">${choices.join('')}</div>
  </div>`;
}

// A tap selects a tile, a second tap places it. A drag specifies both in one
// move. Replacing a pair returns the displaced piece to its original tray.
export function editPair(turn,action,i,source) {
  const {q,answer,picked}=turn;
  if (action==='pick') {
    if (q.choices[i] && !answer.includes(q.choices[i])) turn.picked=picked===i?null:i;
    return;
  }
  if (action!=='pair'||!q.goal[i]) return;
  const piece=source??picked;
  const value=piece===null?null:q.choices[piece];
  if (value===undefined || answer[i]===value) return;
  const next=answer.slice();
  const from=next.indexOf(value);
  if (value!==null && from>=0) next[from]=next[i];
  next[i]=value;
  turn.history.push(answer);
  turn.answer=next;
  turn.picked=null;
}

// Pointer capture keeps a drag alive outside the source button on touch
// screens. Never judge a drop here. All pairs are checked together.
export function bindPairs(root,canStart,place) {
  const events=new AbortController();
  let drag,ignoreClick=false;
  function cancel() {
    if (!drag) return;
    const {ghost,source,over,id}=drag;
    drag=null;
    ghost?.remove();
    over?.classList.remove('over');
    source.classList.remove('lifting');
    if (source.hasPointerCapture(id)) source.releasePointerCapture(id);
  }
  function down(e) {
    if (!e.isPrimary || e.button!==0 || drag) return;
    ignoreClick=false;
    const source=e.target.closest('.pair-piece,.pair-target.filled');
    if (!source || source.matches(':disabled') || !canStart()) return;
    source.setPointerCapture(e.pointerId);
    drag={source,id:e.pointerId,x:e.clientX,y:e.clientY};
  }
  function update(e) {
    if (!drag || drag.id!==e.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return;
      const {source}=drag;
      const piece=source.querySelector('.pair-pocket')||source;
      const ghost=document.createElement('div');
      ghost.className=source.closest('.pair-board.words')?'pair-ghost words':'pair-ghost';
      ghost.setAttribute('aria-hidden','true');
      ghost.style.width=Math.min(piece.clientWidth,140)+'px';
      ghost.append(piece.firstElementChild.cloneNode(true));
      document.body.append(ghost);
      drag.ghost=ghost;
      source.classList.add('lifting');
    }
    drag.ghost.style.left=e.clientX+'px';
    drag.ghost.style.top=e.clientY+'px';
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pair-target');
    drag.over?.classList.remove('over');
    drag.over=target && root.contains(target)?target:null;
    drag.over?.classList.add('over');
  }
  function up(e) {
    if (!drag || drag.id!==e.pointerId) return;
    update(e);
    const {source,ghost,over}=drag;
    cancel();
    if (!ghost) return;
    ignoreClick=true;
    // Keep the capture target connected through touchend. Replacing the board
    // inside pointerup can swallow the next tap, for example a quick Undo.
    if (over) requestAnimationFrame(()=>{
      if (root.contains(source) && canStart()) place(source,Number(over.dataset.i));
    });
  }
  for (const [name,fn] of Object.entries({pointerdown:down,pointermove:update,pointerup:up,
    pointercancel:cancel,lostpointercapture:cancel})) root.addEventListener(name,fn,{signal:events.signal});
  // A fast flick can otherwise start inertial scrolling and consume the
  // next tap. Keep normal scrolling everywhere except a captured tile.
  root.addEventListener('touchmove',e=>{
    if (drag && e.cancelable && e.touches.length===1) e.preventDefault();
  },{passive:false,signal:events.signal});
  root.addEventListener('click',e=>{
    if (ignoreClick && e.detail) {
      ignoreClick=false;
      e.stopImmediatePropagation();
    }
  },{capture:true,signal:events.signal});
  window.addEventListener('blur',cancel,{signal:events.signal});
  return {cancel, destroy(){cancel();events.abort();}};
}
