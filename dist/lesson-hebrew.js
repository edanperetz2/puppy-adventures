import { shuffle } from './answer-order.js';
import { readingScenes, baskets } from './lesson-readings.js';
import { WORDS, CLIPS } from './content.js';
import { hasArt } from './art.js';
import { pick, distractors, matching } from './lesson-engine.js';

const letters=[...'אבגדהוזחטיכלמנסעפצקרשת'];
const nouns=WORDS.filter(w=>hasArt(w.id) && CLIPS['he-'+w.id] && /^[א-ת]{3,7}$/.test(w.he));

const familiar='dog cat sun house horse ball tree bird duck star cow frog goat lion sheep fish apple banana book hat bed door chair heart moon flower bear rabbit mouse snail key carrot clock train'.split(' ');
const first=nouns.filter(w=>familiar.includes(w.id));
const elementary=first.filter(w=>w.he.length<=4);
// Keep the same consonants on both cards even when pointed spelling drops a letter.
const pairWords=elementary.filter(w=>w.pointed.replace(/\p{M}/gu,'')===w.he);
const repetition=w=>new Set(w.he).size<w.he.length;

function spelling(level,settings,index) {
  const pool=level===0?elementary:level===1?first:nouns.filter(w=>w.he.length<=level+3);
  const focus=index===1?pool.filter(repetition):index===3?pool.filter(w=>/[םןףךץ]$/.test(w.he)):[];
  const word=pick(focus.length?focus:pool);
  const goal=Array.from(word.he);
  const variations={'כ':'ק','ק':'כ','ו':'ב','א':'ע','ע':'א','ט':'ת','ת':'ט','ש':'ס','ס':'ש'};
  const similar=level>=2&&goal.map(x=>variations[x]).find(x=>x&&!goal.includes(x));
  const extra=letters.filter(x=>!goal.includes(x)&&x!==similar);
  const tiles=shuffle([...goal,...(similar?[similar]:[]),...shuffle(extra).slice(0,Math.min(5+level,12-goal.length)-(similar?1:0))]);
  return {type:'spell',id:word.id, picture:word.id, voice:['he-'+word.id], required:true,
    prompt:'אֵיךְ כּוֹתְבוֹת אֶת הַמִּלָּה?', goal, solution:settings.nikud?word.pointed:word.he,
    choices:tiles,hint:`הַמִּלָּה מַתְחִילָה בָּאוֹת ${goal[0]}. מָה הַצְּלִיל הַבָּא?`};
}

function reading(level) {
  const offset=[0,12,18][level];
  const i=offset+Math.floor(Math.random()*(level?6:12));
  const [item,count,color,prompt]=readingScenes[i];
  const options=[distractors([...new Set(readingScenes.map(x=>x[0]))],[item],2+Math.min(1,level)),
    [1,2,3,4],distractors(Object.keys(baskets),[color],2+Math.min(1,level))];
  const noun=WORDS.find(x=>x.id===item);
  return {type:'scene',id:'scene-'+i, voice:['read-'+i],prompt,goal:[item,count,color],
    initial:[null,null,null],options,solution:`${count} × ${noun?.he} · סַל ${baskets[color][0]}`,
    hint:'מָה נַנִּיחַ? כַּמָּה? מָה צֶבַע הַסַּל?'};
}

function handwriting(level,settings,index=0) {
  // Revisit individual letters in both directions even when words unlock.
  const reverse=index%2===1;
  const prompt=reverse?'גִּרְרִי מִדְּפוּס לִכְתַב יָד':'גִּרְרִי מִכְּתַב יָד לִדְפוּס';
  const direction=reverse?'print':'pen';
  if (level<2 || index<2) {
    const group=shuffle(letters).slice(0,3);
    if (level) group.push(pick([...'ךםןףץ']));
    const goal=shuffle(group);
    const code=goal.map(x=>x.charCodeAt(0)-1488).join('-');
    return {...matching(goal,'he',reverse),id:direction+'-'+code,prompt};
  }
  if (level===2 || index<4) {
    const words=shuffle(pairWords).slice(0,3);
    return {...matching(words.map(w=>w.he),'he',reverse,words.map(w=>settings.nikud?w.pointed:w.he)),
      id:direction+'-'+words.map(w=>w.id).join('-'),prompt};
  }
  const [word,...others]=shuffle(first);
  return {type:'collect',script:word.he,id:word.id,voice:['he-'+word.id],
    goal:[word.id],choices:shuffle([word,...others.slice(0,4)].map(w=>w.id)),
    solution:word.pointed,prompt:'מָה כָּתוּב בִּכְתַב יָד?',hint:'קִרְאִי אֶת הַמִּלָּה מִיָּמִין לִשְׂמֹאל.'};
}

export const hebrewBanks={
  spell:{max:3,make:spelling}, read:{max:2,make:reading}, hand:{max:3,make:handwriting}
};

// The release only needs narration for the picture nouns used in these lessons.
export const spellingClips=nouns.map(w=>'he-'+w.id);
export const starterSpelling=first.map(w=>'he-'+w.id);
