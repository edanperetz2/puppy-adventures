import { art } from './art.js';
import { wordFormOption } from './word-form-view.js';
import { baskets } from './lesson-readings.js';
import { WORDS } from './content.js';

const wordNames=new Map(WORDS.map(w=>[w.id,w.he]));
function picture(id){
  return `<span role="img" aria-label="${wordNames.get(id)||id}">${art(id)}</span>`;
}
function handwriting(text) {
  return wordFormOption({plain:text},'he');
}
function face(q,v) {
  if (q.type==='collect') return picture(v);
  if (q.type==='match'&&q.language==='he') return handwriting(v);
  return v;
}
function option(index,label,disabled=false) {
  return `<button class="lesson-tile" data-edit="take" data-i="${index}" ${disabled?'disabled':''}>${label}</button>`;
}

function basket(color,content=''){
  return `<div class="read-basket" style="--basket:${baskets[color]?.[1]||'#8582a6'}">${content}<span>${baskets[color]?.[0]||''}</span></div>`;
}
function sceneOptions({q,answer}) {
  return q.options.map((values,row)=>`<div class="read-row">
    <b>${['מָה?','כַּמָּה?','לְאָן?'][row]}</b>
    ${values.map((v,j)=>`<button class="lesson-tile" data-edit="choose" data-i="${row*10+j}" aria-pressed="${answer[row]===v}">${row===0?picture(v):row===1?v:basket(v)}</button>`).join('')}
    </div>`).join('');
}

export function board(turn) {
  const {q,answer}=turn;
  if (q.type==='scene') return sceneOptions(turn);
  const counts=[...answer];
  const tiles=q.choices.map((value,i)=>{
    const used=counts.indexOf(value);
    if (used>=0) counts.splice(used,1);
    return option(i,face(q,value),used>=0);
  }).join('');
  const columns=q.choices.length<=5?q.choices.length:Math.ceil(q.choices.length/2);
  return `<div class="lesson-slots ${q.type}" dir="${q.language==='en'?'ltr':'rtl'}">
    ${q.goal.map((_,i)=>`<div>
      ${q.labels?`<b>${q.labels[i]}</b>`:''}
      <button class="lesson-tile" data-edit="remove" data-i="${i}" title="${answer[i]?'הסרה':'כאן מניחים'}" ${answer[i]?'':'disabled'}>${answer[i]?face(q,answer[i]):''}</button></div>`).join('')}
    </div>
    <div class="lesson-tiles ${q.type}" dir="${q.language==='en'?'ltr':'rtl'}" style="--cols:${columns}">${tiles}</div>`;
}
export function edit(turn,action,i) {
  const {q,answer}=turn;
  if (q.type==='scene') {
    turn.history??=[];
    if (action==='undo') { turn.answer=turn.history.pop()||q.initial.slice();return; }
    turn.history.push(answer.slice());
    if (action==='clear') turn.answer=q.initial.slice();
    if (action==='choose') {
      const row=Math.floor(i/10);
      answer[row]=q.options[row][i%10];
    }
    return;
  }
  if (action==='undo') answer.pop();
  if (action==='clear') turn.answer=[];
  if (action==='remove') answer.splice(i,1);
  if (action==='take' && answer.length<q.goal.length) answer.push(q.choices[i]);
}

export function visual(q,{answer}) {
  if(q.picture) return art(q.picture);
  if(q.script) return handwriting(q.script);
  if(q.type==='scene') {
    const [item,count,color]=answer;
    return basket(color,`<div>${item?art(item).repeat(count||1):'?'}</div>`);
  }
  if(q.type==='match')return q.language==='he'?`<div class="pen-sign">${art('pencil')}</div>`:'Aa';
  return '';
}
