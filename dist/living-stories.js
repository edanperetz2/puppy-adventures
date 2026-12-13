import { art, pup, uiIcon } from './art.js';
import { WORDS } from './content.js?v=2.2.0-voices';
import { STORY_CHOICES, storyPicture } from './story-choices.js';

const word = id => WORDS.find(entry => entry.id === id);
const guides = ['luli', 'bobi', 'tofi'];
const names = ['לוּלִי', 'בּוֹבִּי', 'טוֹפִי'];
const row = (items, draw) => items.map(draw).join('');
const rotate = (items, n) => items.slice(n % items.length).concat(items.slice(0, n % items.length));
const picture = (id, cls) => art(id, 'tale-art ' + cls);
const token = id => `<span class="tale-token">${art(id)}</span>`;
const sky = '<i class="tale-cloud"></i><i class="tale-cloud distant"></i>';
const flags = '<div class="tale-flags" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
const canopy = '<div class="tale-canopy"></div>';
const markedBall = id => `<span class="tale-ball">${token(id)}</span>`;
export function placementPicture(plan, target) {
  return plan.level === 'lost-ball' && target === 'ball' ? markedBall(storyPicture(plan)) : art(target);
}

const kite = id => `<span class="tale-kite">${token(id)}</span>`;

const prompts = {
  picnic: 'אֵיזֶה פְּרִי נְחַלֵּק לַחֲבֵרִים?',
  'lost-ball': 'אֵיזֶה סִימָן יַעֲזֹר לָנוּ לִמְצֹא אֶת הַכַּדּוּר?',
  garden: 'אֵיזֶה פֶּרַח נִשְׁתֹּל בַּגִּנָּה?',
  'shared-book': 'מִי יֵצֵא לְטִיּוּל בַּסֵּפֶר שֶׁלָּנוּ?',
  'toy-workshop': 'אֵיזֶה צַעֲצוּעַ נְסַדֵּר עַל הַמַּדָּף?',
  'fruit-stand': 'מָה נִבְחַר לַסַּל שֶׁל לוּלִי?',
  'after-rain': 'מָה נְצַיֵּר עַל הָעֲפִיפוֹן?',
  'little-party': 'בְּמָה נְקַשֵּׁט אֶת הַמְּסִבָּה?',
  'garden-concert': 'בְּאֵיזֶה כְּלִי נְנַגֵּן עוֹד פַּעַם בַּסּוֹף?',
  'treasure-map': 'אֵיפֹה נַחְבִּיא אֶת הָאוֹצָר?',
};

export function scenery(book) {
  switch (book) {
    case 'toy-workshop': case 'shared-book': return '<i class="tale-window"></i>';
    case 'garden-concert': case 'little-party': return flags;
    case 'fruit-stand': return canopy;
    case 'treasure-map': return '<i class="tale-compass" aria-hidden="true">✧</i>';
    default: return sky;
  }
}

export function storyBookmark(plan) {
  if (!plan.index) return '';
  const id = storyPicture(plan);
  return `<span class="tale-bookmark" role="img" aria-label="${word(id).he}" data-keepsake="${id}">${token(id)}</span>`;
}

export function storyTray(plan, guide) {
  const id = storyPicture(plan);
  const sample = plan.level === 'lost-ball' ? markedBall(id) :
    plan.level === 'after-rain' ? kite(id) : art(id);
  return `<div class="tale-stage tale-intro" aria-hidden="true">${scenery(plan.level)}
      ${pup(guide,'tale-host')}<div class="tale-thought">${sample}</div></div>
    <p class="journey-instruction">${prompts[plan.level]}</p>
    <div class="tale-tray" role="group" aria-label="${prompts[plan.level]}">
      ${row(STORY_CHOICES[plan.level], option => `<button data-j="story-choice" data-choice="${option}" aria-pressed="${option === id}">
        ${art(option)}<span>${word(option).pointed}</span>${option === id ? uiIcon('check') : ''}</button>`)}
    </div>`;
}

// Everything after the last answer is free play. The UI keeps its own moves,
// independent of the saved page, learning observations and award transaction.
export function startEnding(turn = 0) {
  return { hits: [], turn, retry: false };
}

