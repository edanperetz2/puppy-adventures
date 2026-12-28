import { shuffle } from './answer-order.js';
import { art, uiIcon } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { bobFigure, hardHat } from './builder-art.js';
import { crewButton } from './builder-crew.js';
import { riverCompanion } from './river-adventures.js';

const tools = ['hammer','ladder','helmet'];
const paint = ['blue','red','green'];
const shapes = ['triangle','circle','square'];
const letters = ['י','מ','ל'];
const badges = ['star','heart','bone'];
const names = {
  hammer:'פַּטִּישׁ', ladder:'סֻלָּם', helmet:'קַסְדָּה', blue:'כָּחֹל', red:'אָדֹם', green:'יָרֹק',
  triangle:'מְשֻׁלָּשׁ', circle:'עִגּוּל', square:'רִבּוּעַ', star:'כּוֹכָב', heart:'לֵב', bone:'עֶצֶם',
};

function create(random=Math.random, first=false) {
  return {
    goal:3+Math.floor(random()*3), rows:0, hint:-1, badge:null,
    tool:first?'helmet':shuffle(tools,random)[0], color:shuffle(paint,random)[0],
    order:[tools,[],shapes,letters,paint,badges].map(items=>shuffle(items,random)),
  };
}
const integer=(n,min,max)=>Number.isInteger(n) && n>=min && n<=max;
function valid(d,round) {
  if (!integer(d?.goal,3,5) || !integer(d.rows,0,5) || !integer(d.hint,-1,4)
    || !tools.includes(d.tool) || !paint.includes(d.color) || !(d.badge===null || badges.includes(d.badge))
    || !Array.isArray(d.order) || d.order.length!==6) return false;
  const choices=[tools,[],shapes,letters,paint,badges];
  if (!choices.every((items,i)=>Array.isArray(d.order[i]) && d.order[i].length===items.length
    && items.every(item=>d.order[i].includes(item)))) return false;
  if (!round) return true;
  const stage=round.index+Number(round.solved);
  return d.hint<=round.index && (round.index>0 || !d.rows)
    && (stage<2 || d.rows===d.goal) && (stage===6)===(d.badge!==null);
}

const prompts=[
  'מָה בּוֹב צָרִיךְ כְּדֵי לִבְנוֹת בַּיִת לְלוּלִי?',
  'בּוֹאִי נִבְנֶה אֶת הַקִּירוֹת.',
  'אֵיזוֹ צוּרָה מַתְאִימָה לַגַּג?',
  'אֵיזוֹ אוֹת חֲסֵרָה בַּשֶּׁלֶט?',
  'בְּאֵיזֶה צֶבַע נִצְבַּע אֶת הַגַּג?',
  'בַּחֲרִי קִשּׁוּט לַבַּיִת שֶׁל לוּלִי.',
];
const wins=[
  'מָצָאתְ! אֶפְשָׁר לְהַתְחִיל לִבְנוֹת.',
  'כָּל הַשּׁוּרוֹת בַּמָּקוֹם!',
  'מְשֻׁלָּשׁ! הַגַּג מַתְאִים בְּדִיּוּק.',
  'בַּיִת! הַשֶּׁלֶט מוּכָן.',
  'אֵיזֶה גַּג צִבְעוֹנִי!',
  'לְלוּלִי יֵשׁ בַּיִת חָדָשׁ!',
];
function cue({index,data}) {
  return [
    ['picture-en-choose-picture','picture-en-'+data.tool],
    ['number-workshop-count-hint','number-'+data.goal],
    ['he-triangle'], ['he-house'], ['en-'+data.color], data.order[5].map(item=>'he-'+item),
  ][index];
}
function clue({index,data:d}) {
  return [
    names[d.tool],
    d.rows===d.goal?'הִגַּעַתְ לַמִּסְפָּר. לַחֲצִי עַל סִימַן הַבְּדִיקָה.'
      :d.rows>d.goal?'הוֹרִידִי שׁוּרָה אַחַת בְּכָל פַּעַם.':'לַחֲצִי עַל הַפְּלוּס כְּדֵי לְהוֹסִיף שׁוּרָה.',
    'לַמְּשֻׁלָּשׁ יֵשׁ שָׁלוֹשׁ פִּנּוֹת.',
    'בַּיִת. חַפְּשִׂי אֶת הָאוֹת יוֹד.',
    names[d.color],
  ][index];
}
function answer({index,data:d}) {
  return [d.tool,null,'triangle','י',d.color,d.badge][index];
}

