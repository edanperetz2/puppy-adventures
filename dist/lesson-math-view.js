import { art } from './art.js';

const total=values=>values.reduce((a,b)=>a+b,0);
const rod='<span class="place-rod">'+ '<i></i>'.repeat(10)+'</span>';

function placeKey() {
  return `<div class="place-key" dir="ltr">
    <span>${rod} = 10</span>
    <span>${art('star')} = 1</span>
  </div>`;
}

export function placePicture({rods,stars}) {
  return `<div class="place-picture" dir="ltr">
    <div class="place-tens">
      <b dir="rtl">עֲשָׂרוֹת</b>
      <div role="img" aria-label="${rods} מוטות של עשר">${rod.repeat(rods)||'<i>0</i>'}</div>
    </div>
    <span>+</span>
    <div class="place-ones">
      <b dir="rtl">יְחִידוֹת</b>
      <div role="img" aria-label="${stars} כוכבים" style="--across:${Math.min(3,stars||1)}">${art('star').repeat(stars)||'<i>0</i>'}</div>
    </div>
  </div>`;
}

export function mathScene({q,answer,crossed=[],hint}) {
  if(q.op) {
    const a=q.a, delta=q.op==='+'?10-a%10:a%10;
    const split=hint && delta>0 && q.b>delta;
    return `<div class="lesson-sum" dir="ltr">${a} ${q.op} ${q.b}
      ${split?`<small>${a} ${q.op} ${delta} ${q.op} ${q.b-delta}</small>
      <span class="ten-frame">${Array.from({length:10},(_,i)=>`<i class="${i<a%10?'':'new'}"></i>`).join('')}</span>`:''}</div>`;
  }
  if(q.rods!==undefined) return placeKey();
  const sharing=q.type==='plates';
  const first=sharing?q.a-total(answer):q.kind==='missing'?q.b:q.a;
  const second=['compare','add'].includes(q.kind)?q.b:0;
  const group=(n,offset)=>`<div>${Array.from({length:n},(_,i)=>`<button data-edit="count" data-i="${i+offset}" aria-label="פריט ${i+offset+1}" aria-pressed="${crossed.includes(i+offset)}" ${sharing?'disabled':''}>${art(q.item)}</button>`).join('')}</div>`;
  return `<div class="lesson-counters">${group(first,0)}${second?group(second,first):''}
    ${sharing?`<small>נִשְׁאֲרוּ ${first}</small>`:''}</div>`;
}

export function mathBoard({q,answer}) {
  return `<p class="plate-help">גְּעִי בְּצַלַּחַת כְּדֵי לְהוֹסִיף</p>
    <div class="lesson-plates">${answer.map((n,i)=>`<button data-edit="add" data-i="${i}" aria-label="צלחת ${i+1}, כמות ${n}">
      <span>${art(q.item).repeat(n)}</span><b>${n}</b></button>`).join('')}</div>`;
}

export function mathEdit(turn,action,i) {
  const {q,answer}=turn;
  turn.history??=[];
  if (action==='undo') {turn.answer=turn.history.pop()||q.initial.slice();return;}
  if (action==='clear') {turn.history=[];turn.answer=q.initial.slice();return;}
  const next=answer.slice();
  if (action==='add' && total(answer)<q.a) next[i]++;
  if (next.some((v,j)=>v!==answer[j])) {
    turn.history.push(answer.slice());
    turn.answer=next;
  }
}
