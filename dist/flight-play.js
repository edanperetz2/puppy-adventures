import { art, uiIcon } from './art.js';
import { crewDialog, showCrew } from './crew-dialog.js';
import { hebrewText } from './hebrew-display.js';
import { fitTask } from './play-round.js';
import { riverCompanion } from './river-adventures.js';
import { flightCrew, aircraft, horizon } from './flight-art.js';
import { createFlight, validFlight, flightCue, actFlight, flightTask, recipients, hangarWords, landmarks, canopies, stamps } from './flight-rules.js';

const title='מְטוֹסֵי עַל';
const hangar={
  crew:flightCrew,machine:aircraft,scenery:horizon(),theme:'flight-hangar',
  title:'צֶוֶת מְטוֹסֵי עַל',choose:'בַּחֲרִי חָבֵר לַטִּיסָה',back:'חֲזָרָה לַטִּיסָה',
};
export const flightCrewView=()=>crewDialog(hangar);
export const openFlightCrew=(opener,nikud,narrator)=>showCrew(opener,nikud,narrator,hangar);

export function flightEntry(nikud) {
  return hebrewText(`<section class="flight-entry" aria-labelledby="flight-title">
    <div class="flight-banner" aria-hidden="true">${horizon(true)}
      ${aircraft('dizzy','banner')}${aircraft('jett','banner')}
    </div>
    <button type="button" data-action="play-lab" data-kind="flight" aria-labelledby="flight-title fly-now">
      <span id="flight-title"><small lang="en" dir="ltr">Super Wings</small>${title}</span>
      <span id="fly-now">${art('gift')} יוֹצְאוֹת לַטִּיסָה ${uiIcon('arrow')}</span>
    </button>
  </section>`,nikud);
}

// Keep the color and stamp the child chose on the same parcel through the
// landing, the end card and every replay of that delivery.
function parcel(stamp) {
  return `<span class="flight-parcel">${stamp?`<span>${art(stamp)}</span>`:''}</span>`;
}
function parachute(color,stamp=null) {
  return `<span class="flight-chute chute-${color}">
    <svg viewBox="0 0 116 110" aria-hidden="true">
      <path d="M8 50 50 98 30 48M108 50 66 98 86 48" stroke="#244065" stroke-width="3" fill="none"/>
      <path fill="currentColor" d="M4 53C4-12 112-12 112 53Q97 43 85 54Q58 40 31 54Q18 43 4 53Z" stroke="#273169" stroke-width="2.5"/>
      <path fill="#fff" d="M12 48Q19 21 48 10Q30 23 30 51Q19 44 12 48M104 48Q97 21 68 10Q86 23 86 51Q97 44 104 48" opacity=".88"/>
      <path d="M42 32 48 20" fill="none" stroke="#fff" opacity=".55" stroke-width="6" stroke-linecap="round"/>
    </svg>${parcel(stamp)}
  </span>`;
}

function route(d) {
  return `<span class="flight-route">
    <svg viewBox="0 0 640 300" preserveAspectRatio="none" aria-hidden="true">
      <path d="M206 132Q240 67 334 66Q523 45 500 172" stroke="white" stroke-width="7" stroke-linecap="round" fill="none" stroke-dasharray="8 20"/>
    </svg>
    ${d.path.map((place,i)=>`<span class="flight-stop ${i<d.visited?'reached':''}">${i<d.visited?art(place):i+1}</span>`).join('')}
  </span>`;
}
function destination({index,data:d,solved}) {
  if(!index&&!solved)return `<span class="flight-envelope" aria-hidden="true"><b>?</b></span>`;
  if(index===3)return route(d);
  const friend=`<span class="flight-friend">${art(d.recipient)}</span>`;
  if(index===1)return friend+parcel()+`<span class="flight-stars">${d.packed.map(()=>art('star')).join('')}</span>`;
  if((index===4&&solved)||index===5)return friend+parachute(d.color,d.stamp);
  return friend+(index>1?parcel():'');
}
function scene(ctx,keepsake=false) {
  const {data:d,index,buddy}=ctx;
  const {id,name}=flightCrew[index];
  return `<div class="river-meadow flight-sky step-${index} ${d.stamp?'landed':''} ${keepsake?'keepsake':''}">
    ${horizon(index<3)}
    <button type="button" class="crew-call" data-action="flight-crew" data-machine="${id}"
      aria-label="לְשַׂחֵק עִם ${name} וְהַצֶּוֶת" aria-haspopup="dialog">
      ${aircraft(id,'job')}<span>הַצֶּוֶת ${uiIcon('arrow')}</span>
    </button>
    ${d.stamp?`<span class="flight-escort">${['jett','dizzy'].map(id=>`<button type="button"
      data-action="flight-crew" data-machine="${id}" aria-label="${id==='jett'?'Jett':'Dizzy'}" aria-haspopup="dialog">${aircraft(id,'escort')}</button>`).join('')}</span>`:''}
    ${destination(ctx)}
    ${d.stamp?'<span class="river-sparks" aria-hidden="true">✦<i>✦</i><b>✦</b></span>':''}
    <span data-river-buddy>${riverCompanion(buddy)}</span>
  </div>`;
}

