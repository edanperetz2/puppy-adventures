import { art, uiIcon } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { trainScene } from './train-art.js';
import { animals, signs, createTrain, lit, trainCue, trainAction, validTrain } from './train-rules.js';

function boarding(ctx,s) {
  const {solved}=ctx;
  const current=s.targets[s.picked.length];
  const pair=s.targets.length===2;
  const heading=solved?'כֻּלָּם עַל הָרַכֶּבֶת!':pair?'מִי עוֹלֶה עַכְשָׁו? לְפִי הַסֵּדֶר.':'מִי עוֹלֶה לָרַכֶּבֶת?';
  const calls=s.targets.map((t,i)=>`<span class="${t===current?'current':i<s.picked.length?'onboard':''}">${i<s.picked.length?uiIcon('check'):''}${t}</span>`);
  const choices=s.tiles.map((t,i)=>{
    const picked=s.picked.includes(i);
    const help=s.hint && t===current;
    return `<button type="button" data-play="board" data-value="${i}" aria-label="${animals[t]}"
      class="${picked?'chosen':help?'suggested':''}" ${picked||solved?'disabled':''}>
      ${art(t)}${picked?uiIcon('check'):''}</button>`;
  });
  const riders=s.picked.map(i=>art(s.tiles[i]));
  // The ticket reads left to right, like its English words.
  const seats=pair?riders:[riders[0],art('suitcase')];
  return {heading,seats,body:`<div class="rail-calls" lang="en" dir="ltr">${calls.join('<i aria-hidden="true">→</i>')}</div>
    <div class="rail-tiles">${choices.join('')}</div>`};
}

function lamps(count) {
  return `<span class="rail-lamps lamps-${count}">${Array.from({length:count},()=>art('star')).join('')}</span>`;
}

function lightPuzzle(ctx,s) {
  const {data,solved}=ctx;
  const total=lit(s);
  const length=Math.min(5,data.limit-s.fixed);
  const heading=solved?'הָאוֹרוֹת דּוֹלְקִים!':`הַדְלִיקִי ${s.goal} אוֹרוֹת בַּרַכֶּבֶת.`;
  const delta=s.goal-total;
  const help=delta>0?`עוֹד ${delta}`:delta<0?`כַּבִּי ${-delta}`:'נִבְדֹּק!';
  const switches=Array.from({length},(_,i)=>{
    const on=s.picked.includes(i);
    const suggest=s.hint && (delta>0 && !on || delta<0 && on);
    return `<button type="button" data-play="board" data-value="${i}" aria-pressed="${on}" aria-label="אוֹר ${i+1}"
      class="${suggest?'suggested':''}" ${solved?'disabled':''}>${art('star')}</button>`;
  });
  return {heading,seats:[lamps(s.fixed),lamps(s.picked.length)],body:`
    <div class="rail-tally" dir="ltr" role="status"><span>${s.fixed}</span> + <span>${s.picked.length}</span> = <b>${total}</b>
      ${s.hint&&!solved?`<em dir="rtl">${help}</em>`:''}</div>
    <div class="rail-switches" dir="ltr">${switches.join('')}</div>`};
}

function signPuzzle(ctx,s) {
  const {index,solved}=ctx;
  const [plain,pointed]=signs[s.id];
  const model=index<2 || s.hint || solved;
  const heading=solved?'הַשֶּׁלֶט מוּכָן!':'חַבְּרִי אֶת הָאוֹתִיּוֹת לְמִלָּה.';
  const slots=s.targets.map((t,i)=>`<span class="${i<s.picked.length?'onboard':i===s.picked.length?'current':''}">${i<s.picked.length?t:i===s.picked.length?'?':''}</span>`);
  const tiles=s.tiles.map((t,i)=>{
    const used=s.picked.includes(i);
    const help=!used && s.hint && t===s.targets[s.picked.length];
    return `<button type="button" data-play="board" data-value="${i}" class="${used?'chosen':help?'suggested':''}"
      ${used||solved?'disabled':''}>${t}${used?uiIcon('check'):''}</button>`;
  });
  const word=ctx.nikud?pointed:plain;
  return {heading,seats:[model?`<b dir="rtl" class="rail-sign">${word}</b>`:art('pencil'),art(s.id)],
    body:`<div class="rail-spell" dir="rtl" role="status" aria-label="${s.picked.map(i=>s.tiles[i]).join(' ')}">${slots.join('')}</div>
      <div class="rail-tiles letter-tiles" dir="rtl">${tiles.join('')}</div>`};
}

const stations=[
  {key:'animals',icon:'rabbit',domain:'english',title:'תַּחֲנַת הַחַיּוֹת',label:'חַיּוֹת',subject:'אַנְגְּלִית',draw:boarding},
  {key:'lights',icon:'star',domain:'math',title:'קְרוֹנוֹת שֶׁל אוֹר',label:'אוֹרוֹת',subject:'חֶשְׁבּוֹן',draw:lightPuzzle},
  {key:'signs',icon:'train',domain:'hebrew',title:'שִׁלְטֵי הַמִּלִּים',label:'מִלִּים',subject:'עִבְרִית',draw:signPuzzle},
];
const gameId=station=>'train-'+station.key;

