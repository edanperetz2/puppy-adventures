import { shuffle } from './answer-order.js';
import { SESSION_LENGTH } from './adventure.js';

const PACE='puppy-pace-v3';
export function pacing(store,skill) {
  try {
    const p=JSON.parse(store.getItem(PACE))?.[skill];
    if (Number.isInteger(p?.level) && p.level>=0 && p.level<=15 && /^[01]{0,11}$/.test(p.series)) return p;
  } catch { /* New or offline profile. */ }
  return {level:0,series:''};
}

// One observation for each solved position. Review questions from an earlier
// step still count for a sticker, but can't promote a harder step.
export function advance(previous,results,max) {
  let {level,series}=previous;
  for (const result of results) {
    if (result.level!==level) continue;
    series+=result.independent?'1':'0';
    if (series.length<12) continue;
    const strong=part=>part.split('0').length<=2;
    if (level<max && series.endsWith('1') && strong(series.slice(0,6)) && strong(series.slice(6))) {
      return {level:level+1,series:''};
    }
    series=series.slice(6);
  }
  return {level,series};
}

export function savePacing(storage,skill,results,max) {
  const value=advance(pacing(storage,skill),results,max);
  try {
    const all=JSON.parse(storage.getItem(PACE))||{};
    storage.setItem(PACE,JSON.stringify({...all,[skill]:value}));
  } catch { /* Album writes take priority over optional local pacing. */ }
}

export function newTurn(q,guided=false) {
  return {q,answer:q.initial?.slice()||[], attempts:new Set(), hint:guided, guided, phase:'build', selected:0};
}

export function canCheck(turn) {
  if(turn.q.type==='plates' && turn.answer.reduce((a,b)=>a+b,0)!==turn.q.a) return false;
  if(turn.q.type==='blocks' && !turn.history?.length) return false;
  return turn.phase==='build' && (turn.q.type==='number'?turn.answer.length>0:turn.answer.length===turn.q.goal.length) &&
    turn.answer.every(x=>x!==null) && !turn.attempts.has(JSON.stringify(turn.answer));
}

export function check(turn) {
  if (!canCheck(turn)) return;
  const value=JSON.stringify(turn.answer);
  if (value===JSON.stringify(turn.q.goal)) {
    turn.phase='solved';
    const mode=turn.guided?'example':turn.hint?'hint':turn.attempts.size?'retry':'independent';
    return {mode,independent:mode==='independent',item:turn.q.id,level:turn.q.level};
  }
  turn.attempts.add(value);
  if (turn.attempts.size>=2) turn.hint=true;
  if (turn.attempts.size>=3 && !turn.guided) turn.phase='model';
  else turn.phase='retry';
}

// The live round is intentionally never serialized. Closing it drops its
// answer state. Completion goes through the existing idempotent award ledger.
export function planRound(bank,step,settings) {
  const level=Math.min(step,bank.limit?.(settings)??bank.max);
  const used=new Set();
  const make=(tier,position,previous)=>{
    let q,other;
    for(let i=0;i<40;i++){
      q=bank.make(tier,settings,position);
      if (q.id!==previous) other=q;
      if (!used.has(q.id)) break;
    }
    // A small level may already have supplied its entire question pool.
    // Prefer an earlier item over repeating the demonstration itself.
    if (q.id===previous && other) q=other;
    used.add(q.id);
    return {...q,level:tier};
  };
  const review=level>0 ? 1+Math.floor(Math.random()*(SESSION_LENGTH-1)) : -1;
  const questions=Array.from({length:SESSION_LENGTH},(_,i)=>make(i===review?level-1:level,i));
  return {questions,alternate:(q,i)=>make(q.level,i,q.id)};
}

export function distractors(list,right,amount) {
  const pool=shuffle([...new Set(list)].filter(x=>!right.includes(x)));
  return shuffle([...right,...pool.slice(0,amount)]);
}
export const pick=list=>list[Math.floor(Math.random()*list.length)];
export const randomInt=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));

export function matching(goal,language,labels=goal) {
  const choices=shuffle(goal);
  if(choices.every((x,i)=>x===goal[i])) choices.push(choices.shift());
  return {type:'match',goal,choices,language,labels,
    solution:goal.join(' · '),hint:'הִסְתַּכְּלִי עַל הַצּוּרָה שֶׁל הָאוֹת הָרִאשׁוֹנָה.'};
}

