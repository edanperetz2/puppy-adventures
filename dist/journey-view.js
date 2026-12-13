import { applyHebrewText } from './hebrew-display.js';
import { art, pup, uiIcon } from './art.js';
import { WORDS, ANIMALS, COLORS } from './content.js?v=2.2.0-voices';
import { JOURNEYS, PHONICS, STORY_RELATIONS, journeyQuestions, soundExample } from './journey.js?v=2.2.5-practice';
import { adventurePhase } from './adventure.js?v=2.2.2-six';
import { escapeHtml as esc } from './profiles.js?v=2.2.0-voices';
import { chunkClip, GIVING_CLIPS } from './journey-audio.js?v=2.2.0-voices';
import { journeyReadingText } from './journey-content.js';
import { englishPictureView } from './english-picture-view.js';
import { dropTargetAt } from './drag.js';
import { STORY_CHOICES, validStoryChoice } from './story-choices.js';
import { placementPicture, scenery, storyBookmark, storyTray, startEnding, storyEnding } from './living-stories.js';
import { letterScene, stampTray, toggleLetter } from './grandma-letter.js';

const color = id => COLORS.find(c=>c.id===id)?.hex || '#7baebc';
export function pairPicture(pair) {
  const paint=color(pair.color);
  if(pair.object==='ball')return `<svg viewBox="0 0 200 160" aria-hidden="true"><circle cx="100" cy="80" r="64" fill="${paint}" stroke="#8a98a7" stroke-width="2"/><path d="M49 43Q100 90 151 43M40 108Q100 75 148 116" fill="none" stroke="white" stroke-opacity=".65" stroke-width="9"/><path d="M64 52L78 42" stroke="white" stroke-width="10" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 200 160" aria-hidden="true"><path d="M22 79L48 73L68 40H130L154 73L179 86V118H22Z" fill="${paint}"/><path d="M72 48H94V73H57ZM104 48H127L143 73H104Z" fill="#e5f8ff"/><circle cx="57" cy="119" r="19" fill="#354558"/><circle cx="149" cy="119" r="19" fill="#354558"/><circle cx="57" cy="119" r="8" fill="#fff"/><circle cx="149" cy="119" r="8" fill="#fff"/></svg>`;
}
export function learningPicture(id) {
  if(COLORS.some(c=>c.id===id))return `<span class="journey-color" style="--paint:${color(id)}"></span>`;
  return art(id);
}
// Pointer events cover touch, pen and mouse. Every drop also has a tap button.
export function mountDrops(root, selector, targetSelector, onDrop, signal, onDrag) {
  let dragging=null,ghost=null,moved=false,start=null;
  const clear=()=>{if(ghost){ghost.remove();onDrag?.(false);}ghost=null;dragging=null;start=null;};
  root.addEventListener('pointerdown',e=>{
    const source=e.target.closest(selector);if(!source||source.disabled||e.button!==0)return;
    dragging=source;start={x:e.clientX,y:e.clientY};moved=false;source.setPointerCapture(e.pointerId);
  },{signal});
  root.addEventListener('pointermove',e=>{
    if(!dragging)return;if(!moved&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<8)return;
    e.preventDefault();moved=true;
    if(!ghost){ghost=dragging.cloneNode(true);ghost.classList.add('drag-ghost');ghost.removeAttribute('id');ghost.setAttribute('aria-hidden','true');document.body.append(ghost);onDrag?.(true);}
    ghost.style.left=`${e.clientX}px`;ghost.style.top=`${e.clientY}px`;
  },{signal});
  root.addEventListener('pointerup',e=>{
    if(!dragging)return;const source=dragging;
    if (moved) {
      const target = dropTargetAt(root.querySelectorAll(targetSelector), e.clientX, e.clientY);
      source.dataset.suppressClick = 'yes';
      setTimeout(() => delete source.dataset.suppressClick, 0);
      if (target) onDrop(source, target);
    }
    clear();
  },{signal});
  root.addEventListener('pointercancel',clear,{signal});signal.addEventListener('abort',clear,{once:true});
}

function storyMemory(questions,index,resolved){
  const state={props:[],placements:{},groups:{}};
  for(const { page: p } of questions.slice(0,index+(resolved?1:0))){
    if(p.task==='place'){state.placements[p.target]=p.relation;delete state.groups[p.target];}
    else if(p.task==='count')state.groups[p.target]=p.count;
    else if(['read','choose','english'].includes(p.task)&&!['table','tree','red','blue'].includes(p.target)){
      if(p.target.startsWith('color-ball')){delete state.groups.ball;state.props=state.props.filter(id=>!id.includes('ball'));}
      if(!state.props.includes(p.target))state.props.push(p.target);
    }
  }
  return state;
}
// Keep the last three discoveries in reading scenes. A count or placement
// gets the stage to itself, with no stray objects to count or drag.
function discoveries(questions, index, done) {
  const seen = questions.slice(0, index + Number(Boolean(done))).map(task => task.page.target);
  const recent = [...new Set(seen.reverse())].slice(0, 3);
  return recent.length ? `<div class="tale-discoveries" aria-hidden="true">${recent.map(id =>
    `<span>${learningPicture(id)}</span>`).join('')}</div>` : '';
}

