import { art, pup, uiIcon } from './art.js';
import { CLIPS, WORDS } from './content.js?v=2.2.0-voices';
import { scienceIcon, puppet, dishSurface, vessel, scienceGames } from './trial-science.js';
import { waterWorld, boatArt, hullName } from './trial-boatyard.js';
import { actors, friends, band, specimens, boats, boatResult, projection, iceSize } from './lab-model.js';
import { trialRecording } from './trial-voice.js';

const row = (list, draw) => list.map(draw).join('');
const word = id => WORDS.find(w => w.id === id).pointed;
const samples = Object.keys(specimens);
const material = id => ['key','duck'].includes(id) ? art(id) : scienceIcon(id);
const names = { bobi:'בּוֹבִּי', luli:'לוּלִי', tofi:'טוֹפִי' };
const star = '<span class="lab-stars" aria-hidden="true">✦ <i>✦</i> ✧</span>';
function control(action, value, label, picture = '', options = {}) {
  const { active, disabled, css = '', extra = '' } = options;
  return `<button type="button" class="lab-key ${css}" data-lab="${action}" data-value="${value}"
    ${active === undefined ? '' : `aria-pressed="${active}"`} ${disabled ? 'disabled' : ''} ${extra}>
    ${picture}<span>${label}</span></button>`;
}
function range(action, label, value, max, start, end) {
  return `<div class="lab-range" dir="ltr">
    ${control(action, 0, start)}
    <input type="range" data-slider="${action}" min="0" max="${max}" step="1" value="${value}" aria-label="${label}">
    ${control(action, max, end)}
  </div>`;
}

function floating({ items, last }) {
  const count = items.filter(id => specimens[id].floats).length;
  const totals = `<div class="lab-tally"><span>צָפִים <b>${count}</b></span><span>שׁוֹקְעִים <b>${items.length-count}</b></span></div>`;
  const scene = `<div class="lab-aquarium" data-landing="tank">
    <i class="lab-hills"></i><i class="lab-pond"></i><i class="lab-bubbles"></i>
    ${totals}${row(items, id => {
      const position = samples.indexOf(id);
      return control('sample', id, specimens[id].label, material(id), {
        css:'lab-wet ' + (specimens[id].floats ? 'afloat' : 'sunk') + (id === last ? ' landed' : ''),
        extra:`style="left:${11 + position * 19.5}%" aria-label="הוֹצָאָה · ${specimens[id].label}"`,
      });
    })}
  </div>`;
  const tools = `<div class="lab-row lab-samples" dir="ltr">${row(samples,id =>
    control('sample',id,specimens[id].label,material(id),{active:items.includes(id),extra:items.includes(id) ? '' : 'data-lab-drag'}))}</div>`;
  const voice = last ? specimens[last].clip : 'science-float-look';
  const message = last === 'key' ? 'מַפְתֵּחַ הַמַּתֶּכֶת שָׁקַע.' : last === 'duck' ? 'בַּרְוַז הַגּוּמִי צָף.' : CLIPS[voice].text;
  return { scene, tools, voice, message, prompt:'גִּרְרִי חֵפֶץ לַמַּיִם. גְּעִי בּוֹ כְּדֵי לְהוֹצִיא אוֹתוֹ.' };
}

function liquids({ soap, stirred }) {
  const scene = `<div class="lab-bench lab-oil" dir="ltr">${row(['a','b'], id => {
    const chosen = soap === id;
    const glass = vessel({ soap:chosen, label:chosen ? 'עִם סַבּוֹן' : 'בְּלִי סַבּוֹן', stir:stirred,
      state:chosen && stirred ? 'mixed' : 'layer' });
    return `<button data-lab="soap" data-value="${id}" aria-pressed="${chosen}" aria-label="סַבּוֹן בַּכּוֹס ${id === 'a' ? 'הַשְּׂמָאלִית' : 'הַיְמָנִית'}">${glass}</button>`;
  })}</div>`;
  return { scene, tools:control('stir','','לְעַרְבֵּב בִּשְׁתֵּי הַכּוֹסוֹת',scienceIcon('stir'),{css:'lab-go'}),
    voice:stirred ? soap ? 'science-oil-droplets' : 'science-oil-back' : soap ? 'science-soap-ready' : 'science-oil-top',
    prompt:'בַּחֲרִי כּוֹס לַסַּבּוֹן וְעַרְבְּבִי. בְּכָל בְּחִירָה נַתְחִיל מֵחָדָשׁ.' };
}

