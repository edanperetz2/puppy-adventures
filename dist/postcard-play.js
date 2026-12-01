import { art, uiIcon } from './art.js';
import { shuffle } from './answer-order.js';
import { cleanInk, mountInkPad } from './ink-pad.js?v=2.3.3-dictation';
import { LETTERS, writingLetter } from './letters.js';
import { WORDS } from './reading.js';
import { isSticker, stickerDefinition } from './stickers.js';
import { escapeHtml } from './profiles.js';

const friends = {
  stitch: ['סְטִיץ׳', 'סטיץ׳', './assets/home-stitch.webp'],
  pikachu: ['פִּיקָאצ׳וּ', 'פיקאצ׳ו', './assets/home-pikachu.png'],
  luli: ['לוּלִי', 'לולי', './assets/guide-luli.webp'],
};
const animals = ['cat', 'dog', 'fish', 'horse', 'rabbit', 'butterfly', 'turtle', 'snail'];
const words = new Map(WORDS.filter(word => animals.includes(word.id)).map(word => [word.id, word]));
const modes = {
  trace: ['עַל הַקַּו', 'על הקו'],
  copy: ['לְפִי דֻּגְמָה', 'לפי דוגמה'],
  memory: ['מֵהַזִּכָּרוֹן', 'מהזיכרון'],
};
const freeDecorations = ['heart', 'flower', 'star'];
const pageSize = 6;
const width = 360, height = 136;
const titles = [
  ['לְמִי נִשְׁלַח גְּלוּיָה?', 'למי נשלח גלויה?'],
  ['אֵיזוֹ תְּמוּנָה נִשְׁלַח?', 'איזו תמונה נשלח?'],
  ['מְקַשְּׁטוֹת אֶת הַגְּלוּיָה', 'מקשטות את הגלויה'],
  ['אֵיךְ נִכְתֹּב?', 'איך נכתוב?'],
  ['כּוֹתְבוֹת מֵהַזִּכָּרוֹן', 'כותבות מהזיכרון'],
  ['שׁוֹלְחוֹת אֶת הַגְּלוּיָה', 'שולחות את הגלויה'],
];
const cues = ['post-recipient', 'post-picture', 'post-sticker', 'post-mode', 'post-write', 'post-send'];
const text = (ctx, labels) => labels[ctx.nikud ? 0 : 1];
const wordLabel = ctx => {
  const word = words.get(ctx.data.animal);
  return word ? (ctx.nikud ? word.pointed : word.he) : '';
};
const button = (action, value, label, body, attrs = '') =>
  `<button type="button" class="post-choice" data-play="${action}" data-value="${value}" aria-label="${escapeHtml(label)}" ${attrs}>${body}</button>`;
const named = (picture, label) => `<span class="post-choice-picture" aria-hidden="true">${picture}</span><span>${label}</span>`;
const portrait = id => `<img src="${friends[id][2]}" alt="" draggable="false">`;
const friendLabel = ctx => Object.hasOwn(friends, ctx.data.friend) ? text(ctx, friends[ctx.data.friend]) : '';
const inkLines = data => cleanInk(data.ink, width, height);
const inkMarkup = lines => lines.map(line => `<path d="${line.map(([x,y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}"/>`).join('');
const validTyping = value => typeof value === 'string' ? value.replace(/[^א-ת]/gu, '').slice(0, 8) : '';

function written(ctx) {
  if (ctx.data.keyboard) return validTyping(ctx.data.typed) === words.get(ctx.data.animal)?.he;
  return inkLines(ctx.data).some(line => line.some(([x,y], i) => i && (x !== line[i-1][0] || y !== line[i-1][1])));
}

function card(ctx) {
  const d = ctx.data, label = friendLabel(ctx);
  const stamp = d.stamped ? `<span class="post-stamp">${art('envelope')}</span>` : '<span class="post-stamp-space" aria-hidden="true"></span>';
  const picture = words.has(d.animal) ? art(d.animal) : art('envelope');
  const sticker = isSticker(d.decoration) ? `<span class="post-decal" aria-hidden="true">${art(d.decoration)}</span>` : '';
  const note = d.keyboard
    ? `<span class="post-typed">${validTyping(d.typed)}</span>`
    : `<svg class="post-saved-ink" aria-label="הכתב של אריאל" role="img" viewBox="0 0 ${width} ${height}"><g class="post-ink">${inkMarkup(inkLines(d))}</g></svg>`;
  return `<figure class="post-card" dir="rtl"><div class="post-card-top"><b>${label ? text(ctx, ['אֶל', 'אל'])+' '+label : text(ctx, ['גְּלוּיָה', 'גלויה'])}</b>${stamp}</div><div class="post-card-art"><span class="post-animal">${picture}</span>${sticker}</div><div class="post-card-note">${note}</div></figure>`;
}

