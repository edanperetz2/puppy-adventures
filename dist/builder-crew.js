import { bobFigure } from './builder-art.js';
import { machine, wendyFigure } from './crew-art.js';
import { hebrewText } from './hebrew-display.js';
import { uiIcon } from './art.js';

// The helper belongs to the question, even while the next piece of the house
// is being installed. No extra state needs to go in the saved round.
export const crew = [
  { id:'scoop', name:'Scoop', color:'yellow', action:'מֵרִים אֶת הַכַּף' },
  { id:'muck', name:'Muck', color:'red', action:'פּוֹרֵק קְרָשִׁים' },
  { id:'lofty', name:'Lofty', color:'blue', action:'מֵרִים אֶת הַוָּו' },
  { id:'roley', name:'Roley', color:'green', action:'מְיַשֵּׁר אֶת הַשְּׁבִיל' },
  { id:'dizzy', name:'Dizzy', color:'orange', action:'מְסוֹבֶבֶת אֶת הַתֹּף' },
  { id:'scrambler', name:'Scrambler', color:'blue', action:'נוֹסֵעַ לַמְּלוּנָה' },
];

export function crewButton(index) {
  const {id,name}=crew[index];
  return `<button type="button" class="crew-call" data-action="builder-crew" data-machine="${id}"
    aria-label="לְשַׂחֵק עִם ${name} וְהַצֶּוֶת שֶׁל בּוֹב" aria-haspopup="dialog">
    ${machine(id,'job')}<span dir="rtl">הַצֶּוֶת ${uiIcon('arrow')}</span>
  </button>`;
}

// Bob is also on the work site underneath the dialog.
const foreman=bobFigure.replaceAll('id="bob-', 'id="crew-bob-').replaceAll('url(#bob-', 'url(#crew-bob-');

export function crewView() {
  return `<div class="crew-land">
    <h2 id="crew-title">הַצֶּוֶת שֶׁל בּוֹב</h2>
    <button type="button" class="crew-close" data-crew-close aria-label="סְגִירָה" autofocus>${uiIcon('close')}</button>
    ${foreman}${wendyFigure}
    <button type="button" data-crew-replay></button>
  </div>
  <div class="crew-caption" role="status" aria-atomic="true"></div>
  <div class="crew-choices" role="group" aria-label="בַּחֲרִי מְכוֹנָה">
    ${crew.map(({id,name})=>`<button type="button" data-crew-pick="${id}" lang="en">
      ${machine(id,'pick')}${name}${uiIcon('check')}
    </button>`).join('')}
  </div>
  <button type="button" class="crew-back" data-crew-close>חֲזָרָה לַבְּנִיָּה ${uiIcon('arrow')}</button>`;
}

let dismiss;
export function closeCrew() {
  dismiss?.();
}

// The only game service used here is the narrator. Exploring or replaying
// a machine can never answer a question, use a hint or award a sticker.
export function openCrew(opener,nikud,narrator) {
  const initial=crew.find(member=>member.id===opener.dataset.machine);
  if (!initial || dismiss) return;
  const dialog=document.createElement('dialog');
  dialog.className='builder-crew';
  dialog.dir='rtl';
  dialog.lang='he';
  dialog.setAttribute('aria-labelledby','crew-title');
  dialog.innerHTML=hebrewText(crewView(),nikud);
  const choices=dialog.querySelectorAll('[data-crew-pick]');
  const replay=dialog.querySelector('[data-crew-replay]');
  const caption=dialog.querySelector('.crew-caption');
  let current=initial;

  function play(member) {
    current=member;
    const {id,name,color,action}=member;
    for (const button of choices) button.setAttribute('aria-pressed',String(button.dataset.crewPick===id));
    replay.setAttribute('aria-label',hebrewText(`שׁוּב עִם ${name}`,nikud));
    replay.innerHTML=machine(id,'play')+uiIcon('again');
    caption.innerHTML=`<strong><bdi lang="en">${name}</bdi> ${hebrewText(action,nikud)}</strong>
      <span class="crew-color ${color}" dir="ltr" lang="en">${color}</span>`;
    void narrator.say('en-'+color);
  }
  dismiss=()=>{
    dismiss=null;
    narrator.stop();
    dialog.close();
    dialog.remove();
    if (opener.isConnected) opener.focus({preventScroll:true});
  };
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeCrew();});
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (button?.hasAttribute('data-crew-close')) return closeCrew();
    if (button===replay) return play(current);
    const picked=crew.find(member=>member.id===button?.dataset.crewPick);
    if (picked) play(picked);
  });
  document.body.append(dialog);
  dialog.showModal();
  play(initial);
}