function show(station,ctx) {
  const {data,index,solved,buddy,nikud}=ctx;
  const step=data.steps[index];
  const {heading,seats,body}=station.draw(ctx,step);
  const spokenTarget=station.key==='signs'?`<span class="rail-readable"> ${signs[step.id][nikud?1:0]}</span>`:'';
  return hebrewText(`<section class="rail-game rail-game-${station.key} ${solved?'arrived':''}">
    ${trainScene(station.key,buddy,seats,solved)}
    <div class="rail-task">
      <h2 role="status">${heading}${spokenTarget}</h2>
      ${body}
      ${solved?'':`<div class="rail-actions">
        <button type="button" data-play="hint">${art('star')} רֶמֶז</button>
        ${station.key==='lights'?`<button type="button" data-play="check">${uiIcon('check')} נִבְדֹּק</button>`:''}
      </div>`}
    </div>
  </section>`,nikud);
}

function arrival(station,ctx) {
  const next=stations[(stations.indexOf(station)+1)%stations.length];
  const {seats}=station.draw(ctx,ctx.data.steps[5]);
  return hebrewText(`<section class="rail-ticket">
    ${trainScene(station.key,ctx.buddy,seats,true)}
    <div class="rail-ticket-actions">
      <button type="button" data-action="train-ride">${uiIcon('again')} עוֹד נְסִיעָה</button>
      <button type="button" data-action="play-lab" data-kind="${gameId(next)}">${art(next.icon)} ${next.title} ${uiIcon('arrow')}</button>
    </div>
  </section>`,ctx.nikud);
}

// Only the finished ticket can start a sightseeing ride. Its changing sky
// has no connection to the stored round, the learner or the award callback.
export function anotherRide(button,narrator) {
  const scene=button.closest('.rail-ticket')?.querySelector('.rail-scene');
  if(!scene)return;
  const old=stations.findIndex(station=>scene.classList.contains('rail-'+station.key));
  if(old<0)return;
  const next=stations[(old+1)%stations.length];
  scene.classList.replace('rail-'+stations[old].key,'rail-'+next.key);
  scene.classList.remove('rail-moving');
  void scene.offsetWidth;
  scene.classList.add('rail-moving');
  void narrator.say(next.key==='animals'?'en-train':'he-train');
}

// Leave room for touch controls on a short phone while keeping Back in view.
// Wait for the shared round shell to place its heading and the Next button.
function fitTask(ctx,body) {
  const frame=requestAnimationFrame(()=>{
    const page=body.closest('main');
    if(!page || !body.isConnected)return;
    const bottom=(page.querySelector('[data-next-play]')||body).getBoundingClientRect().bottom;
    if(bottom>window.innerHeight-10 && page.getBoundingClientRect().top>0)
      page.scrollIntoView({block:'start',behavior:'instant'});
  });
  return ()=>cancelAnimationFrame(frame);
}

export const trainGames=Object.fromEntries(stations.map(station=>{
  const {key,icon,title,domain}=station;
  const id=gameId(station);
  return [id,{
    id,icon,title,domain,
    create:(random,first,limit)=>createTrain(key,random,limit),
    valid:(data,round)=>validTrain(key,data,round),
    cue:ctx=>trainCue(key,ctx),
    act:(ctx,action,value)=>trainAction(key,ctx,action,value),
    view:ctx=>show(station,ctx),
    mount:fitTask,
    keepsake:ctx=>arrival(station,ctx),
  }];
}));

export function trainEntry(nikud,buddy,getDraft) {
  const entries=stations.map(station=>{
    const id=gameId(station);
    return {station,id,draft:getDraft?.(trainGames[id])};
  });
  const latest=entries.filter(e=>e.draft?.started && !e.draft.done).sort((a,b)=>b.draft.at-a.draft.at)[0];
  const featured=latest||entries.find(e=>!e.draft?.done)||entries[0];
  const stops=entries.map(({station,id,draft})=>{
    const text=draft?.done?'הִשְׁלַמְתְּ!':draft?.started?`צַעַד ${draft.index+1} מִתּוֹךְ 6`:station.subject;
    return `<button type="button" data-action="play-lab" data-kind="${id}">
      ${art(station.icon)}<strong>${station.label}</strong>
      <small>${draft?.done?uiIcon('check'):''}${text}</small>
    </button>`;
  });
  return hebrewText(`<section class="rail-entry" aria-labelledby="rail-title">
    <button type="button" class="rail-depart" data-action="play-lab" data-kind="${featured.id}"
      aria-label="רַכֶּבֶת הַכּוֹכָבִים · ${featured.station.title}">
      ${trainScene('signs',buddy,[art('rabbit'),art('fox')])}
    </button>
    <div class="rail-select"><h2 id="rail-title">רַכֶּבֶת הַכּוֹכָבִים</h2>
      <div class="rail-stops">${stops.join('')}</div>
    </div>
  </section>`,nikud);
}