export function mountJourney(root,{plan,nikud=true,speak,playInstrument,onSave,onObservation,onComplete,onHome}) {
  const events=new AbortController(), questions=journeyQuestions(plan);let message='',celebrating=false;
  let ending = startEnding(), moves;
  const q=()=>questions[plan.index],s=()=>plan.state;
  const hebrew = text => journeyReadingText(text, nikud);
  const phase = () => adventurePhase(plan.index, questions.length);
  const atEnd = () => plan.index === questions.length - 1;
  const say=(keys,explicit=false)=>speak(keys,explicit);
  function persist(interacted = true) {
    if (interacted) { plan.started = true; plan.at = Date.now(); }
    onSave(plan);
  }
  function help(interacted = true) {
    if (!plan.helped.includes(plan.index)) plan.helped.push(plan.index);
    if (interacted) persist();
  }
  function prepare(interacted = false) {
    const task = q();
    if (task.kind === 'story' && task.page.english) say([task.prompt, `en-${task.page.english}`]);
    onObservation({ item: task.key, domain: JOURNEYS[plan.mode].domain, exposure: true }, 'seen');
    if (task.model || (task.kind === 'story' && phase() === 'warmup')) help(false);
    plan.state = { chosen: [], tokens: [], quantity: 0, attempted: [], ...plan.state };
    if (task.tiles) {
      plan.state.chosen = [...new Set(plan.state.chosen.filter(id => task.tiles.some(tile => tile.id === id)))].slice(0, task.pieces.length);
    }
    plan.state.tokens = plan.state.tokens.filter(n => n < (task.page?.count || task.total || 100));
    if (task.operation === 'takeaway') plan.state.tokens = plan.state.tokens.slice(0, task.known);
    plan.state.quantity = Math.min(plan.state.quantity, task.operation === 'tens' ? 100 : plan.max);
    persist(interacted);
  }
  function replay(explicit = false, opening = false) {
    const task = q();
    const clips = opening ? ['good-luck'] : [];
    if (task.operation === 'takeaway') {
      const toGive = task.known - s().tokens.length;
      clips.push(toGive > 0 ? GIVING_CLIPS[toGive] : 'journey-apples-left');
    } else if (task.kind === 'english-picture' && task.level === 'picture-words') {
      clips.push(task.prompt);
      if (s().showModel) clips.push(task.clip);
    } else if (task.readPicture) {
      clips.push(task.prompt);
      if (s().showModel) clips.push(task.clip);
    } else if (task.kind === 'story') {
      help(explicit && !s().resolved);
      clips.push(task.prompt.replace(/-prompt$/, ''), task.prompt);
      if (task.page.english) clips.push(`en-${task.page.english}`);
    } else if (task.kind === 'context' && (s().showModel || s().resolved)) {
      clips.push(`journey-context-${task.word.id}`);
    } else {
      clips.push(task.kind === 'blend' ? 'listen' : task.prompt, ...(task.extraClips || []));
      if (task.kind !== 'context') {
        if (task.clip) clips.push(task.clip);
        else if (task.word) clips.push(`he-${task.word.id}`);
      }
    }
    say(clips, explicit);
  }
  function resolved(){
    if(s().resolved)return;s().resolved=true;
    if(!plan.observed.includes(plan.index)){plan.observed.push(plan.index);onObservation({item:q().key,domain:JOURNEYS[plan.mode].domain},plan.helped.includes(plan.index)?'helped':'independent');}
    message='כָּל הַכָּבוֹד! הִצְלַחְנוּ בְּיַחַד!';persist();celebrating=true;render();say(['journey-success',...(q().kind==='context'?[`journey-context-${q().word.id}`]:q().word?.id?[`he-${q().word.id}`]:q().clip?[q().clip]:[])]);
    const optional = root.querySelector('[data-j="story-choice"][aria-pressed="true"], .tale-touch');
    (optional || root.querySelector('[data-j="next"]'))?.focus({preventScroll:false});
  }
  function retry(){help();message='נַנְסֶה שׁוּב. אֶפְשָׁר לְקַבֵּל רֶמֶז ♡';persist();render();say('try-again');}
  function workshopShowsWord(task) {
    return plan.mode === 'workshop' && task.kind !== 'context' && (task.model || s().showModel || s().resolved);
  }
  function wordView(task){
    if(task.kind==='context')return `<div class="workshop-model">${art(task.word.id)}</div><p class="journey-instruction">${hebrew('אֵיזוֹ מִלָּה מַשְׁלִימָה אֶת הַמִּשְׁפָּט?')}</p><div class="context-choices">${task.choices.map(w=>`<button data-j="answer" data-answer="${w.id}" ${s().resolved?'disabled':''}>${nikud?w.pointed:w.he}</button>`).join('')}</div>`;
    const pieces=task.pieces,selected=s().chosen||[],missing=task.kind==='missing';
    const wordAudio = workshopShowsWord(task) ? '' : `<button class="circle-button" data-j="word" aria-label="שמיעת המילה">${uiIcon('sound')}</button>`;
    return `<div class="workshop-model">${art(task.word.id)}${wordAudio}</div>
      <p class="journey-instruction">${missing?'אֵיזוֹ אוֹת חֲסֵרָה?':'נִגַּע בַּחֲלָקִים לְפִי הַסֵּדֶר. אֶפְשָׁר גַּם לִגְרֹר.'}</p>
      <div class="word-slots" dir="rtl" data-word-drop>${pieces.map((p,i)=>`<span class="word-slot ${missing&&i===task.missing?'missing-slot':''}">${missing?i===task.missing?(selected.length?task.tiles.find(t=>t.id===selected[0]).text:'?'):p:selected[i]!==undefined?task.tiles.find(t=>t.id===selected[i]).text:''}</span>`).join('')}</div>
      <div class="word-tiles" dir="rtl" role="group" aria-label="חלקי המילה">${task.tiles.map(t=>`<button data-j="tile" data-tile="${t.id}" ${selected.includes(t.id)||s().resolved?'disabled':''}>${t.text}${task.kind==='chunks'?'<span aria-hidden="true">♪</span>':''}</button>`).join('')}</div>
      <div class="journey-controls"><button class="secondary-button" data-j="undo" ${!selected.length||s().resolved?'disabled':''}>${uiIcon('again')} מְנַסִּים אַחֶרֶת</button>${!missing?`<button class="primary-button" data-j="check" ${selected.length!==pieces.length||s().resolved?'disabled':''}>בּוֹדְקִים ${uiIcon('check')}</button>`:''}</div>`;
  }
  function endingView() {
    const view = storyEnding(plan, questions, ending);
    moves = view.moves;
    return view.html;
  }
  function playEnding(move) {
    const action = moves?.get(move);
    if (!action) return;
    if (move === 'again') ending = startEnding(ending.turn + 1);
    else {
      ending.retry = !action.ok;
      if (action.ok) ending.hits.push(move);
      if (!action.ok) say('try-again');
      else if (action.sound?.startsWith('play-')) playInstrument?.(action.sound.slice(5));
      else if (action.sound) say(action.sound);
    }
    const panel = root.querySelector('.tale-play');
    if (!panel) { render(); return; }
    panel.innerHTML = endingView();
    applyHebrewText(panel, nikud);
    const target = panel.querySelector('.now, [data-move="again"]') || panel.querySelector('button:enabled');
    target?.focus({preventScroll:true});
  }
  function storyView(task){
    const p = task.page, done = s().resolved;
    const labels = { on: 'עַל הַשֻּׁלְחָן', under: 'מִתַּחַת לַשֻּׁלְחָן', beside: 'לְיַד הַשֻּׁלְחָן' };
    const dropZones = p.task === 'place' && !done
      ? `<div class="story-drop-zones" aria-hidden="true" hidden>${STORY_RELATIONS.map(relation => `<span data-drop-place="${relation}" class="story-drop ${relation}">${labels[relation]}</span>`).join('')}</div>`
      : '';
    const object = p.task === 'place' ? placementPicture(plan, p.target) : '';
    const movedObject = s().placed ? `<div class="story-placed ${p.relation}">${object}</div>` : '';
    const countObjects = p.task === 'count' ? `<div class="story-counted" style="--count-columns:${Math.min(4,p.count)}">${Array.from({length:p.count},(_,i)=>`<button data-j="count" data-token="${i}" aria-label="ספירת פריט ${i+1}" class="${s().tokens.includes(i)?'counted':''}">${learningPicture(p.target)}${s().tokens.includes(i)?`<b>${s().tokens.indexOf(i)+1}</b>`:''}</button>`).join('')}</div>` : '';
    const letter = task.story.id === 'grandma-letter';
    if (!letter && done && Object.hasOwn(STORY_CHOICES, task.story.id)) {
      if (plan.index === 0) return storyTray(plan, task.story.pup);
      if (atEnd()) return `<div class="tale-play" aria-live="polite">${endingView()}</div>`;
    }
    const table = p.task === 'place' || (!plan.index && p.target === 'table');
    const reading = !table && !countObjects;
    const scene = letter
      ? letterScene(task, plan, storyMemory(questions, plan.index, done), { countObjects, movedObject, dropZones })
      : `<div class="story-scene living-scene ${reading?'tale-reading':''} ${s().placed?'story-changed':''}">
          ${scenery(task.story.id)}${storyBookmark(plan)}
          ${['garden','picnic','lost-ball','after-rain'].includes(task.story.id) ? `<div class="story-tree">${art('tree')}</div>` : ''}
          <div class="story-pup">${pup(task.story.pup)}</div>
          ${table ? `<div class="story-table">${art('table')}</div>` : ''}
          ${reading ? discoveries(questions, plan.index, done) : ''}
          ${countObjects}${movedObject}${dropZones}
        </div>`;
    if (letter && done) return scene + (plan.index === 0 ? stampTray(task.story.stamps, plan.letterStamp) : '');
    const places = task.choices.length ? task.choices : STORY_RELATIONS;
    const answers = p.task === 'place'
      ? `<div class="story-source"><button data-j="source" aria-label="גרירת ${WORDS.find(word=>word.id===p.target)?.he||p.target} למקום המתאים" ${done?'disabled':''}>${object}</button><span>גוֹרְרִים לַמָּקוֹם. אֶפְשָׁר גַּם לִבְחֹר לְמַטָּה.</span></div>
        <div class="quantity-tools" role="group" aria-label="בחירת מקום">${places.map(relation => `<button data-j="place" data-place="${relation}" ${done?'disabled':''}>${labels[relation]}</button>`).join('')}</div>`
      : `<div class="journey-choices">${task.choices.map(id=>`<button data-j="answer" data-answer="${id}" aria-label="${p.task==='count'?id:WORDS.find(w=>w.id===id)?.he||ANIMALS.find(w=>w.id===id)?.he||COLORS.find(w=>w.id===id)?.he||id}" ${done?'disabled':''}>${p.task==='count'?`<b class="quantity-number">${id}</b>`:learningPicture(id)}</button>`).join('')}</div>`;
    return `${scene}<p class="journey-instruction">${hebrew(p.prompt)}</p>${answers}`;
  }
  function showsSoundLetter(task) {
    return task.kind === 'sound' && (task.model || s().showModel || s().resolved);
  }
  function englishView(task){
    if (task.kind === 'english-picture') return englishPictureView(task, s());
    if (task.readPicture) {
      return `<p class="journey-instruction">${hebrew('קִרְאִי אֶת הַמִּלָּה וּבַחֲרִי תְּמוּנָה.')}</p>
        <div class="journey-choices">${task.choices.map(id => `<button data-j="answer" data-answer="${id}" aria-label="${WORDS.find(w => w.id === id).he}" ${s().resolved ? 'disabled' : ''}>${learningPicture(id)}</button>`).join('')}</div>`;
    }
    if(task.kind==='sound'||task.kind==='blend') {
      const picture = task.example?.id || (task.phoneme.word === 'insect' ? 'butterfly' : task.phoneme.word);
      const exampleText = task.example?.text || task.phoneme.word.toUpperCase();
      const sound = task.kind === 'sound';
      const guided = task.model || s().showModel;
      const pieces = !sound && guided ? `<div class="blend-pieces" dir="ltr">${task.word.split('').map(l=>`<button data-j="phoneme" data-phoneme="${l}" aria-label="דוגמה למילה שמתחילה בצליל ${l.toUpperCase()}">${l.toUpperCase()}<small>${l}</small>${uiIcon('sound')}</button>`).join('')}</div>` : '';
      const example = sound
        ? `<div class="phonics-example">${learningPicture(picture)}${guided ? `<bdi dir="ltr" lang="en">${exampleText}</bdi>` : ''}</div>`
        : task.pictured && guided ? `<div class="phonics-example">${learningPicture(task.word)}</div>` : '';
      const listen = showsSoundLetter(task)
        ? `<button class="listen-orb" data-j="replay">${uiIcon('sound')}<span>${hebrew('שׁוּב אֶת הַהוֹרָאוֹת')}</span></button>`
        : `<button class="listen-orb" data-j="listen" aria-label="שמיעת מילת הדוגמה">${uiIcon('sound')}</button>`;
      return `<p class="journey-instruction">${sound?'מַקְשִׁיבוֹת לַמִּלָּה וּמְחַפְּשׂוֹת אֶת הַצְּלִיל הָרִאשׁוֹן.':'הַקְשִׁיבִי לַמִּלָּה וּבַחֲרִי אֵיךְ כּוֹתְבִים אוֹתָהּ.'}</p>
        ${pieces}${example}${listen}
        <div class="journey-choices">${task.choices.map(c=>`<button data-j="answer" data-answer="${sound?c.id:c}" ${s().resolved?'disabled':''} dir="ltr">${sound?`<b class="sound-choice">${c.capital}<small>${c.small}</small></b>`:`<b class="sound-choice">${c.toUpperCase()}</b>`}</button>`).join('')}</div>
        <p class="parent-note">${sound?'מקשיבים לצליל בתחילת מילת דוגמה שלמה. אין צורך לקרוא את המילה.':'אפשר לחזור למסלול הצלילים בכל זמן.'}</p>`;
    }
    const pair=task.kind==='pair';
    return `<p class="journey-instruction">${task.newWord?'מִלָּה חֲדָשָׁה אַחַת! נַכִּיר אוֹתָה יַחַד.':pair?'כְּבָר מַכִּירִים אֶת הַצֶּבַע וְאֶת הַחֵפֶץ. נַקְשִׁיב לִשְׁתֵּי מִלִּים.':'מַקְשִׁיבִים לְמִלָּה אַחַת וּבוֹחֲרִים תְּמוּנָה.'}</p>
      ${(task.model||s().showModel)?`<div class="english-model">${pair?pairPicture(task.target):learningPicture(task.target.id)}<span>מַכִּירִים יַחַד</span>${pair?`<div><button data-j="pair-color">${uiIcon('sound')} הַצֶּבַע</button><button data-j="pair-object">${uiIcon('sound')} הַחֵפֶץ</button></div>`:''}</div>`:''}
      <button class="listen-orb" data-j="listen" aria-label="שמיעת המילה באנגלית">${uiIcon('sound')}<span>עוֹד פַּעַם? בְּשִׂמְחָה!</span></button><div class="journey-choices">${task.choices.map(c=>`<button data-j="answer" data-answer="${pair?`${c.color}-${c.object}`:c.id}" aria-label="${pair?`${COLORS.find(x=>x.id===c.color).he} ${c.object==='ball'?'כדור':'מכונית'}`:c.he}" ${s().resolved?'disabled':''}>${pair?pairPicture(c):learningPicture(c.id)}</button>`).join('')}</div>`;
  }
  function givingView(task) {
    const given = s().tokens.length;
    const toGive = task.known - given;
    const complete = toGive === 0;
    const apples = Array.from({ length: task.total }, (_, index) => {
      if (s().tokens.includes(index)) return '<span class="frame-cell given-apple" aria-hidden="true"></span>';
      if (complete) return `<span class="frame-cell filled">${art('apple')}</span>`;
      return `<button type="button" class="frame-cell filled" data-j="remove" data-token="${index}" aria-label="לתת ללולי תפוח ${index + 1}">${art('apple')}</button>`;
    }).join('');
    const goal = complete ? 'כַּמָּה תַּפּוּחִים נִשְׁאֲרוּ?' : toGive === 1 ? 'נִתֵּן לְלוּלִי תַּפּוּחַ אֶחָד.' : `נִתֵּן לְלוּלִי <b>${toGive}</b> תַּפּוּחִים.`;
    return `<div class="quantity-goal">${goal}</div>
      <div class="giving-sets">
        <section class="giving-basket" aria-label="התפוחים בסל"><h2>הַתַּפּוּחִים בַּסַּל</h2><div class="ten-frames takeaway-frame" dir="ltr">${apples}</div></section>
        <section class="giving-recipient" aria-label="לולי קיבלה ${given} מתוך ${task.known} תפוחים">
          ${pup('luli')}<div><h2>הַתַּפּוּחִים שֶׁל לוּלִי</h2><div class="giving-slots" aria-hidden="true">${Array.from({ length: task.known }, (_, index) => `<span>${index < given ? art('apple') : ''}</span>`).join('')}</div></div>
        </section>
      </div>
      ${complete ? `<div class="journey-choices" aria-label="כמה תפוחים נשארו?">${task.choices.map(count => `<button type="button" data-j="answer" data-answer="${count}" ${s().resolved ? 'disabled' : ''}><b class="quantity-number">${count}</b></button>`).join('')}</div>` : '<p class="journey-instruction">נִגַּע בְּתַפּוּחַ בַּסַּל כְּדֵי לָתֵת אוֹתוֹ לְלוּלִי.</p>'}`;
  }
  function objectsView(task){
    if (task.operation === 'takeaway') return givingView(task);
    const tens=task.operation==='tens',bond=task.operation==='bonds',quantity=s().quantity||0;
    const target=task.answer,capacity=tens?100:plan.max<=10?10:20;
    return `<div class="quantity-goal">${bond?`נַשְׁלִים לְ־<b>${task.total}</b>. כְּבָר יֵשׁ <b>${task.known}</b>. כַּמָּה חֲסֵרִים?`:`נִבְנֶה כַּמּוּת שֶׁל <b>${task.total}</b>`}</div>
    ${tens?`<p class="journey-instruction">כָּל מוֹט = 10 יְחִידוֹת. עֲשָׂרָה מוֹטוֹת = 100.</p><div class="tens-workbench" dir="ltr">${Array.from({length:Math.floor(quantity/10)},()=>`<div class="ten-rod" aria-label="עשר יחידות">${'<i></i>'.repeat(10)}</div>`).join('')}<div class="one-units">${'<i></i>'.repeat(quantity%10)}</div></div><p class="quantity-readout" dir="rtl">${Math.floor(quantity/10)} ${Math.floor(quantity/10)===1?'עֲשֶׂרֶת':'עֲשָׂרוֹת'} וְ־${quantity%10} ${quantity%10===1?'יְחִידָה':'יְחִידוֹת'} <b dir="ltr">= ${quantity}</b></p>`:
      `<div class="ten-frames" dir="ltr">${Array.from({length:capacity},(_,i)=>{
        const fixed=bond&&i<task.known,filled=fixed||i<task.known+quantity;
        return `<button class="frame-cell ${fixed?'fixed':''} ${filled?'filled':''} ${(task.model||s().showModel)&&i<target+(bond?task.known:0)?'ghost-target':''}" data-j="frame" data-token="${i}" aria-label="משבצת ${i+1}" ${s().resolved||fixed?'disabled':''}>${filled?art('apple'):''}</button>`;
      }).join('')}</div>`}
    <div class="quantity-tools"><button class="object-source" data-j="add" data-amount="${tens?10:1}" ${s().resolved?'disabled':''}>${tens?'<b>10</b>':art('apple')} ${uiIcon('plus')} ${tens?'מוֹט שֶׁל עֶשֶׂר':'מוֹסִיפִים אֶחָד'}</button>${tens?`<button data-j="add" data-amount="1" ${s().resolved?'disabled':''}>+1 יְחִידָה</button>`:''}<button data-j="less" data-amount="${tens?10:1}" ${!quantity||s().resolved?'disabled':''}>−${tens?'10':'1'}</button>${tens?`<button data-j="less" data-amount="1" ${!quantity||s().resolved?'disabled':''}>−1</button>`:''}</div><p class="quantity-readout">${bond?'הוֹסַפְנוּ':'בָּנִינוּ'} <b>${quantity}</b></p><button class="primary-button" data-j="check" ${s().resolved?'disabled':''}>בּוֹדְקִים ${uiIcon('check')}</button>`;
  }
  function questionHeading(task) {
    const phaseTitle = phase() === 'warmup' ? 'מַתְחִילִים יַחַד' : phase() === 'practice' ? 'מְתַרְגְּלִים בְּנַחַת' : 'עוֹד צַעַד קָטָן';
    const heading = (title, { kicker = phaseTitle, lang = 'he', action = 'replay', voice = 'שמיעת ההוראות', lowercase = '' } = {}) =>
      `<div class="question-heading${task.kind === 'story' ? ' story-reading' : ''}"><div><span class="section-kicker">${hebrew(kicker)}</span>
        <h1 tabindex="-1" lang="${lang}" dir="${lang === 'en' ? 'ltr' : 'rtl'}">${title}</h1>
        ${lowercase ? `<span class="blend-lowercase" lang="en" dir="ltr">${esc(lowercase)}</span>` : ''}</div>
        <button data-j="${action}" class="circle-button" aria-label="${voice}">${uiIcon('sound')}</button></div>`;
    if (task.kind === 'story') return heading(hebrew(task.page.text), {
      kicker: `${task.story.title} · עַמּוּד ${plan.index + 1}`, action: 'read-story', voice: 'השמעת המשפט',
    });
    if (task.kind === 'context') {
      const { before, after } = task.context;
      const filled = s().resolved || s().showModel;
      const word = filled ? (nikud ? task.word.pointed : task.word.he) : '____';
      const sentence = (before ? hebrew(before) + ' ' : '') + `<b>${word}</b>` + (/^\p{P}/u.test(after) ? '' : ' ') + hebrew(after);
      return heading(sentence, { voice: filled ? 'השמעת המשפט' : 'שמיעת ההוראות' });
    }
    if (task.kind === 'english-picture') {
      if (task.level === 'picture-words') return heading(hebrew('מָה רוֹאִים בַּתְּמוּנָה?'));
      return heading(esc(task.target.text.toUpperCase()), { lang: 'en', action: 'listen', voice: 'שמיעה באנגלית' });
    }
    if (task.readPicture) return heading(esc(task.word.toUpperCase()), {
      lang: 'en', action: 'listen', voice: 'שמיעת המילה באנגלית', lowercase: task.word,
    });
    if (showsSoundLetter(task)) return heading(`<span class="sound-letters">${esc(task.phoneme.capital)} <span>${esc(task.phoneme.small)}</span></span>`, {
      lang: 'en', action: 'listen', voice: 'שמיעת מילת הדוגמה',
    });
    if (workshopShowsWord(task)) return heading(esc(nikud ? task.word.pointed : task.word.he), {
      action: 'word', voice: 'שמיעת המילה',
    });
    return heading(hebrew(JOURNEYS[plan.mode].title));
  }
  function render(){
    const task=q(),done=s().resolved;
    root.innerHTML=`<div class="journey-top"><button class="text-button" data-j="home">${uiIcon('home')} הַהַרְפַּתְקָה נִשְׁמֶרֶת</button><span>צַעַד ${plan.index+1} מִתּוֹךְ ${questions.length}</span></div><div class="step-track">${questions.map((_,i)=>`<span class="step-dot ${i<plan.index?'done':i===plan.index?'current':''}">${i<plan.index?'✓':i+1}</span>`).join('')}</div>
      <section data-task="${task.kind}" ${task.kind==='story' ? 'data-book="'+task.story.id+'"' : ''} class="journey-board ${done?'journey-done':''} ${celebrating?'journey-celebrate':''}">${questionHeading(task)}
      ${plan.mode==='workshop'?wordView(task):plan.mode==='stories'?storyView(task):plan.mode==='objects'?objectsView(task):englishView(task)}
      <div class="journey-feedback" role="status" aria-live="polite">${message|| (done?'כָּל הַכָּבוֹד! אֶפְשָׁר לְהַמְשִׁיךְ.':'אֶפְשָׁר לְנַסּוֹת וּלְבַקֵּשׁ עֶזְרָה. אֲנַחְנוּ כָּאן בְּיַחַד ♡')}</div><div class="journey-controls">${done?`<button class="primary-button" data-j="next">${atEnd()?'לַמַּדְבֵּקָה שֶׁלִּי':'מַמְשִׁיכִים'} ${uiIcon('arrow')}</button>`:`<button class="hint-button" data-j="hint">${uiIcon('hint')} רֶמֶז קָטָן</button>`}</div></section>`;
    if (root.ownerDocument) applyHebrewText(root, nikud);
  }
  function tile(id){if(s().resolved)return;const task=q();if(s().chosen.includes(id))return;s().chosen.push(id);persist();if(task.kind==='chunks')say(chunkClip(task.word.id,id));
    if(task.kind==='missing'){const value=task.tiles.find(t=>t.id===id).text;if(value===task.pieces[task.missing])resolved();else{s().chosen=[];retry();}}else render();}
  function place(relation){if(s().resolved)return;if(relation===q().page.relation){s().placed=true;resolved();}else retry();}
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-j]');if(!b||b.disabled||b.dataset.suppressClick)return;const task=q(),action=b.dataset.j;
    if(action==='home'){persist(false);onHome();return;}
    if(action==='replay'){replay(true);return;}
    if(action==='listen'){if(task.readPicture&&!s().resolved)help();say(task.clip,true);return;}
    if(action==='match-option-voice' && task.kind==='english-picture' && task.level==='picture-words'){
      const entry = task.choices.find(choice => choice.id === b.dataset.voice);
      if (entry) say(entry.clip, true);
      return;
    }
    if(action==='word'){say(`he-${task.word.id}`,true);return;}
    if(action==='read-story'){if(!s().resolved)help();say(task.prompt.replace(/-prompt$/, ''),true);return;}
    if(action==='pair-color'){say(`en-${task.target.color}`,true);return;}
    if(action==='pair-object'){say(`journey-en-${task.target.object}`,true);return;}
    if(action==='phoneme'){say(soundExample(b.dataset.phoneme),true);return;}
    if(action==='letter' && task.story?.id==='grandma-letter' && atEnd()){toggleLetter(b);return;}
    if (action === 'story-choice' && plan.index === 0 && s().resolved && validStoryChoice(task.story?.id, b.dataset.choice)) {
      plan.storyChoice = b.dataset.choice;
      persist();
      celebrating = false;
      render();
      root.querySelector('[data-j="story-choice"][aria-pressed="true"]')?.focus({preventScroll:true});
      say('he-' + plan.storyChoice);
      return;
    }
    if (action === 'story-play' && atEnd() && s().resolved && task.kind === 'story') {
      playEnding(b.dataset.move);
      return;
    }
    if(action==='stamp' && plan.index===0 && s().resolved && task.story?.stamps &&
        Object.hasOwn(task.story.stamps,b.dataset.stamp)){
      plan.letterStamp=b.dataset.stamp;
      persist();
      render();
      root.querySelector('[data-j="stamp"][aria-pressed="true"]')?.focus({preventScroll:true});
      return;
    }
    if(action==='next'&&s().resolved){if(atEnd()){onComplete(plan);return;}plan.index++;plan.state={};message='';celebrating=false;prepare(true);render();window.scrollTo({top:0,behavior:'auto'});root.querySelector('h1').focus({preventScroll:true});if(q().kind!=='story'||phase()==='warmup')replay();return;}
    if(s().resolved)return;
    if (action === 'hint' && task.operation === 'takeaway') {
      help();
      message = s().tokens.length < task.known ? 'נִתֵּן לְלוּלִי תַּפּוּחַ אַחַד בְּכָל נְגִיעָה.' : 'נִסְפֹּר אֶת הַתַּפּוּחִים שֶׁעֲדַיִן בַּסַּל.';
      render();
      replay(true);
      return;
    }
    if(action==='hint'){help();s().showModel=true;message=task.kind==='objects'?`נִבְנֶה יַחַד: ${task.answer}`:'נִסְתַּכֵּל בַּדֻּגְמָה וְנַקְשִׁיב שׁוּב.';persist();render();if(task.word?.id)say([task.prompt,task.kind==='context'?`journey-context-${task.word.id}`:`he-${task.word.id}`]);else replay();return;}
    if(action==='tile'){tile(Number(b.dataset.tile));return;}
    if(action==='undo'){s().chosen.pop();persist();render();return;}
    if(action==='check'){
      const right=task.kind==='objects'?s().quantity===task.answer:s().chosen.map(id=>task.tiles.find(t=>t.id===id)?.text).join('').normalize('NFC')===task.word.pointed.normalize('NFC');
      if(right)resolved();else retry();return;
    }
    if(action==='answer'){if(b.dataset.answer===String(task.answer))resolved();else retry();return;}
    if(action==='place'){place(b.dataset.place);return;}
    if(action==='count'){const token=Number(b.dataset.token);if(!s().tokens.includes(token)){s().tokens.push(token);persist();render();say(`number-${s().tokens.length}`);}return;}
    if(action==='frame'&&Number(b.dataset.token)<task.known+s().quantity){s().quantity=Math.max(0,s().quantity-1);persist();render();return;}
    if(action==='add'||action==='frame'){s().quantity=Math.min(task.operation==='tens'?100:plan.max,s().quantity+(Number(b.dataset.amount)||1));persist();render();if(s().quantity<=20)say(`number-${s().quantity}`);return;}
    if(action==='less'){s().quantity=Math.max(0,s().quantity-Number(b.dataset.amount));persist();render();return;}
    if (action === 'remove') {
      const token = Number(b.dataset.token);
      if (s().tokens.length >= task.known || s().tokens.includes(token)) return;
      const focused = document.activeElement === b;
      s().tokens.push(token);
      const complete = s().tokens.length === task.known;
      persist();
      render();
      if (focused) root.querySelector(complete ? '[data-j="answer"]' : '[data-j="remove"]')?.focus({ preventScroll: true });
      if (complete) say('journey-apples-left');
    }
  },{signal:events.signal});
  mountDrops(root,'[data-j="tile"]','[data-word-drop]',source=>tile(Number(source.dataset.tile)),events.signal);
  mountDrops(root, '[data-j="source"]', '[data-drop-place]', (_, target) => {
    place(target.dataset.dropPlace);
    const next = root.querySelector('[data-j="next"]');
    if (!next) return;
    // Some touch browsers suppress the click immediately after a drag. Forward
    // a stationary tap to the normal button action, once, while allowing swipes.
    let start;
    next.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    next.addEventListener('touchend', event => {
      const end = event.changedTouches[0];
      if (!start || !event.cancelable || event.touches.length || end.identifier !== start.identifier ||
          Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) > 8) return;
      event.preventDefault();
      next.click();
    }, { passive: false });
  }, events.signal, dragging => {
    const zones = root.querySelector('.story-drop-zones');
    if (zones) zones.hidden = !dragging;
  });
  mountDrops(root,'[data-j="add"]','[data-j="frame"]',source=>{if(!s().resolved){s().quantity=Math.min(plan.max,s().quantity+(Number(source.dataset.amount)||1));persist();render();}},events.signal);
  prepare();render();return {replay,destroy:()=>events.abort()};
}
