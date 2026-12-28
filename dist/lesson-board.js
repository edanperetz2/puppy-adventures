import { art } from './art.js';

export function option(index,label,disabled=false) {
  return `<button class="lesson-tile" data-edit="take" data-i="${index}" ${disabled?'disabled':''}>${label}</button>`;
}

export function board(turn) {
  const {q,answer}=turn;
  const counts=[...answer];
  const tiles=q.choices.map((letter,i)=>{
    const used=counts.indexOf(letter);
    if (used>=0) counts.splice(used,1);
    return option(i,letter,used>=0);
  }).join('');
  return `<div class="lesson-slots" dir="rtl">${q.goal.map((_,i)=>`<button class="lesson-tile" data-edit="remove" data-i="${i}" aria-label="${answer[i]?'הסרת '+answer[i]:'מקום לאות'}" ${answer[i]?'':'disabled'}>${answer[i]||''}</button>`).join('')}</div>
    <div class="lesson-tiles" style="--cols:${Math.ceil(q.choices.length/2)}">${tiles}</div>`;
}
export function edit(turn,action,i) {
  const {q,answer}=turn;
  if (action==='undo') answer.pop();
  if (action==='clear') turn.answer=[];
  if (action==='remove') answer.splice(i,1);
  if (action==='take' && answer.length<q.goal.length) answer.push(q.choices[i]);
}

export function visual(q) {
  return q.picture?art(q.picture):'';
}
