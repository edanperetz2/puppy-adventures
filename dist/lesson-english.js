import { CLIPS, COLORS } from './content.js';
import { shuffle } from './answer-order.js';
import { matching, pick, distractors, randomInt } from './lesson-engine.js';

const household='chair bed table book plate cup clock spoon door window soap bowl fork toothbrush couch mirror refrigerator key sponge television basket broom candle bathtub teapot lamp pan'.split(' ');
const pets=['dog','cat','fish','mouse'];
const animals=[...pets,'cow','duck','pig','bird','fox','hen'];
const familiar='dog cat fish bird rabbit horse bear duck lion elephant turtle frog apple banana pear bread egg milk hat shoe shirt coat socks dress'.split(' ');
const actions=['jump','sleep','eat','swim'];
const basicColors=['red','blue','green','yellow','orange','pink'];
const colors=COLORS.map(x=>x.id);
const clip=word=>['en-','picture-en-'].map(prefix=>prefix+word).find(k=>CLIPS[k])||'listen-'+word;
const alphabet=[...'abcdefghijklmnopqrstuvwxyz'];
const early='dog cat pig sun hen fox hat pen cup bed bus map bat pot mug'.split(' ');
const patterns='duck fish ship shell'.split(' ');
const blends='clock drum frog milk lamp crab flag'.split(' ');

// Keep the alternatives just as familiar as the word Ariel is learning.
function listen(level,settings,index=0) {
  const warmup=index<2;
  let pool;
  if (!level || warmup) pool=index===1||index===4?basicColors:pets;
  else if (level===1) pool=index===4?colors:animals;
  else if (level===2) pool=index<4?familiar:household;
  else pool=index===5?pick([actions,colors]):household;
  const amount=warmup||level<3?1:level===3?2:3;
  const goal=shuffle(pool).slice(0,amount);
  const color=pool===basicColors||pool===colors;
  return {type:'collect',language:'en',id:goal.join('-'),goal,choices:distractors(pool,goal,!level||warmup?2:4),
    solution:goal.join(' · '), voice:goal.map(clip),required:true,
    prompt:amount>1?'אַסְּפִי לְפִי הַסֵּדֶר שֶׁשָּׁמַעְתְּ':'מָה שָׁמַעְתְּ בְּאַנְגְּלִית?',
    hint:'הַקְשִׁיבִי שׁוּב לַצְּלִיל הָרִאשׁוֹן.',category:pool===actions?'action':color?'color':'object'};
}

function capitals(level,settings,index=0) {
  const reverse=index%2===1;
  const set=level===0?[...'abdeghilmnqrt']:alphabet;
  const contrast=level>=2?shuffle(['bd','pq','mn','uv','ij','ft','hk']).slice(0,level-1).join(''):'';
  const others=shuffle(set.filter(c=>!contrast.includes(c))).slice(0,(level>=2?4:3)-contrast.length);
  const goal=shuffle([...contrast,...others]);
  return {...matching(goal,'en',reverse,goal.map(c=>c.toUpperCase())),
    id:(reverse?'upper-':'lower-')+goal.join('-'),
    prompt:reverse?'גִּרְרִי כָּל אוֹת גְּדוֹלָה לִקְטַנָּה':'גִּרְרִי כָּל אוֹת קְטַנָּה לִגְדוֹלָה'};
}

const firstWords=['dog','cat','pig','fox','hen','sun'];
const firstColors=['red','pink','black'];
const readingLevels=[firstWords,[...firstWords,'fish','duck'],early,
  [...patterns,...early.slice(0,4)],[...blends,...patterns]];
function decode(level,settings,index=0) {
  // Mouse is great for listening, but save complex spellings for later reading.
  const warmup=index===0 || (!level && index===1);
  const color=level<=1 && index===3;
  let targets=readingLevels[level], pool=level<=2?targets:[...targets,...early];
  if (warmup) {
    targets=['cat','dog'];
    pool=pets;
  } else if (color) {
    targets=level?firstColors:['red'];
    pool=[...basicColors,'black'];
  }
  const goal=shuffle(targets).slice(0,level===4&&!warmup?2:1);
  return {type:'collect',language:'en',id:goal.join('-'),goal,category:color?'color':'object',
    choices:distractors(pool,goal,!level||warmup?2:4),voice:goal.map(clip),
    word:goal.join(' · '),solution:goal.join(' · '),
    prompt:goal.length>1?'קִרְאִי וְאַסְּפִי לְפִי הַסֵּדֶר':'קִרְאִי וּמִצְאִי אֶת הַתְּמוּנָה',
    hint:'נַסִּי לְחַבֵּר אֶת הַצְּלִילִים לְאַט.'};
}

const ranges=[10,15,20,30,40,50,60,70,80,90,100];
function numbers(level,{englishMax},index) {
  const high=Math.min(englishMax,ranges[level]);
  const low=level?ranges[level-1]+1:1;
  // Mix in a familiar number when a newly unlocked band contains only five.
  const n=high>=30 && index===1?pick([13,30,...(high>=40?[14,40]:[])]):
    randomInt(index===5?1:Math.min(low,high),high);
  return {type:'number',id:String(n),goal:[...String(n)],solution:n,
    prompt:'אֵיזֶה מִסְפָּר שָׁמַעְתְּ?',voice:[n<=20?'en-'+n:'heard-'+n],required:true,
    hint:n>10?'הַקְשִׁיבִי לַסּוֹף שֶׁל הַמִּלָּה. חִשְׁבִי עַל הָעֲשָׂרוֹת.':'הַקְשִׁיבִי שׁוּב וְסִפְרִי עַל הָאֶצְבָּעוֹת.'};
}
export const englishBanks={
  listen:{max:4,make:listen}, case:{max:3,make:capitals}, decode:{max:4,make:decode},
  hear:{max:ranges.length-1,limit:({englishMax})=>ranges.indexOf(englishMax),make:numbers}
};

export const englishClips=[...new Set([...animals,...household,...familiar,...colors,...actions,...early,...patterns,...blends]
  .map(clip).filter(k=>CLIPS[k]))].concat(Array.from({length:20},(_,i)=>'en-'+(i+1)));
