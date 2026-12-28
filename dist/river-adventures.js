import { art, uiIcon } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { bobFigure, hardHat } from './builder-art.js';
import { riverRabbit, wovenBasket } from './river-art.js';
import { riverStories, newStory, validStory, riverCue, storyAction } from './river-story.js';

const neta = '<img src="./assets/neta.webp" class="river-builder" alt="נֶטַע הַבּוֹנָה" width="512" height="512">';
const building = 'הַגֶּשֶׁר שֶׁל נֶטַע';
const mystery = 'תַּעֲלוּמַת הַסַּל';
const names = {
  hammer:'פטיש', ladder:'סולם', saw:'מסור', truck:'משאית', tractor:'טרקטור', boat:'סירה',
  star:'כוכב', heart:'לב', flower:'פרח', apple:'תפוח', pear:'אגס', carrot:'גזר',
  rabbit:'ארנב', dog:'כלב', cat:'חתול', tree:'עץ', rock:'סלע',
};

function launch(id, label, icon) {
  return `<button class="river-launch" data-action="play-lab" data-kind="${id}">${id==='bob'?hardHat:art(icon)}${label}${uiIcon('arrow')}</button>`;
}
export function riverEntry(nikud) {
  return hebrewText(`<section class="river-entry" aria-labelledby="river-title">
    <div class="river-banner">
      <button type="button" class="river-portrait" data-action="play-lab" data-kind="bob" tabindex="-1" aria-label="בּוֹב הַבַּנַּאי">${bobFigure}</button>
      <button type="button" class="river-portrait" data-action="play-lab" data-kind="neta" tabindex="-1" aria-label="${building}">${neta}</button>
    </div>
    <div class="river-links">
      <h2 id="river-title">הַרְפַּתְקָאוֹת עִם בּוֹב וְנֶטַע</h2>
      <div>${launch('bob','בּוֹב הַבַּנַּאי','helmet')}${launch('neta',building,'hammer')}${launch('basket',mystery,'basket')}</div>
    </div>
  </section>`, nikud);
}

export function riverCompanion(buddy) {
  return buddy ? `<span class="river-passenger">${art(buddy)}</span>` : '';
}

function bunting(symbols) {
  return `<div class="river-bunting" dir="rtl">${[...symbols,...symbols,symbols[0]].map(s=>`<i>${art(s)}</i>`).join('')}</div>`;
}

// Stages share a landscape. The structure appears plank by plank, then the
// completed bridge carries into the second adventure even on a direct link.
function meadow(id, { data, index, solved, buddy }, keepsake=false) {
  const bridge = id==='neta';
  const stage = index+Number(solved);
  const crossed = bridge && stage===6;
  const planks = bridge ? data.picked.length : 5;
  const showRabbit = bridge || stage>=1;
  const flags = bridge ? data.pair.map(i=>riverStories.neta[3].choices[i]) : ['star','heart'];
  const blanket = !bridge && stage>=5;
  const picnic = blanket && data.treat!==null;
  const description = bridge ? `גשר עם ${planks} קרשים` : picnic ? 'הפיקניק מוכן' : 'בדרך לפיקניק';
  const builder = !solved && riverStories[id][index].hint
    ? `<button type="button" class="river-ask" data-play="hint" aria-label="רֶמֶז מִנֶּטַע">${neta}${art('star')}</button>` : neta;
  const deck = `<div class="river-deck">${Array.from({length:planks},()=>'<i></i>').join('')}</div>`;
  return `<div class="river-meadow ${crossed?'crossed':''} ${keepsake?'keepsake':''}" role="group" aria-label="נֶטַע הַבּוֹנָה · ${description}" dir="ltr">
    ${stage>=4 || !bridge ? bunting(flags) : ''}
    ${stage>=2 || !bridge ? deck : ''}
    ${bridge && stage===2 && !planks ? art('truck','river-truck') : ''}
    ${bridge && stage>=5 ? '<span class="river-sign" dir="rtl">גֶּשֶׁר</span>' : ''}
    ${builder}
    <span data-river-buddy>${riverCompanion(buddy)}</span>
    ${showRabbit ? riverRabbit : ''}
    ${!bridge && index===2 && !solved ? `<div class="river-harvest">${data.picked.map(()=>art('carrot')).join('')}</div>` : ''}
    ${!bridge && stage>=3 ? `<div class="river-picnic ${blanket?'spread':''}">${wovenBasket(stage===3)}${picnic?art(riverStories.basket[5].choices[data.treat]):''}</div>` : ''}
    ${solved ? '<span class="river-sparks">✦<i>✦</i><b>✦</b></span>' : ''}
  </div>`;
}

