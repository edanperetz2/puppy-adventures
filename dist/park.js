import { applyHebrewText } from './hebrew-display.js';
import { art, pup, uiIcon } from './art.js';
import { CLIPS } from './content.js';
import { stickerDefinition } from './stickers.js';
import { parkVisit, discoveries, reveal } from './park-world.js';
import { escapeHtml as esc } from './profiles.js';
const names={tree:'עֵץ',flower:'פֶּרַח',bench:'סַפְסָל',ball:'כַּדּוּר',pond:'בְּרֵכָה',house:'בַּיִת',flag:'דֶּגֶל',slide:'מַגְלֵשָׁה',picnic:'פִּיקְנִיק',rainbow:'קֶשֶׁת',rocket:'חֲלָלִית',sign:'שֶׁלֶט'};
const parkSvg=body=>`<svg viewBox="0 0 120 120" aria-hidden="true">${body}</svg>`;
const decorations={
 bench:parkSvg('<ellipse cx="60" cy="103" rx="47" ry="6" fill="#84945f" opacity=".2"/><path d="M26 71V100M94 71V100" stroke="#818b82" stroke-width="9" stroke-linecap="round"/><rect x="18" y="33" width="84" height="17" rx="5" fill="#d6a971"/><rect x="18" y="54" width="84" height="15" rx="4" fill="#bf8e57"/><rect x="13" y="73" width="94" height="12" rx="5" fill="#e2b986"/>'),
 slide:parkSvg('<path d="M31 100V29H60" fill="none" stroke="#a286bc" stroke-width="10" stroke-linecap="round"/><path d="M20 95L31 29M20 72H38M24 52H38" fill="none" stroke="#d8c5e6" stroke-width="6"/><path d="M58 29C58 63 75 86 101 94" fill="none" stroke="#65b6b1" stroke-width="19" stroke-linecap="round"/><path d="M58 29C58 63 75 86 101 94" fill="none" stroke="#a9d8c7" stroke-width="8" stroke-linecap="round"/><path d="M41 29L51 13L65 29Z" fill="#e8b05f"/>'),
 picnic:parkSvg('<path d="M20 59L29 101H91L100 59Z" fill="#d2a068"/><path d="M35 59C35 17 85 17 85 59" fill="none" stroke="#ac7d50" stroke-width="9"/><path d="M28 72H94M31 85H91M43 61L47 99M65 61V100M83 61L79 100" stroke="#edc592" stroke-width="4"/><path d="M20 57H101L88 73L72 57L59 74L45 58L30 76Z" fill="#edb0a5"/><path d="M40 56L48 67M64 56L72 67M85 56L93 64" stroke="#fff5e5" stroke-width="5"/>'),
 flag:parkSvg('<ellipse cx="60" cy="106" rx="30" ry="5" fill="#87976b" opacity=".2"/><path d="M42 102V15" stroke="#b69870" stroke-width="7" stroke-linecap="round"/><path d="M46 20Q66 7 80 20T105 20V59Q86 71 73 58T46 59Z" fill="#ad94cb"/><path d="M69 27L72 35L81 36L74 42L76 51L69 46L61 51L63 42L57 36L66 35Z" fill="#ffecbb"/>'),
};
export function parkArt(type,name=''){
  if(type==='sign')return `<span class="park-sign"><b>הַפָּארְק שֶׁל<br>${esc(name)}</b></span>`;
  if(decorations[type])return decorations[type];
  if(type==='pond')return '<span class="park-pond" aria-hidden="true">≈</span>';
  return art(type);
}
const modes = { play:['מְגַלּוֹת','star'], build:['בּוֹנוֹת','house'], cards:['גְּלוּיוֹת','gift'] };
const label = word => CLIPS['he-'+word].text;
const glitter = '<span class="park-glitter" aria-hidden="true">✦ ✧ ✦ ✧ ✦</span>';

function stage(type, found, name) {
  const trio = discoveries[type], seen = found[type] || [];
  const done = seen.length === trio.length, last = seen.at(-1);
  const prompt = !seen.length ? 'גְּעִי בַּקִּשּׁוּט וְגַלִּי מִי מִסְתַּתֵּר!' :
    done ? 'גִּלִּית אֶת כָּל הַהַפְתָּעוֹת!' : label(trio[last]) + ' · מָה עוֹד מִסְתַּתֵּר?';
  return `<section class="park-visit">
    <div class="park-vista" data-place="${type}">
      <button class="park-featured" data-p="find" aria-label="${names[type]} · ${done?'שׁוּב':'גִּלּוּי הַפְתָּעָה'}">${parkArt(type,name)}</button>
      ${trio.map((id,i)=>{
        const open = seen.includes(i);
        return `<button data-p="spot" data-index="${i}" class="park-spot ${open?'found':''} ${i===last?'newest':''}"
          aria-label="${open ? label(id) : 'הַפְתָּעָה '+(i+1)}">${open ? art(id) : '？'}</button>`;
      }).join('')}
      <div class="park-host">${pup(done?'luli':'tofi')}</div>${done?glitter:''}
    </div>
    <div class="park-clue">
      <button data-action="replay" aria-label="${last == null ? 'שִׁמְעִי שׁוּב' : 'שִׁמְעִי שׁוּב · '+label(trio[last])}">${uiIcon('sound')}</button>
      <span role="status">${prompt}</span>
      ${done?`<button data-p="again">${uiIcon('again')} שׁוּב</button>`:`<b dir="ltr">${seen.length} / 3</b>`}</div>
  </section>`;
}