export function storyEnding(plan, questions, play) {
  const book = plan.level, chosen = storyPicture(plan), options = STORY_CHOICES[book];
  const order = (items) => rotate(items, (plan.seed >>> 0) + play.turn);
  const moves = new Map();
  const { hits } = play, n = hits.length;
  let scene, prompt, success, goal;
  function button(key, label, content, cls, { ok = true, sound, used = false } = {}) {
    if (!used && n !== goal) moves.set(String(key), { ok, sound });
    return `<button class="tale-touch ${cls}${used ? ' used' : ''}" data-j="story-play" data-move="${key}"
      aria-label="${label}" ${used || n === goal ? 'disabled' : ''}>${content}</button>`;
  }

  switch (book) {
    case 'picnic':
      goal = 3;
      prompt = 'נִגַּע בְּכָל צַלַּחַת וּנְחַלֵּק אֶת הַפְּרִי.';
      success = 'לְכֻלָּם יֵשׁ פְּרִי. בְּתֵאָבוֹן!';
      scene = sky + '<div class="tale-cloth"></div><div class="tale-row picnic-guests">' +
        row(guides, (guide, i) => {
          const used = hits.includes(guide);
          return button(guide, `צַלַּחַת שֶׁל ${names[i]}`, pup(guide) +
            `<span class="tale-plate">${used ? art(chosen) : '+'}</span>`,
            'picnic-guest', { used, sound: `number-${n + 1}` });
        }) + '</div>';
      break;
    case 'lost-ball':
      goal = 1;
      prompt = `אֵיפֹה הַכַּדּוּר עִם הַסִּימָן ${word(chosen).pointed}?`;
      success = 'לוּלִי מָצְאָה אֶת הַכַּדּוּר שֶׁלָּהּ!';
      scene = sky + pup('luli', 'tale-friend') + (n ?
        `<div class="tale-found">${markedBall(chosen)}</div>` :
        '<div class="tale-row tale-balls">' + row(order(options), id =>
          button(id, `כַּדּוּר עִם ${word(id).pointed}`, markedBall(id), 'ball-pick',
            { ok: id === chosen, sound: 'he-ball' })) + '</div>');
      break;
    case 'garden':
      goal = 3;
      prompt = 'נַשְׁקֶה כָּל שָׁתִיל בִּנְגִיעָה.';
      success = 'הַפְּרָחִים פָּרְחוּ וּפַרְפַּר בָּא לְבַקֵּר!';
      scene = sky + (n === goal ? picture('butterfly', 'tale-visitor') : picture('watering-can','tale-water')) +
        '<div class="tale-row flower-bed">' + row(['a','b','c'], (key, i) => {
          const used = hits.includes(key);
          return button(key, `שָׁתִיל ${i + 1}`, (used ? art(chosen) : '<i class="tale-sprout"></i>') +
            '<i class="tale-pot"></i>', 'tale-plant', { used, sound: n === 2 ? 'he-butterfly' : 'he-' + chosen });
        }) + '</div>';
      break;
    case 'shared-book': {
      goal = 3;
      prompt = ['נִפְתַּח אֶת הַסֵּפֶר בִּנְגִיעָה.', 'לְיַד הַבַּיִת. נַהֲפֹךְ דַּף!', 'מִתַּחַת לָעֵץ. נַהֲפֹךְ דַּף!'][n];
      success = 'עַל הַגֶּשֶׁר. כָּאן נִגְמָר הַטִּיּוּל!';
      const pages = ['book', 'house', 'tree', 'bridge'];
      const spread = `<span class="tale-pages page-${n}">${art(pages[n])}${art(chosen, 'tale-hero')}</span>`;
      scene = scenery(book) + pup(guides[n % 3], 'tale-reader') +
        button('page', prompt || success, spread, 'tale-book', { used: n === goal, sound: 'he-' + pages[n+1] });
      break;
    }
    case 'toy-workshop': {
      goal = 3;
      prompt = `נִמְצָא שְׁלוֹשָׁה צַעֲצוּעִים כְּמוֹ בַּתְּמוּנָה. מָצָאנוּ ${n} מִתּוֹךְ 3.`;
      success = 'כָּל הַצַּעֲצוּעִים שֶׁבָּחַרְנוּ עַל הַמַּדָּף!';
      const [a,b] = options.filter(id => id !== chosen);
      scene = '<div class="toy-shelf">' + row([0,1,2], i => `<span>${i < n ? art(chosen) : ''}</span>`) +
        '</div><div class="tale-row tale-toys">' + row(order([chosen,a,chosen,b,chosen]), (id,i) =>
          button(i, `${word(id).pointed} ${i + 1}`, art(id), 'tale-toy',
            { used: hits.includes(String(i)), ok: id === chosen, sound: `number-${n + 1}` })) + '</div>';
      break;
    }
    case 'fruit-stand': {
      goal = 2;
      const shopping = [chosen, 'orange-fruit'];
      prompt = n ? 'נֹסִיף תַּפּוּז לַסַּל.' : `נָשִׂים בַּסַּל ${word(chosen).pointed}.`;
      success = 'הַסַּל שֶׁל לוּלִי מוּכָן!';
      scene = canopy + `<div class="tale-basket">${art('basket')}${row(hits, id => art(id))}</div>` +
        (n === goal ? pup('luli', 'tale-shopper') :
        '<div class="tale-row tale-fruits">' + row(order([...options, 'orange-fruit']), id =>
          button(id, word(id).pointed, art(id), 'tale-fruit',
            { used: hits.includes(id), ok: id === shopping[n], sound: 'he-' + id })) + '</div>');
      break;
    }
    case 'after-rain':
      goal = 3;
      prompt = n ? 'נִגַּע בָּעֲפִיפוֹן וְהוּא יָעוּף גָּבוֹהַּ יוֹתֵר!' : 'נִגַּע בַּשֶּׁמֶשׁ וְנַפְסִיק אֶת הַגֶּשֶׁם.';
      success = 'הָעֲפִיפוֹן עָף מֵעַל לַקֶּשֶׁת!';
      scene = sky + (n ? picture('rainbow', 'tale-rainbow') +
        button('fly', word('kite').pointed, kite(chosen), 'tale-fly flight-' + n, { used: n === goal, sound: n === 2 ? 'he-rainbow' : 'he-kite' }) :
        '<i class="tale-rain"></i>' + button('sun', word('sun').pointed, art('sun'),'tale-sun',{ sound: 'he-sun' })) +
        pup('luli','tale-pilot');
      break;
    case 'little-party':
      goal = 3;
      prompt = 'נִגַּע בַּבָּלוֹנִים וּנְגַלֶּה אֶת הַקִּשּׁוּטִים!';
      success = 'הַקִּשּׁוּטִים מוּכָנִים. הִנֵּה הָעוּגָה!';
      scene = flags + '<div class="tale-row tale-balloons">' +
        row(order(['pink','gold','mint']), (key, i) => {
          const used = hits.includes(key);
          return button(key, `בָּלוֹן ${i + 1}`, used ? art(chosen) : '<i></i>', 'tale-balloon ' + key,
            { used, sound: n === 2 ? 'he-cake' : 'he-' + chosen });
        }) + '</div>' + (n === goal ? picture('cake', 'tale-cake') : '');
      break;
    case 'garden-concert': {
      // Each route has its own musicians. The fourth note is the child's encore.
      const band = questions.map(q => q.page.target).filter(id => [...options,'trumpet'].includes(id));
      const song = [...band, chosen];
      const player = { drum:'bobi', flute:'luli', guitar:'tofi', trumpet:'luli' };
      goal = song.length;
      prompt = n === band.length ? 'וְעוֹד פַּעַם בַּכְּלִי שֶׁבָּחַרְנוּ!' : 'עַכְשָׁו נְנַגֵּן בַּכְּלִי הַמּוּאָר.';
      success = 'אֵיזוֹ מַנְגִּינָה נֶהֱדֶרֶת!';
      scene = flags + '<div class="tale-row tale-band">' +
        row(song, (id,i) => button(i, `${word(id).pointed} ${i + 1}`, pup(player[id]) + art(id),
          'tale-player' + (i === n ? ' now' : ''), { used: i < n, ok: i === n, sound: 'play-' + id })) + '</div>';
      break;
    }
    case 'treasure-map':
      goal = 2;
      prompt = n ? 'נִפְתַּח אֶת הַתֵּבָה בִּנְגִיעָה!' : `נְחַפֵּשׂ בַּמַּפָּה אֶת הַסִּימָן ${word(chosen).pointed}.`;
      success = 'מָצָאנוּ אֶת הַכֶּתֶר!';
      scene = scenery(book) + `<svg class="tale-trail" viewBox="0 0 300 180" preserveAspectRatio="none" aria-hidden="true"><path d="M38 58C30 170 138 156 153 95S265 47 251 112" fill="none" stroke="#aa5b30" stroke-linecap="round" stroke-width="3" stroke-dasharray="3 8"/></svg>` +
        (n ? picture(chosen, 'tale-landmark') + button('chest', 'תֵּבָה', art('box') +
          (n === goal ? art('crown') : ''), 'tale-chest', { used: n === goal, sound: 'he-crown' }) :
        row(order(options), id => button(id, word(id).pointed, art(id), 'tale-location',
          { ok: id === chosen, sound: 'he-' + id })));
      break;
  }

  const finished = n === goal;
  if (finished) moves.set('again', { ok: true });
  const sparkle = finished ? '<div class="tale-sparkles" aria-hidden="true">✦<i>✧</i>✦</div>' : '';
  const replay = finished ? `<button data-j="story-play" data-move="again" class="tale-again">${uiIcon('again')} שׁוּב</button>` : '';
  const html = `<div class="tale-stage tale-finale${finished ? ' tale-finished' : ''}" data-keepsake="${chosen}">
      ${scene}${sparkle}${storyBookmark(plan)}</div>
    <div class="tale-caption"><p>${finished ? success : (play.retry ? 'נְנַסֶּה שׁוּב. ' : '') + prompt}</p>${replay}</div>`;
  return { html, moves };
}