function countBoard(id, {data,solved}) {
  const isWood = id==='neta';
  const picked = data.picked.length;
  const target = isWood ? 'קְרָשִׁים' : 'גְּזָרִים';
  const pieces = Array.from({length:5},(_,i)=>{
    const pos = data.picked.indexOf(i);
    return `<button type="button" data-play="place" data-value="${i}" aria-label="${isWood?'קרש':'גזר'} ${i+1}"
      aria-pressed="${pos>=0}" ${solved?'disabled':''}>${pos>=0 ? pos+1 : isWood?'<span class="river-wood"></span>':art('carrot')}</button>`;
  });
  return `<div class="river-count"><strong>${data.goal} ${target}</strong>
    <span role="status">${picked} מִתּוֹךְ ${data.goal}</span></div>
    <div class="river-pieces">${pieces.join('')}</div>
    ${solved?'':`<button class="river-check" data-play="check">${uiIcon('check')} נִבְדֹּק יַחַד</button>`}`;
}

function clue(step, {data,solved}) {
  if (step.action==='pattern') {
    const [a,b]=data.pair.map(i=>step.choices[i]);
    return `<div class="river-pattern" dir="rtl">${[a,b,a,b,solved?a:null].map(key=>key
      ? `<span role="img" aria-label="${names[key]}">${art(key)}</span>` : '<span>?</span>').join('')}</div>`;
  }
  if (step.action==='letter') {
    const slot=`<b>${solved?step.choices[0]:'?'}</b>`;
    return `<div class="river-word" dir="rtl">${step.clue.replace('_',slot)}</div>`;
  }
  if (step.action==='bolts') return `<div class="river-sequence" dir="ltr">${[1,2,3].map(n=>`<b class="${n<=data.bolts?'tight':''}">${n}</b>`).join(' → ')}</div>`;
  if (step.clue) return `<strong class="river-word" ${step.domain==='english'?'lang="en" dir="ltr"':''}>${step.clue}</strong>`;
  return '';
}

function choices(step, ctx) {
  const {data, index, solved} = ctx;
  const bolts = step.action==='bolts';
  const answer = bolts ? data.bolts : step.action==='pattern'?data.pair[0]:step.action==='treat'?data.treat:0;
  const buttons = data.order[index].map(i=>{
    const item = step.choices[i];
    const locked = bolts && i<data.bolts;
    const chosen = locked || (solved && i===answer);
    const hint = !solved && data.hint===index && i===answer;
    const content = bolts ? `<span class="river-bolt">${item}</span>` : names[item] ? art(item) : item;
    return `<button type="button" data-play="pick" data-value="${i}" aria-label="${names[item] || item}"
      class="${chosen?'chosen':hint?'suggested':''}" ${solved||locked?'disabled':''}>
      ${content}${chosen?uiIcon('check'):''}</button>`;
  });
  return `${clue(step,ctx)}<div class="river-choices">${buttons.join('')}</div>`;
}

function story(id, title, icon) {
  const step = ctx => riverStories[id][ctx.index];
  return {
    id,title,icon,create:newStory,valid:(data,round)=>validStory(data,round,id),
    cue:ctx=>riverCue(step(ctx),ctx.data),
    act:(ctx,action,value)=>storyAction(step(ctx),ctx,action,value),
    view(ctx) {
      const task = step(ctx);
      const {index, data, solved} = ctx;
      const tip = task.action==='count' && data.picked.length>data.goal
        ? 'יֵשׁ יוֹתֵר מִדַּי. גְּעִי שׁוּב בְּמִסְפָּר כְּדֵי לְהַחְזִיר.' : task.hint;
      const hint = !solved && task.hint ? (data.hint===index
        ? `<p role="status" class="river-tip">${tip}</p>`
        : `<button type="button" data-play="hint" data-value="below" class="river-help">${art('star')} רֶמֶז מִנֶּטַע</button>`) : '';
      return hebrewText(`<section class="river-game ${solved?'success':''}">
        ${meadow(id,ctx)}
        <div class="river-board">
          <h2 role="status">${solved?task.win:task.prompt}</h2>
          ${task.action==='count' ? countBoard(id,ctx) : choices(task,ctx)}
          ${hint}
        </div>
      </section>`,ctx.nikud);
    },
    keepsake(ctx) {
      return hebrewText(`<section class="river-ending">
        ${meadow(id,ctx,true)}
        ${id==='neta'?launch('basket','לְתַעֲלוּמַת הַסַּל','basket'):'<strong>תּוֹדָה עַל הַפִּיקְנִיק, אַרִיאֵל!</strong>'}
      </section>`,ctx.nikud);
    }
  };
}

export const netaPlay = story('neta',building,'hammer');
export const basketPlay = story('basket',mystery,'basket');
