import { shuffle } from './answer-order.js';
import { LETTERS } from './letters.js';

export const animals={
  rabbit:'אַרְנָב', duck:'בַּרְוָז', horse:'סוּס', bear:'דֹּב', cat:'חָתוּל', dog:'כֶּלֶב',
  frog:'צְפַרְדֵּעַ', fox:'שׁוּעָל', turtle:'צָב', sheep:'כִּבְשָׂה', elephant:'פִּיל', lion:'אַרְיֵה',
};

// Keep the spelling on the movable tiles separate from the pointed reading.
export const signs={
  fish:['דג','דָּג'], heart:['לב','לֵב'], sea:['ים','יָם'], tree:['עץ','עֵץ'],
  moon:['ירח','יָרֵחַ'], house:['בית','בַּיִת'], flower:['פרח','פֶּרַח'], dog:['כלב','כֶּלֶב'],
  sun:['שמש','שֶׁמֶשׁ'], horse:['סוס','סוּס'], train:['רכבת','רַכֶּבֶת'], cat:['חתול','חָתוּל'],
};

export const letterClips=Object.fromEntries(LETTERS.hebrew.map(l=>[l.familiar,l.clip]));
export const trainClips=[
  'listen-pick-animal','journey-workshop-build','number-workshop-count-hint','number-10','en-train',
  ...Object.keys(animals).map(id=>'en-'+id),...Object.keys(signs).map(id=>'he-'+id),
  ...new Set(Object.values(signs).flatMap(([plain])=>[...plain].map(c=>letterClips[c]))),
];

const unique=a=>new Set(a).size===a.length;
const same=(a,b)=>a.length===b.length && a.every((v,i)=>b[i]===v);
const slot=(s,n)=>Number.isInteger(s)&&s>=0&&s<n;
const six=(list)=>Array.isArray(list) && list.length===6;

function passengers(random) {
  const line=shuffle(Object.keys(animals),random);
  return Array.from({length:6},(_,i)=>{
    const targets=i<3?[line[i]]:line.slice(2*i-3,2*i-1);
    const decoys=shuffle(line.filter(a=>!targets.includes(a)),random).slice(0,3-targets.length);
    return {targets,tiles:shuffle([...targets,...decoys],random)};
  });
}

function validPassengers(steps) {
  return steps.every((s,i)=>Array.isArray(s?.tiles) && s.tiles.length===3 && unique(s.tiles)
    && s.tiles.every(t=>typeof t==='string' && Object.hasOwn(animals,t))
    && Array.isArray(s.targets) && s.targets.length===(i<3?1:2) && s.targets.every(t=>s.tiles.includes(t)))
    && unique(steps.flatMap(s=>s.targets));
}

function wordSteps(random) {
  const words=Object.keys(signs);
  return [0,4,8].flatMap(start=>shuffle(words.slice(start,start+4),random).slice(0,2)).map(id=>{
    const targets=[...signs[id][0]];
    const tiles=shuffle(targets,random);
    // The letters are physical tiles. Even two instances of ס have distinct positions.
    if(same(tiles,targets))tiles.push(tiles.shift());
    return {id,tiles,targets};
  });
}

function validWords(steps) {
  return steps.every((s,i)=>typeof s?.id==='string' && Object.keys(signs).slice(4*(i>>1),4*(i>>1)+4).includes(s.id)
    && Array.isArray(s.targets) && same(s.targets,[...signs[s.id][0]])
    && Array.isArray(s.tiles) && s.tiles.every(c=>typeof c==='string')
    && same([...s.tiles].sort(),[...s.targets].sort())) && unique(steps.map(s=>s.id));
}

function lights(random,limit) {
  const pairs=limit===5 ? [[0,2],[0,4],[1,3],[2,4],[1,5],[3,5]]
    :[[0,3],[0,5],[2,6],[4,7],[5,9],[5,10]];
  return [0,2,4].flatMap(i=>shuffle(pairs.slice(i,i+2),random)).map(([fixed,goal])=>({fixed,goal}));
}

