import { art, pup, uiIcon } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { spokenNumber } from './number-workshop.js?v=2.3.0-numbers';

// The cursor records actions, not answers. Tens move as one bundle of ten,
// taking away begins with a full tray, and addition starts with one group.
export function counterState(path, {total,part,layout}, cursor) {
  const subtract=path==='left', add=path==='add', tens=path==='tens';
  const rods=tens ? Math.floor(total/10) : 0;
  const start=subtract ? total : add ? (layout==='small-first' ? part : total-part) : 0;
  const steps=subtract ? part : tens ? rods+part : total-start;
  const index=Math.max(0,Math.min(steps,cursor));
  const amount=Math.min(index,rods)*10+Math.max(0,index-rods);
  const value=start+(subtract ? -amount : amount);
  const equation=add ? `${start} + ${index} = ` : subtract ? `${start} − ${index} = ` : tens ? `${Math.min(index,rods)*10} + ${Math.max(0,index-rods)} = ` : '';
  return {start,index,steps,value,rods,equation,done:index===steps,change:subtract?'−1':index<rods?'+10':'+1'};
}

function counters(path, q, state) {
  const {start,value,index,rods,steps}=state;
  const subtract=path==='left', tens=path==='tens';
  const size=tens ? steps : q.total;
  const tile=art(q.item);
  const cells=Array.from({length:size},(_,i)=>{
    const lit=tens ? i<index : i<value;
    const last=index>0 && i===(subtract?value:tens?index-1:value-1);
    const role=i<rods?'rod':path==='add' && i<start?'given':'unit';
    return `<span class="count-chip ${role} ${lit?'lit':''} ${last?'moved':''}">
      ${i<rods?`<i>${'<b></b>'.repeat(10)}</i><small>10</small>`:tile}</span>`;
  }).join('');
  return `<span class="count-tray" dir="ltr">${cells||'<b>∅</b>'}</span>
    ${subtract?`<span class="count-share">${pup('luli')}${tile.repeat(index)}<b dir="ltr">${index} / ${steps}</b></span>`:''}`;
}

export function countTogether({trigger,path,task,nikud,signal,speak,audioEnabled,stopSpeaking}) {
  const text=s=>hebrewText(s,nikud);
  const panel=document.createElement('dialog');
  panel.className='count-together';
  panel.setAttribute('aria-labelledby','count-title');
  const title={count:'נִסְפֹּר בְּיַחַד',add:'נְחַבֵּר בְּיַחַד',left:'נִתֵּן לְלוּלִי',tens:'עֲשָׂרוֹת וִיחִידוֹת'}[path];
  panel.innerHTML=text(`<div class="count-head">${pup('tofi')}<h2 id="count-title">${title}</h2>
      <button data-count="exit" aria-label="סְגִירָה">${uiIcon('close')}</button></div>
    <button class="count-work" data-count="step" autofocus>
      <span class="count-pictures" aria-hidden="true"></span>
      <span class="count-total" dir="ltr" aria-live="polite"></span>
    </button>
    <div class="count-buttons">
      <button data-count="undo" aria-label="צַעַד אָחוֹר">${uiIcon('arrow')}</button>
      <button data-count="forward"></button>
      <button data-count="restart" aria-label="מֵהַהַתְחָלָה">${uiIcon('again')}</button>
    </div>`);
  const get=selector=>panel.querySelector(selector);
  let state;
  function move(cursor) {
    state=counterState(path,task,cursor);
    const {index,equation,value,done,change}=state;
    panel.classList.toggle('count-done',done);
    get('.count-pictures').innerHTML=counters(path,task,state);
    get('.count-total').innerHTML=`${equation}<b>${value}</b>${done?uiIcon('check'):''}`;
    get('[data-count=step]').setAttribute('aria-label',text(done?`${value} · עוֹד פַּעַם`:`${value} · ${change}`));
    get('[data-count=undo]').disabled=index===0;
    get('[data-count=forward]').innerHTML=text(done?'לַשְּׁאֵלָה':`${path==='left'?'נוֹתְנוֹת':'מוֹסִיפוֹת'} <bdi dir="ltr">${change}</bdi>`);
    stopSpeaking();
    if(audioEnabled())void speak(spokenNumber(value));
  }
  function close() {
    stopSpeaking();panel.close();panel.remove();
    signal.removeEventListener('abort',close);
    if(trigger.isConnected)trigger.focus({preventScroll:true});
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();close();});
  signal.addEventListener('abort',close,{once:true});
  panel.addEventListener('click',e=>{
    const key=e.target.closest('button')?.dataset.count;
    if(!key)return;
    if(key==='exit'||(key==='forward'&&state.done))return close();
    if(key==='restart'||(key==='step'&&state.done))move(0);
    else move(state.index+(key==='undo'?-1:1));
  });
  document.body.append(panel);move(0);panel.showModal();
}
