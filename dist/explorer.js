import { art, uiIcon, pup } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { CATALOG } from './activity-catalog.js';
import { shuffle } from './answer-order.js';

// Keep a separate deck for each kind of surprise. Previews never start a
// lesson, change the active draft, or count as an exposure.
const decks={
  mix:['מְעֹרָב','flight','bob','train-animals','story-treasure-map','numbers-add','english-listening','reading-short','train-signs','neta','train-lights','story-grandma-letter','basket'],
  words:['מִלִּים','english-word-pictures','verbs','reading-short','train-signs','english-listening','hebrew-words','workshop-1','reading-colors','english-picture-words','train-animals'],
  math:['חֶשְׁבּוֹן','numbers-count','train-lights','numbers-add','numbers-left','bridge','picnic-addition','neta','fruit'],
  stories:['סִפּוּרִים',...Object.keys(CATALOG).filter(id=>id.startsWith('story-'))],
};
export function discoveryDeck(random=Math.random) {
  const bags=new Map();
  let previous;
  return category=>{
    if(!Object.hasOwn(decks,category))return null;
    const bag=bags.get(category)||[];
    if(!bag.length)bag.push(...shuffle(decks[category].slice(1),random));
    if(bag.length>1 && bag.at(-1)===previous)bag.unshift(bag.pop());
    bags.set(category,bag);
    previous=bag.pop();
    return CATALOG[previous];
  };
}

const pack=`<svg viewBox="0 0 80 78" aria-hidden="true" stroke="#40296a" stroke-width="3" stroke-linejoin="round">
  <rect x="29" y="5" width="22" height="16" rx="7" fill="#ff9655"/><rect x="6" y="39" width="68" height="28" rx="9" fill="#7554cd"/>
  <path fill="#8158ef" d="M13 33Q13 13 34 13H46Q67 13 67 33V65Q67 73 56 73H24Q13 73 13 64Z"/>
  <path fill="#bf97ff" d="M13 40Q9 13 35 13H45Q70 13 67 40Q42 51 13 40Z"/>
  <rect x="20" y="46" width="40" height="22" rx="7" fill="#ff9953"/>
  <path stroke="#fff2bd" stroke-width="3" stroke-linecap="round" d="M26 53h28M50 54v5M21 28Q22 20 33 20"/>
  <path fill="#ffde4c" d="M40 23 45 31 54 33 47 40 48 49 40 44 32 49 33 40 26 33 35 31Z"/>
</svg>`;
const surprise=`<svg viewBox="0 0 80 78" aria-hidden="true" stroke="#813552" stroke-width="3" stroke-linejoin="round">
  <path fill="#ff7666" d="M12 33H68V64Q68 72 60 72H20Q12 72 12 64Z"/>
  <path fill="#ffce3c" d="M33 37H47V72H33Z"/>
  <g transform="rotate(-10 42 26)">
    <path fill="#ffd940" d="M40 28Q6 27 20 10Q34 1 40 24Q49 0 63 10Q76 26 40 28Z"/>
    <rect x="7" y="25" width="66" height="15" rx="5" fill="#ff9184"/><path fill="#ffeb85" d="M32 25H48V40H32Z"/>
    <path d="M14 31H25" stroke="white" stroke-linecap="round"/>
  </g>
  <circle cx="40" cy="55" r="14" fill="#fff9d9"/>
  <path d="M35 51C36 44 49 46 44 52L40 56M40 61v1" fill="none" stroke-width="4" stroke-linecap="round"/>
</svg>`;
const draw=discoveryDeck();

export function explorerBar(count,nikud,extra='') {
  return hebrewText(`<nav class="explorer-bar" aria-label="בְּחִירַת מִשְׂחָק">
    <button type="button" data-action="backpack" aria-haspopup="dialog">${pack}
      <span>הַתִּיק שֶׁלִּי</span>${count?`<b>${count}</b>`:''}</button>
    <button type="button" data-action="surprise" aria-haspopup="dialog">${surprise}<span>הַפְתָּעָה</span></button>
    ${extra}
  </nav>`,nikud);
}

function picture(icon) {
  return icon==='helmet'?art('hammer'):art(icon||'star');
}