function postcards(visit, index) {
  const {cards,count,previous,next} = visit;
  const card = cards[index];
  return `<section class="park-book" aria-label="גְּלוּיוֹת מֵהַפָּארְק">
    ${card ? `<div class="park-postcard" data-sky="${index%4}">
      ${glitter}<div class="park-stamp">${art('star')}<strong>${card.n}</strong></div>
      <button data-action="sticker-play" data-sticker="${card.id}" aria-label="לְשַׂחֵק עִם הַמַּדְבֵּקָה · ${stickerDefinition(card.id).name}">${art(card.id)}</button>
      ${pup(['tofi','bobi','luli'][index%3])}
      <strong>${stickerDefinition(card.id).name}</strong>
    </div>
    <div class="park-pages">
      <button data-p="prev" ${!index?'disabled':''}>לַקּוֹדֶמֶת</button>
      <span dir="ltr" role="status">${index+1} / ${cards.length}</span>
      <button data-p="next" ${index===cards.length-1?'disabled':''}>לַבָּאָה</button>
    </div>
    <p>גְּעִי בַּמַּדְבֵּקָה כְּדֵי לְשַׂחֵק אִתָּהּ.</p>` :
      `<div class="park-empty">${art('gift')}<strong>הַגְּלוּיָה הָרִאשׁוֹנָה מְחַכָּה לַמַּדְבֵּקָה הָרִאשׁוֹנָה!</strong></div>`}
    ${next ? `<div class="park-next"><strong>${next-count===1?'עוֹד מַדְבֵּקָה אַחַת':'עוֹד '+(next-count)+' מַדְבֵּקוֹת'} לַגְּלוּיָה הַבָּאָה</strong>
      <progress value="${count-previous}" max="${next-previous}" aria-label="הַדֶּרֶךְ לַגְּלוּיָה הַבָּאָה"></progress>
      <span dir="ltr">${count} / ${next}</span></div>` : '<strong>הָאַלְבּוֹם מָלֵא! כָּל הַגְּלוּיוֹת כָּאן.</strong>'}
  </section>`;
}

function garden(layout, name, canUndo, selected) {
  return `<p class="park-instruction">בַּחֲרִי קִשּׁוּט וּגְעִי בַּדֶּשֶׁא כְּדֵי לָשִׂים אוֹ לְהַחְלִיף.</p>
    <div class="puppy-park" role="group" aria-label="הפארק שלי · ארבעים מקומות לבנייה">
      <div class="park-sky"></div><div class="park-grid" dir="ltr">${Array.from({length:40},(_,cell)=>{
        const type=layout[cell]?.type;
        return `<button data-p="cell" data-cell="${cell}" aria-label="מקום ${cell+1} · ${type?names[type]:'פנוי'}">${type?parkArt(type,name):'<span>+</span>'}</button>`;
      }).join('')}</div>
      <div class="park-friends">${pup('luli')}${pup('bobi')}${pup('tofi')}</div>
    </div>
    <div class="park-tools">
      <button data-p="select" data-type="" aria-pressed="${selected===''}">מְפַנּוֹת מָקוֹם</button>
      <button data-p="undo" ${canUndo?'':'disabled'}>${uiIcon('again')} בִּטּוּל צַעַד</button>
    </div>`;
}

function saveLabel(learner) {
  if (learner.storageFailed) return 'הַשְּׁמִירָה לֹא הֻשְׁלְמָה';
  if (!learner.getCode()) return 'הַפָּארְק שָׁמוּר בַּמַּכְשִׁיר הַזֶּה';
  if (learner.pending) return 'הַשִּׁנּוּיִים שְׁמוּרִים בַּמַּכְשִׁיר · מְחַכִּים לְחִבּוּר';
  return learner.status==='synced'?'הַפָּארְק שָׁמוּר בָּאַלְבּוֹם הַמְּשֻׁתָּף':'הַפָּארְק שָׁמוּר בַּמַּכְשִׁיר';
}

