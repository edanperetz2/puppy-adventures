import { mathBoard, mathEdit, mathScene, placePicture } from './lesson-math-view.js';
import { art } from './art.js';
import { handwrittenWord } from './word-form-view.js';
import { editPair, pairBoard, pairExample } from './lesson-pairs.js';
import { baskets } from './lesson-readings.js';
import { WORDS, COLORS } from './content.js';

const wordNames=new Map(WORDS.map(w=>[w.id,w.he]));
function picture(id){
  return `<span role="img" aria-label="${wordNames.get(id)||id}">${art(id)}</span>`;
}
function face(q,v) {
  if (q.category==='color') {
    const color=COLORS.find(c=>c.id===v);
    return `<i class="lesson-color" role="img" aria-label="${color.he}" style="background:${color.hex}"></i>`;
  }
  if(q.category==='action') return picture(v==='swim'?'story-animal-dog-swim':'action-dog-'+v);
  if (q.type==='collect') return picture(v);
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

function keypad({q,answer,hint,phase}){
  const value=answer.join('')||'?';
  const split=q.rods!==undefined && (hint||phase==='solved'||phase==='model');
  const display=split?`<strong>${q.rods*10} + ${q.stars} = ${phase==='model'?q.solution:value}</strong>`:value;
  return `<div class="lesson-pad" dir="ltr"><output aria-live="polite">${display}</output>
    ${[1,2,3,4,5,6,7,8,9,0].map(n=>option(n,n)).join('')}</div>`;
}

export function board(turn) {
  const {q,answer}=turn;
  if (q.type==='match') return pairBoard(turn);
  if (q.type==='plates') return mathBoard(turn);
  if (q.type==='number') return (q.rods!==undefined?placePicture(q):'')+keypad(turn);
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
      <button class="lesson-tile" data-edit="remove" data-i="${i}" title="${answer[i]?'הסרה':'כאן מניחים'}" ${answer[i]?'':'disabled'}>${answer[i]?face(q,answer[i]):''}</button></div>`).join('')}
    </div>
    <div class="lesson-tiles ${q.type}${q.language==='en'&&q.choices.length===3?' starter':''}" dir="${q.language==='en'?'ltr':'rtl'}" style="--cols:${columns}">${tiles}</div>`;
}
export function edit(turn,action,i,source) {
  const {q,answer}=turn;
  if (q.type==='plates') return mathEdit(turn,action,i);
  turn.history??=[];
  if (action==='undo'||action==='clear') turn.picked=null;
  if (action==='undo') {
    turn.answer=turn.history.pop()||q.initial?.slice()||[];
    return;
  }
  if (action==='clear') {
    turn.answer=q.initial?.slice()||[];
    turn.history=[];
    return;
  }
  if (q.type==='match') return editPair(turn,action,i,source);
  const next=answer.slice();
  if (action==='choose') {
    const row=Math.floor(i/10);
    next[row]=q.options[row][i%10];
  }
  if (action==='remove') next[i]=null;
  if (action==='take' && q.type==='number') {
    if (next[0]==='0') next.pop();
    if (next.length<3) next.push(String(i));
  } else if (action==='take') {
    // Replacing a letter must not shift the other spelling slots.
    const hole=next.indexOf(null);
    if (hole>=0) next[hole]=q.choices[i];
    else if (next.length<q.goal.length) next.push(q.choices[i]);
  }
  if (next.some((value,j)=>value!==answer[j])) {
    turn.history.push(answer.slice());
    turn.answer=next;
  }
}

export function visual(q,turn) {
  const {answer}=turn;
  if (q.kind || q.op || q.rods!==undefined) return mathScene(turn);
  if (q.word) return `<bdi class="lesson-english${q.goal.length>1?' long':''}" lang="en" dir="ltr">${q.word}</bdi>`;
  if (q.required && !q.picture) return '<span class="sound-waves" aria-hidden="true">'+[1,2,4,3,5,2,3,1].map((h,i)=>`<i style="--h:${h};--i:${i}"></i>`).join('')+'</span>';
  if(q.picture) return art(q.picture);
  if(q.script) return handwrittenWord(q.script);
  if(q.type==='scene') {
    const [item,count,color]=answer;
    return basket(color,`<div>${item?art(item).repeat(count||1):'?'}</div>`);
  }
  if(q.type==='match') return pairExample(turn);
  return '';
}
