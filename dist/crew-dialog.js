import { hebrewText } from './hebrew-display.js';
import { uiIcon } from './art.js';

export function crewDialog({crew,machine,title,choose,back,scenery}) {
  return `<div class="crew-land">
    <h2 id="crew-title">${title}</h2>
    <button type="button" class="crew-close" data-crew-close aria-label="סְגִירָה" autofocus>${uiIcon('close')}</button>
    ${scenery}
    <button type="button" data-crew-replay></button>
  </div>
  <div class="crew-caption" role="status" aria-atomic="true"></div>
  <div class="crew-choices" role="group" aria-label="${choose}">
    ${crew.map(({id,name})=>`<button type="button" data-crew-pick="${id}" lang="en">
      ${machine(id,'pick')}${name}${uiIcon('check')}
    </button>`).join('')}
  </div>
  <button type="button" class="crew-back" data-crew-close>${back} ${uiIcon('arrow')}</button>`;
}

let dismiss;
export function closeCrew() {
  dismiss?.();
}

// The only game service used here is the narrator. Exploring or replaying
// a machine can never answer a question, use a hint or award a sticker.
export function showCrew(opener,nikud,narrator,options) {
  const {crew,machine,theme}=options;
  const initial=crew.find(member=>member.id===opener.dataset.machine);
  if (!initial || dismiss) return;
  const dialog=document.createElement('dialog');
  dialog.className='builder-crew';
  if(theme)dialog.classList.add(theme);
  dialog.dir='rtl';
  dialog.lang='he';
  dialog.setAttribute('aria-labelledby','crew-title');
  dialog.innerHTML=hebrewText(crewDialog(options),nikud);
  const choices=dialog.querySelectorAll('[data-crew-pick]');
  const replay=dialog.querySelector('[data-crew-replay]');
  const caption=dialog.querySelector('.crew-caption');
  let current=initial;

  function play(member) {
    current=member;
    const {id,name,color,action,secondColor}=member;
    const colors=secondColor?[color,secondColor]:[color];
    for (const button of choices) button.setAttribute('aria-pressed',String(button.dataset.crewPick===id));
    replay.setAttribute('aria-label',hebrewText(`שׁוּב עִם ${name}`,nikud));
    replay.innerHTML=machine(id,'play')+uiIcon('again');
    caption.innerHTML=`<strong><bdi lang="en">${name}</bdi> ${hebrewText(action,nikud)}</strong>
      ${colors.map(c=>`<span class="crew-color ${c}" dir="ltr" lang="en">${c}</span>`).join('')}`;
    void narrator.say(colors.map(c=>'en-'+c));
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