function pepper({ tool, touch, scattered }) {
  const surface = dishSurface(true,scattered,touch?.x ?? 50,Boolean(touch),touch?.y ?? 50);
  const spot = touch ? `<span class="lab-droplet" style="left:${touch.x}%;top:${touch.y}%">${scienceIcon(tool)}</span>` : '';
  const scene = `<div class="lab-table">${scienceIcon('pepper')}
    <button class="lab-dish" data-lab="drop" aria-label="טִפָּה בַּצַּלַּחַת" ${scattered ? 'disabled' : ''}>${surface}${spot}</button></div>`;
  const tools = `<div class="lab-row">${row(['water','soap'],id =>
    control('tool',id,id === 'water' ? 'מַיִם' : 'סַבּוֹן',scienceIcon(id),{active:id === tool}))}
    ${control('fresh','','צַלַּחַת חֲדָשָׁה',uiIcon('again'))}</div>`;
  return { scene, tools, prompt:'בַּחֲרִי טִפָּה וּגְעִי בַּצַּלַּחַת בְּכָל מָקוֹם שֶׁתִּרְצִי.',
    voice:scattered ? 'science-pepper-scattered' : touch ? 'science-pepper-still' : 'science-pepper-guess' };
}

function melting({ time }) {
  const scene = `<div class="lab-bench lab-cooling" dir="ltr">${row(['cold','warm'],id =>
    `<div style="--ice:${iceSize(time,id === 'warm')}">${vessel({cue:id,label:id === 'warm' ? 'מַיִם חַמִּים' : 'מַיִם קָרִים',
      state:'ice',size:'full'})}</div>`)}</div>`;
  const tools = range('time','הַזְּמַן שֶׁעָבַר',time,8,'הַתְחָלָה','סוֹף') +
    control('time',time === 8 ? 0 : time+1,time === 8 ? 'נַחֲזֹר לַהַתְחָלָה' : 'עוֹד קְצָת זְמַן',scienceIcon('wait'),{css:'lab-go'});
  return { scene, tools, prompt:'הָזִיזִי אֶת הַזְּמַן קָדִימָה וְאָחוֹר. מָה קוֹרֶה לַקֶּרַח?',
    voice:time === 8 ? 'science-both-melt' : time >= 4 ? 'science-ice-compare' : time ? 'science-warm-melts' : 'science-both-ready' };
}

function shadow({ light, actor, distance }) {
  const { fraction, scale } = projection(distance);
  const label = light ? 'לְכַבּוֹת' : 'לְהַדְלִיק';
  const scene = `<div class="lab-light ${light ? 'lit' : ''}" dir="ltr">
    <i class="lab-ray"></i><div class="lab-screen">
      ${light ? `<div style="height:${26 * scale}%">${puppet(actor,true)}</div>` : ''}</div>
    <button data-lab="lamp" aria-label="${label} אֶת הַמְּנוֹרָה" aria-pressed="${light}"><i></i></button>
    <span class="lab-cutout" style="left:${16 + 47 * fraction}%">${puppet(actor)}</span></div>`;
  const tools = range('distance','מֶרְחָק מֵהַמְּנוֹרָה',distance,100,'מְנוֹרָה','מָסָךְ') +
    `<div class="lab-row">${row(actors,id => control('actor',id,word(id),art(id),{active:id === actor}))}</div>`;
  const steps = scienceGames.find(game => game.id === 'shadow').steps;
  return { scene,tools,prompt:'הָזִיזִי אֶת הַבֻּבָּה וְשִׂימִי לֵב לַצֵּל. אֶפְשָׁר גַּם לְכַבּוֹת אֶת הָאוֹר.',
    voice:trialRecording(!light ? steps[0].prompt : steps[distance < 50 ? 3 : 5].result) };
}

function harbor(id,state,previous) {
  const { hull, count, wet, sent } = state, outcome = boatResult(state);
  const load = id === 'boat-load', delivery = id === 'boat-delivery', flooded = outcome === 'flooded';
  const motion = !previous ? '' : sent ? 'tw-cross' : previous.wet !== wet ?
    (wet ? hull === 'ball' ? 'tw-ball-drops' : 'tw-launch' : hull === 'ball' ? 'tw-ball-lifts' : 'tw-lift') :
    wet && previous.count !== count ? 'tw-load-changes' : '';
  const scene = `<div class="lab-bay">
    <div class="lab-cargo">${pup('luli')}<b>${hullName[hull]}</b>${load || delivery ? `<span>${art('gift')} × ${count}</span>` : ''}</div>
    ${waterWorld({ hull,count,wet,sent,motion,beforeCount:previous?.count })}${sent ? star : ''}</div>`;
  const shapes = id === 'boat-shape' ? ['ball',...boats] : boats;
  const pick = `<div class="lab-row lab-boats">${row(shapes,shape =>
    control('hull',shape,shape === 'ball' ? hullName.ball : hullName[shape].split(' ')[1],
      boatArt(shape,0,false),{active:shape === hull,disabled:flooded || sent || shape === hull}))}</div>`;
  const cargo = load ? `<div class="lab-row lab-load">
    ${control('load',1,'לְהוֹסִיף',uiIcon('plus'),{disabled:flooded || count === 9})}
    <strong>${art('gift')} ${count}</strong>${control('load',-1,'לְהוֹצִיא','−',{disabled:flooded || !count})}</div>` : '';
  const launch = sent ? control('next-cargo','','מִשְׁלוֹחַ חָדָשׁ',uiIcon('again'),{css:'lab-go'}) :
    !wet ? control('launch','','לַמַּיִם!',scienceIcon('water'),{css:'lab-go'}) :
    delivery && !flooded ? control('sail','','לְהַשִּׁיט',uiIcon('arrow'),{css:'lab-go'}) :
    control('lift','',flooded ? 'לְהָרִים וּלְרוֹקֵן' : 'לְהָרִים',uiIcon('again'),{css:'lab-go'});
  const voice = sent ? 'boatyard-arrived' : flooded ? 'boatyard-flooded' : outcome === 'sink' ? 'boatyard-ball-sank' :
    wet ? 'boatyard-floats' : 'boatyard-launch';
  const prompt = delivery ? 'אֵיזוֹ סִירָה תּוּכַל לְהָבִיא אֶת הַחֲבִילוֹת לָרָצִיף?' :
    load ? 'הוֹסִיפִי חֲבִילוֹת וְשִׂימִי לֵב לְקַו הַמַּיִם.' : 'אוֹתוֹ חֹמֶר, צוּרָה אַחֶרֶת. מָה יָצוּף?';
  return { scene, tools:pick + cargo + launch, prompt, voice };
}