export function createTrain(kind,random=Math.random,limit=10) {
  const steps=kind==='animals'?passengers(random):kind==='signs'?wordSteps(random):lights(random,limit);
  return {steps:steps.map(step=>({...step,picked:[],hint:false})),limit:limit===5?5:10};
}

export function lit(step) { return step.fixed+step.picked.length; }

export function validTrain(kind,d,round) {
  if(round && (!slot(round.index,6) || typeof round.solved!=='boolean' || !Array.isArray(round.helped)))return false;
  if(!six(d?.steps)||![5,10].includes(d.limit))return false;
  if(kind==='animals' && !validPassengers(d.steps))return false;
  if(kind==='signs' && !validWords(d.steps))return false;
  return d.steps.every((s,index)=>{
    if(!Array.isArray(s?.picked)||!unique(s.picked)||typeof s.hint!=='boolean')return false;
    const completed=round && (index<round.index || (index===round.index && round.solved));
    if(round && index>round.index && (s.hint||s.picked.length))return false;
    if(round && s.hint!==round.helped.includes(index))return false;
    if(kind==='lights'){
      return slot(s.fixed,6) && slot(s.goal,d.limit+1) && s.goal>s.fixed && s.goal-s.fixed<=5
        && s.picked.every(i=>slot(i,Math.min(5,d.limit-s.fixed))) && (!completed || lit(s)===s.goal);
    }
    return s.picked.every((p,i)=>slot(p,s.tiles.length) && s.tiles[p]===s.targets[i])
      && s.picked.length<=s.targets.length && (!round || completed===(s.picked.length===s.targets.length));
  });
}

export function trainCue(kind,{data,index}) {
  const s=data.steps[index];
  if(kind==='lights')return ['number-workshop-count-hint','number-'+s.goal];
  if(kind==='signs')return ['journey-workshop-build','he-'+s.id];
  return ['listen-pick-animal',...s.targets.map(t=>'en-'+t)];
}

// A seat or letter is committed only when it matches the next position.
// Lights may be switched on and off freely before the child checks the total.
export function trainAction(kind,ctx,action,value) {
  if(ctx.solved)return;
  const {data,index}=ctx;
  const s=data.steps[index];
  const update=()=>{ctx.save();ctx.render();};
  const hint=retry=>{
    s.hint=true;
    ctx.help();
    update();
    const next=s.targets?.[s.picked.length];
    const sound=kind==='lights'?'number-'+s.goal:kind==='animals'?'en-'+next:letterClips[next];
    ctx.say(retry?['try-again',sound]:sound);
  };
  const finish=clip=>{ctx.solve();ctx.say([clip,'correct-'+(index%3+1)]);};
  if(action==='hint')return hint(false);
  if(action==='check' && kind==='lights')return lit(s)===s.goal?finish('number-'+s.goal):hint(true);
  if(action!=='board'||typeof value!=='string'||!/^[0-4]$/.test(value))return;
  const p=Number(value);
  if(kind==='lights'){
    if(p>=Math.min(5,data.limit-s.fixed))return;
    if(s.picked.includes(p))s.picked=s.picked.filter(n=>n!==p);
    else s.picked.push(p);
    update();
    ctx.say('number-'+lit(s));
    return;
  }
  if(p>=s.tiles.length||s.picked.includes(p))return;
  const tile=s.tiles[p];
  if(tile!==s.targets[s.picked.length])return hint(true);
  s.picked.push(p);
  if(s.picked.length===s.targets.length)return finish(kind==='signs'?'he-'+s.id:'en-'+tile);
  update();
  ctx.say(kind==='signs'?letterClips[tile]:'en-'+s.targets[s.picked.length]);
}

export function trainObservation(kind,round) {
  const {data,index}=round,s=data.steps[index];
  const domain={animals:'english',lights:'math',signs:'hebrew'}[kind];
  const target=kind==='animals'?s.targets.join('-'):kind==='lights'?s.fixed+'-'+s.goal:s.id;
  const info={domain,item:'train:'+kind+':'+target,eventId:round.id+':play:'+index};
  // Two modelled signs are copy practice even if no hint was requested.
  const evidence=round.helped.includes(index)?'helped':kind==='signs' && index<2?'practice':'independent';
  return {info,kind:evidence,mode:''};
}
