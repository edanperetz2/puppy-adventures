import { art } from './art.js';

const total=values=>values.reduce((a,b)=>a+b,0);
const symbols=['מֵאוֹת','עֲשָׂרוֹת','יְחִידוֹת'];
const block=(n,type)=>`<span class="block-row unit-${type}">${'<i></i>'.repeat(n)}</span>`;

export function mathScene({q,answer,crossed=[],hint}) {
  if(q.op) {
    const a=q.a, delta=q.op==='+'?10-a%10:a%10;
    const split=hint && delta>0 && q.b>delta;
    return `<div class="lesson-sum" dir="ltr">${a} ${q.op} ${q.b}
      ${split?`<small>${a} ${q.op} ${delta} ${q.op} ${q.b-delta}</small>
      <span class="ten-frame">${Array.from({length:10},(_,i)=>`<i class="${i<a%10?'':'new'}"></i>`).join('')}</span>`:''}</div>`;
  }
  if(q.type==='blocks')return `<bdi class="lesson-sum">${q.target}</bdi>`;
  const sharing=q.type==='plates';
  const first=sharing?q.a-total(answer):q.kind==='missing'?q.b:q.a;
  const second=['compare','add'].includes(q.kind)?q.b:0;
  const group=(n,offset)=>`<div>${Array.from({length:n},(_,i)=>`<button data-edit="count" data-i="${i+offset}" aria-label="פריט ${i+offset+1}" aria-pressed="${crossed.includes(i+offset)}" ${sharing?'disabled':''}>${art(q.item)}</button>`).join('')}</div>`;
  return `<div class="lesson-counters">${group(first,0)}${second?group(second,first):''}
    ${sharing?`<small>נִשְׁאֲרוּ ${first}</small>`:''}</div>`;
}

export function mathBoard({q,answer}) {
  if(q.type==='plates')return `<p class="plate-help">גְּעִי בְּצַלַּחַת כְּדֵי לְהוֹסִיף</p>
    <div class="lesson-plates">${answer.map((n,i)=>`<button data-edit="add" data-i="${i}" aria-label="צלחת ${i+1}, כמות ${n}">
      <span>${art(q.item).repeat(n)}</span><b>${n}</b></button>`).join('')}</div>`;
  return `<div class="lesson-blocks" dir="ltr">
    ${answer.map((n,i)=>i||q.hundreds?`<div>
      <b>${symbols[i]}</b>${block(n,i)}
      <div><button data-edit="minus" data-i="${i}" aria-label="פחות ${symbols[i]}" ${n===0?'disabled':''}>−</button>
      <strong>${n}</strong><button data-edit="add" data-i="${i}" aria-label="עוד ${symbols[i]}">+</button></div>
    </div>`:'').join('')}
  </div>
  <div class="lesson-trade">${[2,1].map(i=>i===1&&!q.hundreds?'':`<button data-edit="trade" data-i="${i}" ${answer[i]<10?'disabled':''}>הַחְלָפָה · 10 ${symbols[i]}</button>`).join('')}</div>`;
}

export function mathEdit(turn,action,i) {
  const {q,answer}=turn;
  turn.history??=[];
  if (action==='undo') {turn.answer=turn.history.pop()||q.initial.slice();return;}
  if (action==='clear') {turn.history=[];turn.answer=q.initial.slice();return;}
  const next=answer.slice();
  if (action==='add' && q.type==='plates' && total(answer)<q.a) next[i]++;
  if (action==='add' && q.type==='blocks' && answer[i]<(i===0?1:i===1?10:19)) next[i]++;
  if (action==='minus' && next[i]>0) next[i]--;
  if (action==='trade' && i>0 && next[i]>=10) {next[i]-=10;next[i-1]++;}
  if (q.type==='blocks' && next[0]*100+next[1]*10+next[2]>100) return;
  if (next.some((v,j)=>v!==answer[j])) {
    turn.history.push(answer.slice());
    turn.answer=next;
  }
}