export function mountPark(root,{learner,stickers,name,speak,onHome,nikud=true}) {
  const events=new AbortController();
  let visit=parkVisit(stickers(),learner.park), mode='play', found={}, selected=visit.order[0];
  let undo=null, cardIndex=visit.cards.length-1;
  const canUndo = () => undo && learner.park[undo.cell]?.nonce === undo.nonce;
  const render=(focus)=>{
    const active = root.contains(document.activeElement) ? document.activeElement.dataset : null;
    const scroll = root.querySelector('.park-tray')?.scrollLeft || 0;
    const {available,count,order}=visit;
    const build = mode==='build';
    const choices = build ? Object.keys(names) : order;
    const controls = mode==='cards' ? '' : `<div class="park-picker ${build?'park-tray':'park-choices'}" role="group" aria-label="קישוטים לבחירה">
      ${choices.map(type=>{
        const unlocked=available.includes(type), left=(Object.keys(names).indexOf(type)-2)*3-count;
        const complete=!build&&found[type]?.length===3;
        return `<button data-p="select" data-type="${type}" aria-pressed="${selected===type}" ${unlocked?'':'disabled'}>
          <i>${parkArt(type,name)}</i><span>${names[type]}</span>
          ${unlocked?complete?'<b aria-label="גילית הכול">✓</b>':'':`<small>+${left}</small>`}</button>`;
      }).join('')}</div>`;
    root.innerHTML=`<div class="park-bar"><button data-p="home" aria-label="לְבֵית הַחֲבֵרִים">${uiIcon('home')}</button>
        <h1 tabindex="-1">הַפָּארְק שֶׁל <bdi>${esc(name)}</bdi></h1>
        <button data-action="album" aria-label="המדבקות שלי · ${count}">${uiIcon('album')} ${count}</button></div>
      <nav class="park-nav" aria-label="בַּפָּארְק">${Object.entries(modes).map(([key,[text,picture]])=>
        `<button data-p="mode" data-mode="${key}" aria-pressed="${key===mode}">${art(picture)} ${text}</button>`).join('')}</nav>
      ${build ? garden(learner.park,name,canUndo(),selected) : mode==='cards' ? postcards(visit,cardIndex) : stage(selected,found,name)}
      ${controls}
      <p class="park-foot">${build ? saveLabel(learner) : mode==='play' ?
        'כָּל קִשּׁוּט מַחְבִּיא שָׁלוֹשׁ הַפְתָּעוֹת. בְּכָל בִּקּוּר נְגַלֶּה אוֹתָן מֵחָדָשׁ.' :
        'הַמַּדְבֵּקוֹת נִשְׁאָרוֹת תָּמִיד בָּאַלְבּוֹם.'}</p>
      ${available.length<choices.length&&mode!=='cards' ? '<p class="park-foot">הַמִּסְפָּר מַרְאֶה כַּמָּה מַדְבֵּקוֹת עוֹד צָרִיךְ לְקִשּׁוּט חָדָשׁ.</p>':''}`;
    applyHebrewText(root, nikud);
    const tray=root.querySelector('.park-tray');
    if (tray) tray.scrollLeft=scroll;
    const target=focus || active;
    if (target?.p) {
      const button=[...root.querySelectorAll('[data-p]:enabled')].find(el=>
        Object.entries(target).every(([k,v])=>el.dataset[k]===v));
      (button || root.querySelector('[data-p=mode][aria-pressed=true]')).focus({ preventScroll:true });
    }
  };
  const refresh=()=>{
    const next=parkVisit(stickers(),learner.park);
    if (cardIndex===visit.cards.length-1 || cardIndex>=next.cards.length) cardIndex=next.cards.length-1;
    visit=next;
    if (selected && !visit.available.includes(selected)) selected=visit.order[0];
    render();
  };
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-p]');
    if (!button || button.disabled) return;
    const {p, type, cell, index} = button.dataset;
    if (p==='home') return onHome();
    if (p==='mode') {
      mode=button.dataset.mode;
      if (!selected) selected=visit.order[0];
      if (mode==='build') speak('journey-park-place');
    }
    if (p==='select' && (visit.available.includes(type) || mode==='build'&&!type)) {
      selected=type;
      if (mode==='play'&&CLIPS['he-'+type]) speak('he-'+type);
    }
    if (mode==='play' && ['find','again','spot'].includes(p)) {
      if (p==='again' || (p==='find' && found[selected]?.length===3)) {
        found={...found,[selected]:[]};
        return render({p:'find'});
      }
      const spot=p==='spot'?Number(index):undefined;
      found=reveal(found,selected,spot);
      speak('he-'+discoveries[selected][spot ?? found[selected].at(-1)]);
    }
    if (mode==='cards') {
      if (p==='prev' && cardIndex>0) cardIndex--;
      if (p==='next' && cardIndex<visit.cards.length-1) cardIndex++;
    }
    if (mode==='build' && p==='cell') {
      const previous=learner.park[cell]?.type || '';
      if (previous===selected) return;
      const nonce=learner.decorate(Number(cell),selected);
      undo={cell, previous, nonce};
    }
    if (mode==='build' && p==='undo' && canUndo()) {
      const last=undo;
      undo=null;
      learner.decorate(Number(last.cell), last.previous);
      return render({p:'cell',cell:last.cell});
    }
    render();
  },{signal:events.signal});
  render();
  // The first play on a direct link may need a gesture. Keep the targets
  // in place and let the child request the greeting or latest word again.
  speak('journey-park-intro', {quietFailure:true});
  function replay() {
    const last = found[selected]?.at(-1);
    if (last != null) return speak('he-'+discoveries[selected][last]);
    return speak(CLIPS['he-'+selected] ? 'he-'+selected : 'journey-park-intro');
  }
  return {update:refresh,replay,destroy:()=>events.abort()};
}