function available(ctx) {
  const list = [...new Set((Array.isArray(ctx.stickers) ? ctx.stickers : []).filter(isSticker))].reverse();
  return list.length ? list : freeDecorations;
}

function decorations(ctx) {
  const all = available(ctx), count = Math.ceil(all.length / pageSize);
  const page = Math.max(0, Math.min(count - 1, Number.isInteger(ctx.data.page) ? ctx.data.page : 0));
  const picks = all.slice(page * pageSize, (page + 1) * pageSize);
  const options = picks.map(id => {
    const item = stickerDefinition(id), label = item.name;
    return button('decorate', id, label, art(id));
  }).join('');
  const pages = count > 1 ? `<nav class="post-paging" aria-label="דפדוף במדבקות">
    ${button('page', page - 1, 'העמוד הקודם', '→', page === 0 ? 'disabled' : '')}
    <select aria-label="בחירת עמוד מדבקות" data-post-page>${Array.from({length:count}, (_, i) => `<option value="${i}" ${page === i ? 'selected' : ''}>עמוד ${i+1} מתוך ${count}</option>`).join('')}</select>
    ${button('page', page + 1, 'העמוד הבא', '←', page + 1 === count ? 'disabled' : '')}</nav>` : '';
  return `<div class="post-decorate"><div class="post-sticker-grid">${options}</div>${pages}</div>`;
}

function traceWord(word) {
  const letters = [...word];
  const cell = Math.min(80, (width - 20) / letters.length);
  const scale = cell / 130;
  const start = (width + letters.length * cell) / 2;
  return `<g aria-hidden="true" class="post-model-lines">${letters.map((char, i) => {
    const index = LETTERS.hebrew.findIndex(letter => letter.familiar === char);
    const model = writingLetter('hebrew', index, 'main');
    const x = start - (i + .5) * cell - 122 * scale;
    return `<g transform="translate(${x.toFixed(2)} ${(110 - 190 * scale).toFixed(2)}) scale(${scale.toFixed(4)})">${model.strokes.map(d => `<path d="${d}"/>`).join('')}</g>`;
  }).join('')}</g>`;
}

function modeSample(mode, animal) {
  const letterIndex = LETTERS.hebrew.findIndex(l => l.familiar === words.get(animal).he[0]);
  const strokes = writingLetter('hebrew',letterIndex,'main').strokes.map(d => `<path d="${d}"/>`).join('');
  if (mode === 'memory') return '<svg class="post-mode-sample" aria-hidden="true" viewBox="0 0 150 150"><g fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"><path d="M20 65Q75 124 130 65M39 84L29 99M75 97V115M113 84L123 98"/></g></svg>';
  const positions = mode === 'trace' ? [0] : [0,101];
  return `<svg class="post-mode-sample post-mode-${mode}" aria-hidden="true" viewBox="52 31 ${mode==='trace' ? 142 : 243} 173"><g fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${positions.map(x => `<g transform="translate(${x} 0)">${strokes}</g>`).join('')}</g></svg>`;
}