function act(ctx,action,value) {
  if (ctx.solved) return;
  const {data:d,index}=ctx;
  const update=()=>{ctx.save();ctx.render();};
  const assist=retry=>{
    d.hint=index;
    ctx.help();
    update();
    ctx.say(retry?'try-again':cue(ctx));
  };
  if (action==='hint' && index<5) return assist(false);
  if (index===1) {
    if (action==='row' && (value==='add'||value==='remove')) {
      const next=d.rows+(value==='add'?1:-1);
      if (!integer(next,0,5)) return;
      d.rows=next;
      update();
      ctx.say('number-'+d.rows);
      return;
    }
    if (action!=='check') return;
    if (d.rows!==d.goal) return assist(true);
  } else {
    if (action!=='pick'||!d.order[index].includes(value)) return;
    if (index===5) d.badge=value;
    else if (value!==answer(ctx)) return assist(true);
  }
  ctx.solve();
  ctx.say(index===5?['correct-3','he-'+d.badge]:'correct-'+(1+index%3));
}

// Draw the walls from the ground up. Each row keeps a consistent height
// within a round. Spare rows remain visible until the player removes them.
function doghouse(stage,d) {
  if (!stage) return '<span class="bob-plan">'+art('house')+'</span>';
  const height=75/d.goal;
  const rows=Array.from({length:d.rows},(_,i)=>{
    const seam=i%2?'M76 0V'+height+'M164 0V'+height:'M120 0V'+height;
    return `<g class="wall-row" transform="translate(0 ${168-height*(i+1)})">
      <rect x="41" width="158" height="${height}" rx="3" fill="url(#plank)" stroke="#aa5226" stroke-width="1.8"/>
      <path d="${seam}" stroke="#99461c" stroke-width="2"/></g>`;
  }).join('');
  return `<svg class="bob-house ${stage>=5?'paint-'+d.color:''}" viewBox="0 0 240 200" aria-hidden="true">
    <defs>
      <linearGradient id="plank" x2="0" y2="1"><stop stop-color="#fff4a7"/><stop offset=".23" stop-color="#ffc663"/><stop offset="1" stop-color="#e89134"/></linearGradient>
      <linearGradient id="roof" x2=".3" y2="1"><stop stop-color="var(--roof-light)"/><stop offset="1" stop-color="var(--roof-dark)"/></linearGradient>
    </defs>
    <ellipse cx="121" cy="180" rx="108" ry="12" fill="#4f3a11" opacity=".32"/>
    <rect x="29" y="166" width="182" height="16" rx="6" fill="#994223" stroke="#743014" stroke-width="3"/>
    <path d="M34 170H206" stroke="#f9bc72" stroke-width="4" stroke-linecap="round"/>
    ${stage<=2?'<path d="M34 96L120 24L206 96Z" fill="#fffc" stroke="#375889" stroke-dasharray="7 6" stroke-width="3"/>':''}
    ${stage===1?'<path d="M42 167V95H198V167" stroke="#fff" fill="#7d572f44" stroke-dasharray="6 4" stroke-width="3"/>':''}
    ${rows}
    ${stage>=2?'<path d="M82 167V137A38 38 0 0 1 158 137V167" fill="#602d23" stroke="#a95421" stroke-width="9"/><path d="M83 167V137A37 37 0 0 1 157 137V167" fill="#432133" stroke="#fff3bd" stroke-width="5"/>':''}
    ${stage>=3?`<g class="bob-roof">
      <path d="M31 95L120 21L209 95Z" fill="url(#roof)" stroke="var(--roof-dark)" stroke-linejoin="round" stroke-width="7"/>
      <path d="M21 99L120 15L219 99" fill="none" stroke="var(--roof-dark)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M21 94L120 10L219 94" fill="none" stroke="var(--roof-light)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      ${stage>=4?'<rect x="85" y="60" width="70" height="34" rx="8" fill="#ffefb3" stroke="#7c351d" stroke-width="3"/><text x="120" y="84" text-anchor="middle" font-size="24" font-weight="800" fill="#733416">בַּיִת</text>':''}
    </g>`:''}
  </svg>`;
}
function yard(ctx,finished=false) {
  const {data:d,index,solved,buddy}=ctx;
  const stage=index+Number(solved);
  const ask=!solved && index<5;
  return `<div class="bob-yard river-meadow ${finished?'keepsake':''} stage-${stage}" dir="ltr">
    ${ask?`<button type="button" class="bob-hint" data-play="hint" aria-label="רֶמֶז מִבּוֹב">${bobFigure}${art('star')}</button>`:bobFigure}
    <span data-river-buddy>${riverCompanion(buddy)}</span>
    ${crewButton(index)}
    <div class="bob-site" role="img" aria-label="הַבַּיִת שֶׁל לוּלִי">
      ${doghouse(stage,d)}
      ${stage===6?`<span class="bob-badge">${art(d.badge)}</span>`:''}
    </div>
    <img class="bob-pup" src="./assets/guide-luli.webp" alt="לוּלִי">
    ${solved?'<span class="river-sparks" aria-hidden="true">✦<i>✦</i><b>✦</b></span>':''}
  </div>`;
}

