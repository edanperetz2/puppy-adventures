import { pick, randomInt } from './lesson-engine.js';
import { problems } from './lesson-problems.js';

function addition(level,cap) {
  if (cap<=10) {
    const a=randomInt(1,cap-1);
    return [a,randomInt(1,cap-a)];
  }
  if (level===0) {
    if(cap===100 && Math.random()<.7) return [pick([14,21,23,24,26,32,34]),randomInt(1,3)];
    return [randomInt(5,9),randomInt(2,7)];
  }
  if (level<=2) {
    const units=randomInt(level===1?1:3,9);
    const tens=cap===100?randomInt(1,6):level===1?randomInt(0,1):0;
    return [10*tens+units,10-units+(level===2?randomInt(1,Math.min(units-1,4)):0)];
  }
  if (level===3) {
    const a=10*randomInt(1,8);
    return [a,10*randomInt(1,(100-a)/10)];
  }
  const a=randomInt(11,78);
  if (level===4) return [a,10*randomInt(1,9-Math.floor(a/10))+randomInt(0,9-a%10)];
  const first=a%10?a:a+1;
  return [first,10*randomInt(1,8-Math.floor(first/10))+randomInt(10-first%10,9)];
}

function subtraction(level) {
  if(level===0) {const a=randomInt(4,9);return [a,randomInt(1,a)];}
  if(level===1) {const u=randomInt(2,9);return [10+u,randomInt(1,u)];}
  if(level===2) {const u=randomInt(1,8);return [10+u,randomInt(u+1,9)];}
  const a=randomInt(12,20);
  return [a,randomInt(10,a)];
}

export function equation(a,b,op) {
  const plus=op==='+';
  const result=plus?a+b:a-b;
  const distance=plus?10-a%10:a%10;
  const split=distance && b>distance;
  const hint=split ? `קֹדֶם ${plus?'נוֹסִיף':'נַחְסִיר'} ${distance}. אַחַר כָּךְ עוֹד ${b-distance}.`
    :plus?'סִפְרִי קָדִימָה מֵהַמִּסְפָּר הָרִאשׁוֹן.':'סִפְרִי לְאָחוֹר מֵהַמִּסְפָּר הָרִאשׁוֹן.';
  return {type:'number',id:a+'-'+b,a,b,op,goal:[...String(result)],solution:result,
    prompt:plus?'כַּמָּה בְּיַחַד?':'כַּמָּה נִשְׁאַר?',hint};
}

// As in the original tens workshop, read rods and singles before entering
// a total. Start with whole rods, then introduce leftover stars.
function place(level,{mathMax},position=0) {
  const cap=Math.min(mathMax,[39,69,100][level]);
  let target;
  if (cap<=10) target=position===0?cap:randomInt(cap===5?0:1,cap-1);
  else if (cap===100 && position===5) target=100;
  else if (position===0 || (!level && position===1)) {
    target=10*randomInt(1,Math.floor(cap/10));
  } else if (!level) {
    const tens=position<4 || cap===20?1:2;
    target=tens*10+randomInt(1,position%2?9:4);
  } else target=randomInt(cap===100?40:11,Math.min(99,cap));
  const rods=Math.floor(target/10), stars=target%10;
  return {type:'number',id:'count-'+target,rods,stars,goal:[...String(target)],solution:target,
    prompt:rods?'כַּמָּה בְּיַחַד?':'כַּמָּה כּוֹכָבִים יֵשׁ?',
    voice:rods?['number-workshop-ten','number-workshop-add']:['number-workshop-count'],
    hint:rods?'סִפְרִי בַּעֲשָׂרוֹת וְאָז בַּיְחִידוֹת.':'כָּל כּוֹכָב הוּא יְחִידָה אַחַת.'};
}

const hints={
  share:'שִׂימִי אַחַת בְּכָל צַלַּחַת, וְשׁוּב מֵהַהַתְחָלָה.',
  compare:'חַבְּרִי בְּזוּגוֹת. כַּמָּה נִשְׁאֲרוּ בְּלִי זוּג?',
  missing:'סִפְרִי מִמַּה שֶּׁיֵּשׁ עַד מַה שֶּׁצָּרִיךְ.',
  add:'חַבְּרִי אֶת שְׁתֵּי הַקְּבוּצוֹת.',
  subtract:'גָּעִי בַּפְּרִיטִים שֶׁיָּצְאוּ. כַּמָּה נִשְׁאֲרוּ?'
};
function story(level,{mathMax},position) {
  const kinds=Object.keys(problems);
  const kind=kinds[position]||pick(kinds);
  const cap=Math.min(mathMax,[8,10,15][level]);
  const candidates=problems[kind].filter(([,a,b])=>(kind==='add'?a+b:a)<=cap);
  const row=pick(candidates);
  const [item,a,b,prompt]=row;
  const id=kind+'-'+problems[kind].indexOf(row);
  const base={kind,item,a,b,id,voice:['problem-'+id],prompt,required:true,hint:hints[kind]};
  if(kind==='share')return {...base,type:'plates',goal:Array(b).fill(a/b),initial:Array(b).fill(0),solution:`${a/b} בְּכָל צַלַּחַת`};
  const solution=kind==='add'?a+b:a-b;
  return {...base,type:'number',goal:[...String(solution)],solution};
}

export const mathBanks={
  add:{max:5,limit:({mathMax})=>mathMax===100?5:mathMax===20?2:0,
    make:(level,{mathMax})=>equation(...addition(level,mathMax),'+')},
  subtract:{max:3,make:level=>equation(...subtraction(level),'−')},
  place:{max:2,limit:({mathMax})=>mathMax===100?2:mathMax===20?1:0,make:place},
  story:{max:2,limit:({mathMax})=>mathMax>10?2:mathMax===10?1:0,make:story}
};
