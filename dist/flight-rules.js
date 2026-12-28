import { shuffle } from './answer-order.js';

export const recipients={rabbit:'אַרְנָב',cat:'חָתוּל',bear:'דֹּב'};
export const landmarks={mountain:'הַר',cloud:'עָנָן',island:'אִי'};
export const canopies={blue:'כָּחֹל',red:'אָדֹם',green:'יָרֹק',yellow:'צָהֹב'};
export const stamps={star:'כּוֹכָב',heart:'לֵב',flower:'פֶּרַח'};
export const hangarWords={
  airplane:{plain:'מטוס',pointed:'מָטוֹס',clip:'letter-he-tet'},
  helicopter:{plain:'מסוק',pointed:'מַסּוֹק',clip:'letter-he-samekh'},
};
export const flightClips=[
  'listen-pick-animal','picture-en-choose-picture','number-workshop-count-hint','he-gift',
  ...Object.keys(recipients).map(id=>'en-'+id),...Object.keys(landmarks).map(id=>'picture-en-'+id),
  ...[...Object.keys(canopies),'pink'].map(id=>'en-'+id),
  ...Object.keys(stamps).map(id=>'he-'+id),...Object.keys(hangarWords).map(id=>'he-'+id),
  ...Object.values(hangarWords).map(w=>w.clip),...Array.from({length:6},(_,n)=>'number-'+n),
];

// The first trip introduces a fixed story. Even then, shuffle every set of
// choices independently of the answer, including the flight path.
export function createFlight(random=Math.random,first=false) {
  const draw=items=>shuffle(Object.keys(items),random)[0];
  const color=first?'blue':draw(canopies);
  const others=shuffle(Object.keys(canopies).filter(k=>k!==color),random).slice(0,2);
  return {
    recipient:first?'rabbit':draw(recipients), animals:shuffle(Object.keys(recipients),random),
    goal:first?3:2+Math.floor(4*random()), packed:[],
    word:first?'helicopter':draw(hangarWords), letters:shuffle(['ס','ט','ל'],random),
    path:first?['mountain','island']:shuffle(Object.keys(landmarks),random).slice(0,2),
    places:shuffle(Object.keys(landmarks),random), visited:0,
    color, chutes:shuffle([...others,color],random), stamp:null,
  };
}

function subset(list,allowed,size) {
  return Array.isArray(list) && list.length===size && new Set(list).size===size
    && list.every(x=>allowed.includes(x));
}
export function validFlight(d,round) {
  if(!subset(d?.animals,Object.keys(recipients),3)||!d.animals.includes(d.recipient)
    ||![2,3,4,5].includes(d.goal)||!Array.isArray(d.packed)||!subset(d.packed,[0,1,2,3,4],d.packed.length)
    ||!Object.keys(hangarWords).includes(d.word)||!subset(d.letters,['ט','ס','ל'],3)
    ||!subset(d.places,Object.keys(landmarks),3)||!subset(d.path,d.places,2)||![0,1,2].includes(d.visited)
    ||!subset(d.chutes,Object.keys(canopies),3)||!d.chutes.includes(d.color)
    ||!(d.stamp===null||Object.keys(stamps).includes(d.stamp)))return false;
  if(!round)return true;
  const stage=round.index+Number(round.solved);
  return (round.index>=1 || !d.packed.length) && (stage<2 || d.packed.length===d.goal)
    && (round.index>=3 || !d.visited) && (stage>=4)===(d.visited===2)
    && (stage===6)===(d.stamp!==null) && !round.helped.includes(5);
}

export function flightCue({index,data:d}) {
  switch(index) {
    case 0:return ['listen-pick-animal','en-'+d.recipient];
    case 1:return ['number-workshop-count-hint','number-'+d.goal];
    case 2:return ['he-'+d.word];
    case 3:return ['picture-en-choose-picture',...d.path.slice(d.visited===1?1:0).map(id=>'picture-en-'+id)];
    case 4:return ['picture-en-choose-picture','en-'+d.color];
    case 5:return ['he-'+(d.stamp||'gift')];
  }
}

export function flightTask({data:d,index}) {
  switch(index) {
    case 0:return {choices:d.animals,target:d.recipient};
    case 2:return {choices:d.letters,target:hangarWords[d.word].plain[1]};
    case 3:return {choices:d.places,target:d.path[d.visited]};
    case 4:return {choices:d.chutes,target:d.color};
    case 5:return {choices:Object.keys(stamps)};
  }
}

export function actFlight(ctx,action,value) {
  if(ctx.solved)return;
  const {data:d,index}=ctx;
  const update=()=>{ctx.save();ctx.render();};
  function hint() {
    ctx.help();
    ctx.render();
    ctx.say(index===2?[hangarWords[d.word].clip,'he-'+d.word]:flightCue(ctx));
  }
  if(action==='hint' && index!==5)return hint();
  if(index===1) {
    if(action==='pack' && ['0','1','2','3','4'].includes(value)) {
      const slot=Number(value);
      if(d.packed.includes(slot))d.packed=d.packed.filter(n=>n!==slot);
      else d.packed.push(slot);
      update();
      ctx.say('number-'+d.packed.length);
    } else if(action==='check') {
      if(d.packed.length!==d.goal)return hint();
      ctx.solve();
      ctx.say('correct-1');
    }
    return;
  }
  const {choices,target}=flightTask(ctx);
  if(action!=='pick'||!choices.includes(value))return;
  if(index===3 && d.path.slice(0,d.visited).includes(value))return;
  if(index!==5 && target!==value)return hint();
  if(index===3 && ++d.visited===1) {
    update();
    ctx.say('picture-en-'+d.path[1]);
    return;
  }
  if(index===5)d.stamp=value;
  ctx.solve();
  ctx.say(index===5?'he-'+value:index===2?'he-'+d.word:'correct-2');
}