const stage = body => `<div class="lab-show"><img src="./assets/theater-stage.webp" alt="">${body}</div>`;
function visit({ holder, passes, previous }) {
  const who = friends.indexOf(holder), last = friends.indexOf(previous);
  const scene = stage(`<div class="lab-count">${passes} ${passes === 1 ? 'מְסִירָה' : 'מְסִירוֹת'}</div>
    ${row(friends,(id,i) => `<button data-lab="pass" data-value="${id}" class="lab-catcher" style="left:${21+i*29}%"
      aria-label="${names[id]}" ${holder === id ? 'disabled' : 'data-landing="'+id+'"'}>${pup(id)}<span>${names[id]}</span></button>`)}
    <button class="lab-ball${previous ? ' passed' : ''}" data-lab="throw" data-lab-drag style="left:${21+who*29}%;--from:${previous ? (last-who)*29 : 0}cqw"
      aria-label="לִמְסֹר אֶת הַכַּדּוּר">${art('ball')}</button>${passes && passes % 3 === 0 ? star : ''}`);
  const tools = `<div class="lab-row">${row(friends,id => control('pass',id,names[id],pup(id),{active:id===holder, disabled:id===holder}))}</div>`;
  return { scene, tools, message:`הַכַּדּוּר אֵצֶל ${names[holder]}.`, voice:passes && passes <= 20 ? 'number-'+passes : 'he-ball',
    prompt:'גִּרְרִי אֶת הַכַּדּוּר אוֹ גְּעִי בְּחָבֵר שֶׁיִּתְפֹּס אוֹתוֹ.' };
}

function concert({ guest, score, playing }) {
  const busy = playing >= 0, current = score[busy ? playing : score.length - 1];
  const scene = stage(`<span class="lab-guest">${art(guest)}</span><div class="lab-artist">${pup('tofi')}
    ${current ? art(current) : ''}</div>
    ${current ? '<span class="lab-notes" aria-hidden="true">♪ ♫</span>' : ''}
    <button class="lab-invite" data-lab="guest" data-value="${guest === 'duck' ? 'rabbit' : 'duck'}"
      aria-label="לְהַחְלִיף אוֹרֵחַ" ${busy ? 'disabled' : ''}>${uiIcon('again')}</button>`);
  const slots = `<ol class="lab-score" aria-label="סֵדֶר הַצְּלִילִים">${row([0,1,2,3,4,5], i =>
    `<li aria-label="${i+1} · ${score[i] ? word(score[i]) : 'רֵיק'}" ${playing === i ? 'aria-current="step"' : ''}>${score[i] ? art(score[i]) : i+1}</li>`)}</ol>`;
  const tools = slots + `<div class="lab-row">${row(band,id =>
    control('note',id,word(id),art(id),{disabled:busy || score.length===6}))}</div><div class="lab-row">
    ${control(busy ? 'stop' : 'play','',busy ? 'לַעֲצֹר' : 'לְנַגֵּן הַכֹּל',busy ? '■' : '▶',{css:'lab-go',disabled:!score.length})}
    ${control('undo','','לִמְחֹק צְלִיל',uiIcon('again'),{disabled:busy || !score.length})}</div>`;
  return { scene, tools, voice:current ? 'he-'+current : 'he-guitar',
    message:busy ? word(current) : score.length ? 'אֶפְשָׁר לִשְׁמֹעַ אֶת הַמַּנְגִּינָה שֶׁלָּךְ!' : 'טוֹפִי מְחַכֶּה לַצְּלִיל הָרִאשׁוֹן.',
    prompt:'בַּחֲרִי עַד שִׁשָּׁה צְלִילִים לַהוֹפָעָה שֶׁל טוֹפִי.' };
}

export function labScene(id,state,previous) {
  const view = id.startsWith('boat-') ? harbor(id,state,previous) :
    ({floating,liquids,pepper,melting,shadow,visit,concert})[id](state);
  return { ...view, message:view.message || CLIPS[view.voice].text };
}