function writing(ctx) {
  const d = ctx.data, model = words.get(d.animal);
  if (!model || !Object.hasOwn(modes, d.mode)) return '';
  if (ctx.solved) return card(ctx);
  const showModel = d.mode === 'copy' || (d.mode === 'memory' && d.peek);
  const peek = d.mode === 'memory' ? button('peek', '', d.peek ? 'הסתרת הדוגמה' : 'הצצה בדוגמה', d.peek ? 'הסתרת הדוגמה' : 'הצצה בדוגמה', `aria-pressed="${Boolean(d.peek)}"`) : '';
  const swap = button('keyboard', '', d.keyboard ? 'חזרה לעיפרון' : 'כתיבה במקלדת', d.keyboard ? 'חזרה לעיפרון' : 'כתיבה במקלדת');
  const writingSurface = d.keyboard
    ? `<input class="post-text-input" data-post-typed type="text" lang="he" dir="rtl" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="8" aria-label="כתיבת המילה במקלדת" value="${validTyping(d.typed)}">`
    : `<svg data-post-pad class="post-pad" role="img" aria-label="משטח לכתיבת המילה מימין לשמאל" viewBox="0 0 ${width} ${height}">
      <path class="post-baseline" d="M10 110H350"/>${d.mode === 'trace' ? traceWord(model.he) : ''}
      <g class="free-ink post-ink"></g></svg>`;
  return `<div class="post-writing">
    ${showModel ? `<p class="post-word-model" dir="rtl">${wordLabel(ctx)}</p>` : ''}
    ${writingSurface}
    <div class="post-tools">${peek}${!d.keyboard ? button('undo', '', 'ביטול קו אחרון', uiIcon('again')+' ביטול קו', inkLines(d).length ? '' : 'disabled') : ''}${swap}</div>
    ${button('finish-writing', '', text(ctx,['סִיַּמְתִּי לִכְתֹּב','סיימתי לכתוב']), text(ctx,['סִיַּמְתִּי לִכְתֹּב','סיימתי לכתוב']), written(ctx) ? '' : 'disabled')}</div>`;
}

function received(ctx) {
  return `<div class="post-received"><div class="post-reader">${portrait(ctx.data.friend)}<b>${text(ctx, ['הַגְּלוּיָה הִגִּיעָה!', 'הגלויה הגיעה!'])}</b></div><div class="post-open-mail"><span class="post-paper-flap" aria-hidden="true"></span>${card(ctx)}<span class="post-envelope-pocket" aria-hidden="true"></span></div></div>`;
}

function content(ctx) {
  const { data:d, index } = ctx;
  if (ctx.solved) return index === 5 && d.sent ? received(ctx) : card(ctx);
  if (index === 0) return `<div class="post-friends">${d.friends.map(id => button('friend', id, text(ctx,friends[id]), named(portrait(id),text(ctx,friends[id])))).join('')}</div>`;
  if (index === 1) return `<div class="post-animals">${d.choices.map(id => {
    const w = words.get(id), label = ctx.nikud ? w.pointed : w.he;
    return button('animal', id, label, named(art(id),label));
  }).join('')}</div>`;
  if (index === 2) return decorations(ctx);
  if (index === 3) return `<div class="post-mode-model">${art(d.animal)}<b>${wordLabel(ctx)}</b></div><div class="post-modes">${Object.entries(modes).map(([mode, labels]) => button('mode', mode, text(ctx,labels), named(modeSample(mode,d.animal),text(ctx,labels)))).join('')}</div>`;
  if (index === 4) return writing(ctx);
  const send = text(ctx,['לִשְׁלֹחַ אֶת הַגְּלוּיָה','לשלוח את הגלויה']);
  const stamp = text(ctx,['לְהַדְבִּיק בּוּל','להדביק בול']);
  return `<div class="post-mailing">${card(ctx)}${d.stamped
    ? button('send', '', send, art('envelope')+' '+send)
    : button('stamp', '', stamp, art('envelope')+' '+stamp)}</div>`;
}

function act(ctx, action, value) {
  if (ctx.solved) return;
  const { data:d, index } = ctx;
  if (index === 0 && action === 'friend' && d.friends.includes(value)) d.friend = value;
  else if (index === 1 && action === 'animal' && d.choices.includes(value)) {
    d.animal = value;
    ctx.say('he-'+value);
  } else if (index === 2 && action === 'page') {
    const page = Number(value);
    if (Number.isInteger(page) && page >= 0 && page < Math.ceil(available(ctx).length / pageSize)) {
      d.page = page; ctx.save(); ctx.render();
    }
    return;
  } else if (index === 2 && action === 'decorate' && available(ctx).includes(value)) d.decoration = value;
  else if (index === 3 && action === 'mode' && Object.hasOwn(modes, value)) d.mode = value;
  else if (index === 4 && ['undo','peek','keyboard'].includes(action)) {
    if (action === 'undo') d.ink = inkLines(d).slice(0,-1);
    if (action === 'peek' && d.mode === 'memory') {
      d.peek = !d.peek;
      if (d.peek) ctx.help?.();
    }
    if (action === 'keyboard') d.keyboard = !d.keyboard;
    ctx.save(); ctx.render(); return;
  } else if (index === 4 && action === 'finish-writing' && written(ctx)) d.finishedWriting = true;
  else if (index === 5 && action === 'stamp' && d.finishedWriting) {
    d.stamped = true; ctx.save(); ctx.render(); return;
  } else if (index === 5 && action === 'send' && d.stamped && d.finishedWriting && !d.sent) {
    d.sent = true; ctx.say('post-arrived');
  } else return;
  ctx.solve();
}