const prompts=[
  ['לְמִי נִשְׁלַח מַתָּנָה?', 'מָצָאת אֶת הֶחָבֵר!'],
  ['אִרְזִי כּוֹכָבִים לַמַּתָּנָה.', 'הַמַּתָּנָה מוּכָנָה!'],
  ['אֵיזוֹ אוֹת חֲסֵרָה?', 'הַמִּלָּה שְׁלֵמָה!'],
  ['טוּסִי לְפִי הַסֵּדֶר.', 'הִגַּעְתְּ לָאִי!'],
  ['בַּחֲרִי מִצְנָח בַּצֶּבַע הַמַּתְאִים.', 'הַמִּצְנָח מוּכָן!'],
  ['בַּחֲרִי בּוּל לַמַּתָּנָה.', 'הַמַּתָּנָה נָחֲתָה!'],
];
function model({index,data:d,nikud,solved,assisted}) {
  if(index===5)return '';
  if(index===1) {
    const n=d.packed.length;
    const tip=n===d.goal?'נִבְדֹּק':n>d.goal?'הוֹרִידִי כּוֹכָב':'הוֹסִיפִי כּוֹכָב';
    return `<div class="flight-total" role="status"><b>${n}</b> מִתּוֹךְ <b>${d.goal}</b> ${assisted&&!solved?`<em>${tip}</em>`:''}</div>`;
  }
  if(index===2) {
    const {plain,pointed}=hangarWords[d.word];
    const tiles=[...plain].map((x,i)=>i===1?`<b>${solved?x:'?'}</b>`:x).join('');
    return `<div class="river-word" dir="rtl">${art(d.word)} ${solved?(nikud?pointed:plain):tiles}</div>`;
  }
  if(index===3)return `<div class="flight-path" dir="ltr" lang="en" role="status">${d.path.map((id,i)=>`<span class="${i<d.visited?'reached':i===d.visited?'now':''}">${i<d.visited?uiIcon('check'):''}${id}</span>`).join(' → ')}</div>`;
  return `<div class="river-word" lang="en" dir="ltr">${index===0?d.recipient:d.color}</div>`;
}

function pack({data:d,solved}) {
  return `<div class="river-pieces flight-pack">${Array.from({length:5},(_,i)=>`<button type="button" data-play="pack" data-value="${i}"
    aria-label="כּוֹכָב ${i+1}" aria-pressed="${d.packed.includes(i)}" ${solved?'disabled':''}>${art('star')}</button>`).join('')}</div>`;
}
function choices(ctx) {
  const {index,data:d,assisted,solved}=ctx;
  if(index===1)return pack(ctx);
  const {choices,target}=flightTask(ctx);
  const labels=[recipients,null,null,landmarks,canopies,stamps][index];
  const tiles=choices.map(id=>{
    const picked=index===3?d.path.slice(0,d.visited).includes(id):solved&&(id===target||id===d.stamp);
    const hint=assisted&&!solved&&id===target;
    const content=index===4?parachute(id):index===2?id:art(id);
    return `<button type="button" data-play="pick" data-value="${id}" aria-label="${labels?.[id]||id}"
      class="${picked?'chosen':hint?'suggested':''}" ${solved||picked?'disabled':''}>${content}${picked?uiIcon('check'):''}</button>`;
  });
  return `<div class="river-choices">${tiles.join('')}</div>`;
}

export const flightPlay={
  id:'flight',title,icon:'airplane',domain:'english',
  create:createFlight,valid:validFlight,cue:flightCue,act:actFlight,mount:fitTask,
  view(ctx) {
    const {index,solved,nikud}=ctx;
    return hebrewText(`<section class="river-game flight-game ${solved?'success':''}">
      ${scene(ctx)}
      <div class="river-board">
        <h2 role="status">${prompts[index][Number(solved)]}</h2>
        ${model(ctx)}${choices(ctx)}
        ${solved||index===5?'':`<div class="flight-actions">
          <button type="button" class="river-help" data-play="hint">${art('star')} רֶמֶז</button>
          ${index===1?`<button type="button" class="river-check" data-play="check">${uiIcon('check')} נִבְדֹּק</button>`:''}
        </div>`}
      </div>
    </section>`,nikud);
  },
  keepsake(ctx) {
    return hebrewText(`<section class="river-ending flight-ticket">
      ${scene(ctx,true)}
      <button type="button" class="river-launch" data-action="flight-replay">${uiIcon('again')} עוֹד נְחִיתָה</button>
    </section>`,ctx.nikud);
  },
};

export function replayLanding(button,narrator) {
  const sky=button.closest('.flight-ticket')?.querySelector('.landed');
  if(!sky)return;
  sky.classList.remove('landed');
  void sky.offsetWidth;
  sky.classList.add('landed');
  void narrator.say('he-gift');
}