export function trailCards(entries) {
  return entries.map(({activity,reason,length,step},i)=>`<li>
    <button type="button" class="trail-resume" data-trail="${i}">
      <span class="trail-picture">${picture(activity.icon)}</span>
      <span><strong>${activity.he[0]}</strong><small>${reason}</small>
        ${length?`<span class="trail-dots" aria-hidden="true">${Array.from({length},(_,j)=>`<i class="${j<step?'filled':j===step?'now':''}"></i>`).join('')}</span>`:''}
      </span>${uiIcon('arrow')}
    </button>
    ${activity.intro?`<button type="button" class="trail-hear" data-hear="${i}" aria-label="לִשְׁמֹעַ · ${activity.he[0]}" aria-pressed="false">${uiIcon('sound')}</button>`:''}
  </li>`).join('');
}

export function openExplorer({trigger,entries,launch,resume,listen,silence,nikud}) {
  const text=s=>hebrewText(s,nikud);
  const bag=trigger.dataset.action==='backpack';
  const sheet=document.createElement('dialog');
  sheet.className='explorer-dialog';
  sheet.setAttribute('aria-labelledby','trail-title');
  const title=bag?'הַתִּיק שֶׁלִּי':'מַה יֵּצֵא לָנוּ?';
  const sub=bag?(entries.length?'מֵאֵיפֹה נַמְשִׁיךְ?':'כָּאן יְחַכּוּ לָךְ מִשְׂחָקִים שֶׁהִתְחַלְתְּ.'):'בַּחֲרִי נוֹשֵׂא וְגַלִּי מִשְׂחָק.';
  const list=bag && entries.length;
  sheet.innerHTML=text(`<div class="trail-top">${bag?pack:surprise}
    <div><h2 id="trail-title">${title}</h2><p>${sub}</p></div>
    <button type="button" data-dismiss aria-label="סְגִירָה" autofocus>${uiIcon('close')}</button></div>
    ${list?`<ul class="trail-list">${trailCards(entries)}</ul>`:
    `<div class="trail-filters">${Object.entries(decks).map(([key,[label]])=>`<button type="button" data-deck="${key}">${label}</button>`).join('')}</div>
       <div class="trail-result" aria-live="polite"></div>`}
    <p class="trail-notice" role="status"></p>`);
  const notice=sheet.querySelector('.trail-notice');
  let category,card,playing;
  function stop() {
    playing?.setAttribute('aria-pressed','false');
    playing=null;
    silence();
    notice.textContent='';
  }
  function deal(key) {
    stop();
    category=key;
    card=draw(key);
    for(const b of sheet.querySelectorAll('[data-deck]'))b.setAttribute('aria-pressed',String(b.dataset.deck===category));
    sheet.querySelector('.trail-result').innerHTML=text(`<div class="trail-scene">
      ${pup('luli')}<span>${picture(card.icon)}</span>
      <button type="button" data-hear="sample" class="trail-hear" aria-pressed="false" aria-label="לִשְׁמֹעַ דֻּגְמָה">${uiIcon('sound')}</button>
      </div><h3>${card.he[0]}</h3><p>${card.he[1]}</p>
      <div class="trail-go"><button type="button" data-begin>נְשַׂחֵק ${uiIcon('arrow')}</button>
      <button type="button" data-swap>${uiIcon('again')} עוֹד הַפְתָּעָה</button></div>`);
  }
  function close() {
    stop();sheet.close();sheet.remove();
    window.removeEventListener('popstate',close);
    trigger.focus({preventScroll:true});
  }
  if(!list)deal('mix');
  sheet.addEventListener('cancel',e=>{e.preventDefault();close();});
  window.addEventListener('popstate',close);
  sheet.addEventListener('click',async e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-dismiss'))return close();
    if(b.hasAttribute('data-swap')){
      deal(category);
      sheet.querySelector('[data-swap]').focus({preventScroll:true});
    } else if(b.dataset.deck)deal(b.dataset.deck);
    else if(b.hasAttribute('data-begin')){close();launch(card);}
    else if(b.hasAttribute('data-trail')){close();resume(entries[b.dataset.trail].draft);}
    else if(b.dataset.hear){
      if(playing===b)return stop();
      stop();playing=b;
      b.setAttribute('aria-pressed','true');
      const ok=await listen((card||entries[b.dataset.hear].activity).intro);
      if(playing!==b)return;
      stop();
      if(!ok)notice.textContent=text('הַקּוֹל לֹא נִשְׁמַע. אֶפְשָׁר לְנַסּוֹת שׁוּב.');
    }
  });
  document.body.append(sheet);sheet.showModal();
}