function mount(ctx, root) {
  if (ctx.solved) return;
  const events = new AbortController();
  const page = root.querySelector('[data-post-page]');
  page?.addEventListener('change', () => {
    const shell = root.parentElement;
    act(ctx,'page',page.value);
    shell?.querySelector('[data-post-page]')?.focus({preventScroll:true});
  }, {signal:events.signal});
  const updateControls = () => {
    const finish = root.querySelector('[data-play="finish-writing"]');
    if (finish) finish.disabled = !written(ctx);
    const undo = root.querySelector('[data-play="undo"]');
    if (undo) undo.disabled = !ctx.data.ink?.length;
  };
  const pad = root.querySelector('[data-post-pad]');
  // Ink is visible as soon as the finger moves. Coalesce synchronous storage
  // writes during a stroke and flush on pen lift or leaving the activity.
  let saveTimer;
  const flushInk = () => {
    if (saveTimer === undefined) return;
    clearTimeout(saveTimer); saveTimer = undefined;
    ctx.save();
  };
  const pen = pad ? mountInkPad(pad, { saved:ctx.data.ink, onChange(lines) {
    ctx.data.ink = lines;
    updateControls();
    saveTimer ??= setTimeout(flushInk,100);
  } }) : null;
  if (pen) {
    for (const end of ['pointerup','pointercancel','lostpointercapture']) pad.addEventListener(end,flushInk,{signal:events.signal});
    window.addEventListener('pagehide',flushInk,{signal:events.signal});
    document.addEventListener('visibilitychange',() => { if (document.hidden) flushInk(); },{signal:events.signal});
  }
  const input = root.querySelector('[data-post-typed]');
  input?.addEventListener('input', () => {
    ctx.data.typed = validTyping(input.value); input.value = ctx.data.typed; updateControls(); ctx.save();
  }, {signal:events.signal});
  return () => { flushInk(); events.abort(); pen?.destroy(); };
}

export const postcardPlay = {
  id:'postcard', title:'הַדֹּאַר שֶׁל אַרִיאֵל', icon:'envelope',
  create(rng=Math.random) {
    return {friends:shuffle(Object.keys(friends),rng), choices:shuffle(animals,rng).slice(0,3),
      friend:null, animal:null, decoration:null, mode:null, page:0, ink:[], typed:'', keyboard:false,
      peek:false, finishedWriting:false, stamped:false, sent:false};
  },
  valid(d) {
    const pool = (list, choices) => Array.isArray(list) && list.length === 3 && new Set(list).size === 3 && list.every(id => choices.includes(id));
    return Boolean(d && pool(d.friends,Object.keys(friends)) && pool(d.choices,animals) &&
      (d.friend === null || d.friends.includes(d.friend)) && (d.animal === null || d.choices.includes(d.animal)) &&
      (d.decoration === null || isSticker(d.decoration)) && (d.mode === null || Object.hasOwn(modes, d.mode)) &&
      Array.isArray(d.ink) && d.ink.length <= 40 && Number.isInteger(d.page) && d.page >= 0 &&
      d.typed === validTyping(d.typed) &&
      ['keyboard','peek','finishedWriting','stamped','sent'].every(key => typeof d[key] === 'boolean') &&
      (!d.animal || d.friend) && (!d.decoration || d.animal) && (!d.mode || d.decoration) &&
      (!d.finishedWriting || d.mode && written({data:d})) && (!d.stamped || d.finishedWriting) && (!d.sent || d.stamped));
  },
  heading(ctx) {
    if (ctx.index === 4 && (ctx.data.mode !== 'memory' || ctx.data.peek)) return wordLabel(ctx);
    return text(ctx,titles[ctx.index] || titles[5]);
  },
  cue(ctx) {
    if (ctx.data.sent) return ['post-arrived'];
    return ctx.index === 4 ? [cues[4], 'he-'+ctx.data.animal] : [cues[ctx.index]];
  },
  view(ctx) { return `<section class="post-office" dir="rtl">${content(ctx)}</section>`; },
  act, mount,
  keepsake(ctx) { return ctx.data.sent ? `<section class="post-office" dir="rtl">${received(ctx)}</section>` : ''; },
};
