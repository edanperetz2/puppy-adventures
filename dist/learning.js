import { COLORS } from './english-expansion.js';
// Practice history is evidence of an activity, never a diagnosis or a score.
export const LEARNING_KEY = 'learning-state';
export const MAX_LEARNING_ITEMS = 8192;
export const DAY = 86400000;
export const PARK_TYPES = ['tree','flower','bench','ball','pond','house','flag','slide','picnic','rainbow','rocket','sign'];
export const itemId = value => typeof value === 'string' && /^[a-z0-9:._-]{1,96}$/.test(value);
const domains = ['hebrew','english','letters','math','clock'];
export function cleanItem(value) {
  const n = key => Math.min(1000000, Math.max(0, Math.floor(Number(value?.[key]) || 0)));
  return { domain: domains.includes(value?.domain) ? value.domain : 'hebrew', seen:n('seen'), helped:n('helped'), independent:n('independent'), practice:n('practice'), first:nTime(value?.first), last:nTime(value?.last), success:nTime(value?.success), firstSuccess:nTime(value?.firstSuccess), days:[...new Set((Array.isArray(value?.days) ? value.days : []).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-8), mode: /^[a-z-]{1,20}$/.test(value?.mode || '') ? value.mode : '' };
}
const nTime = n => Number.isSafeInteger(n) && n > 0 && n < 9999999999999 ? n : 0;
export function cleanItems(input) {
  return Object.fromEntries(Object.entries(input && typeof input === 'object' ? input : {}).filter(([id])=>itemId(id)).slice(0,MAX_LEARNING_ITEMS).map(([id,value])=>[id,cleanItem(value)]));
}
function validObservation(event) {
  return itemId(event?.item) && domains.includes(event.domain)
    && ['seen','helped','independent','practice'].includes(event.kind) && nTime(event.at);
}

function observedItem(previous, event) {
  const old = cleanItem(previous), at = event.at;
  const next = { ...old, domain:event.domain, ...(event.kind==='seen'?{}:{[event.kind]:Math.min(1000000,old[event.kind]+1)}), seen:Math.min(1000000,old.seen+(event.kind==='seen'||event.kind==='practice'||!old.seen?1:0)), first:old.first ? Math.min(old.first,at) : at, last:Math.max(old.last,at), mode:event.mode || old.mode };
  if (event.kind === 'independent') {
    next.firstSuccess = old.firstSuccess ? Math.min(old.firstSuccess,at) : at;
    next.success = Math.max(old.success,at);
    next.days = [...new Set([...old.days,new Date(at).toISOString().slice(0,10)])].sort().slice(-8);
  }
  return next;
}

export function applyObservation(items, event) {
  if (!validObservation(event) || (!Object.hasOwn(items, event.item) && Object.keys(items).length >= MAX_LEARNING_ITEMS)) return items;
  return { ...items, [event.item]: observedItem(items[event.item], event) };
}

export function applyObservations(items, events) {
  if (!events.length) return items;
  // Reopen a device with a long offline history without cloning the whole
  // catalogue for every observation. The application order stays the same.
  const updated = new Map(Object.entries(items));
  for (const event of events) {
    if (validObservation(event) && (updated.has(event.item) || updated.size < MAX_LEARNING_ITEMS)) {
      updated.set(event.item, observedItem(updated.get(event.item), event));
    }
  }
  return Object.fromEntries(updated);
}
export function learningStage(item) {
  if (!item?.seen) return 'new';
  if (!item.practice && !item.independent && !item.helped) return 'seen';
  if (item.practice && !item.independent && !item.helped) return item.mode === 'example' ? 'modeled' : 'practice';
  if (!item.independent) return 'supported';
  return item.days.length >= 2 && item.success-item.firstSuccess >= 20*3600000 ? 'remembered' : 'independent';
}
export function reviewInterval(item) {
  return [1,2,4,7,14][Math.min(4, Math.max(0, (item.days?.length || 1) - 1))] * DAY;
}
export function reviewPriority(item, now=Date.now()) {
  if (!item?.seen) return 3;
  if (!item.independent && !item.helped) return 2;
  return (now-item.last)/reviewInterval(item) + (item.helped >= item.independent ? 2 : 0);
}
export function choosePractice(pool, items, key, count=10, now=Date.now(), rng=Math.random) {
  // Responses from the same practice session are comparably due. Keep review
  // priorities, but don't let seconds between answers reconstruct that lesson.
  const ranked = pool.map(value => ({
    value, priority: Math.floor(reviewPriority(items[key(value)], now) * 2), tie: rng(),
  })).sort((a, b) => b.priority - a.priority || a.tie - b.tie);
  return ranked.slice(0, count).map(entry => entry.value);
}
export function learningSummary(items, domain=null, now=Date.now()) {
  const entries=Object.entries(items).filter(([,v])=>!domain || v.domain===domain);
  const counts = { first:0, modeled:0, practice:0, supported:0, independent:0, remembered:0 };
  for (const [,item] of entries) {
    const stage = learningStage(item);
    counts[stage === 'seen' || stage === 'new' ? 'first' : stage]++;
  }
  const review = entries.filter(([,v]) => (v.independent || v.helped) && now-v.last >= DAY && reviewPriority(v,now) >= 1)
    .sort((a,b) => reviewPriority(b[1],now)-reviewPriority(a[1],now)).slice(0,4).map(([id])=>id);
  return { seen:entries.length, ...counts, review };
}
export function englishPairsReady(items, object='ball') {
  const remembered = id => learningStage(items['english:single:'+id]) === 'remembered';
  return remembered(object) && COLORS.some(color => remembered(color.id));
}
export function questionLearning(q) {
  if(q.type==='word-form')return {item:`word-form:${q.word.language}:${q.word.id}`,domain:'letters'};
  if(q.director)return {item:'story:direct:position',domain:'hebrew'};
  if(q.direction==='picture-sentence')return {item:`caption:${q.word.id}`,domain:'hebrew'};
  if(q.type==='read')return {item:`read:${q.word.id}`,domain:'hebrew'};
  if(q.type==='listen')return {item:`english:single:${q.target.id}`,domain:'english'};
  if(q.type==='letter')return {item:`letter:${q.letter.language}:${q.letter.id}:recognition`,domain:'letters'};
  if(q.type==='clock')return {item:`clock:${q.time.hour}:${q.time.minute}`,domain:'clock'};
  if(q.type==='character')return {item:`character:${q.character.id}:${q.direction}`,domain:'hebrew'};
  return {item:`math:${q.type}:${q.a}:${q.b}`,domain:'math'};
}
export function cleanPark(input) {
  return Object.fromEntries(Object.entries(input || {}).filter(([cell,v])=>/^([0-9]|[12][0-9]|3[0-9])$/.test(cell) && (PARK_TYPES.includes(v?.type)||v?.type==='') && nTime(v.at) && /^[a-z0-9-]{1,64}$/.test(v.nonce||'')).map(([cell,v])=>[cell,{type:v.type,at:v.at,nonce:v.nonce}]));
}
export function mergePark(base, changes) {
  const next={...cleanPark(base)};
  for(const [cell,v] of Object.entries(cleanPark(changes))) {
    const old=next[cell]; if(!old || v.at>old.at || v.at===old.at && v.nonce>old.nonce)next[cell]=v;
  }
  return next;
}
export function unlockedPark(stickers) { return PARK_TYPES.slice(0,Math.min(PARK_TYPES.length,3+Math.floor(stickers/3))); }