function wallControls({data:d,solved}) {
  return `<div class="river-count"><strong>${d.goal} שׁוּרוֹת</strong><span role="status">${d.rows} מִתּוֹךְ ${d.goal}</span></div>
    <div class="bob-controls" dir="ltr">
      <button type="button" data-play="row" data-value="remove" aria-label="להוריד שורה" ${!d.rows||solved?'disabled':''}>−</button>
      <button type="button" data-play="check" class="river-check" ${solved?'disabled':''}>${uiIcon('check')} נִבְדֹּק</button>
      <button type="button" data-play="row" data-value="add" aria-label="להוסיף שורה" ${d.rows===5||solved?'disabled':''}>+</button>
    </div>`;
}
function choices(ctx) {
  const {index,data:d,solved}=ctx;
  const word=[d.tool,null,'מְשֻׁלָּשׁ',solved?'בַּיִת':'בַּ<b>?</b>ת',d.color][index];
  const target=answer(ctx);
  const buttons=d.order[index].map(item=>{
    const color=paint.includes(item);
    const content=item==='helmet'?hardHat:color?`<span class="paint-can paint-${item}">${names[item]}</span>`:letters.includes(item)?item:art(item);
    const chosen=solved && item===target;
    const suggested=d.hint===index && item===target;
    return `<button type="button" data-play="pick" data-value="${item}" aria-label="${names[item]||item}"
      class="${chosen?'chosen':suggested?'suggested':''}" ${solved?'disabled':''}>
      ${content}${chosen?uiIcon('check'):''}</button>`;
  });
  return `${word?`<div class="river-word" ${index===0||index===4?'lang="en" dir="ltr"':''}>${word}</div>`:''}
    <div class="river-choices">${buttons.join('')}</div>`;
}

export const builderPlay={
  id:'bob', icon:'helmet', title:'בּוֹב הַבַּנַּאי', create, valid, cue, act,
  view(ctx) {
    const {index,data:d,solved}=ctx;
    const hint=solved||index===5?'':d.hint===index?`<p role="status" class="river-tip">${clue(ctx)}</p>`
      :`<button type="button" class="river-help" data-play="hint" data-value="below">${art('star')} רֶמֶז מִבּוֹב</button>`;
    return hebrewText(`<section class="river-game builder-game ${solved?'success':''}">
      ${yard(ctx)}
      <div class="river-board">
        <h2 role="status">${solved?wins[index]:prompts[index]}</h2>
        ${index===1?wallControls(ctx):choices(ctx)}
        ${hint}
      </div>
    </section>`,ctx.nikud);
  },
  keepsake(ctx) {
    return hebrewText(`<section class="river-ending">${yard(ctx,true)}
      <button type="button" class="river-launch" data-action="play-lab" data-kind="neta">${art('hammer')} לַגֶּשֶׁר שֶׁל נֶטַע ${uiIcon('arrow')}</button>
    </section>`,ctx.nikud);
  },
};
