import { READING_SCENES } from './reading-advanced.js?v=2.7.0-science';
import { readingMomentArt } from './reading-moment-art.js';
import { furnitureScene } from './reading-furniture-art.js';

const palette = {
  red: ['#e47176', '#f5bec1', '#a94750'], blue: ['#579dce', '#badced', '#36719e'], green: ['#65a575', '#c3dfb9', '#39734b'],
  pink: ['#e9a2c5', '#f7d8e5', '#ae6487'], purple: ['#9d75c3', '#d9c5eb', '#704e90'], yellow: ['#edc85b', '#fff0b3', '#a88429'],
};
const ground = '<ellipse cx="101" cy="185" rx="87" ry="7" fill="#e9e5d9"/>';
const moon = '<path d="M34 25A19 19 0 1 0 59 50A19 19 0 0 1 34 25" fill="#dfc98d"/>';

export function hasReadingScene(id) { return Object.hasOwn(READING_SCENES, id); }

export function paintedReadingObject(object, color, body) {
  if (!palette[color]) return body;
  const [tone, light, shade] = palette[color];
  const replacements = {
    ball: { '#f0b15f': tone, '#6aafa9': light }, flower: { '#e7a4ac': tone }, car: { '#82b5ad': tone },
    butterfly: { '#b49ace': tone, '#edb4c1': light, '#f2c976': light }, bird: { '#85b8cd': tone, '#6ca7c2': tone, '#c0dce5': light },
    star: { '#f3c65c': tone, '#e5aa3b': tone, '#ffedaa': light }, heart: { '#ec859c': tone, '#ffc0ce': light }, balloon: { '#BB1A34': tone },
    door: { '#BF6952': tone, '#AC5640': shade, '#854836': shade }, hat: { '#2B7BB9': tone, '#1C6399': shade, '#50A5E6': tone },
    shoe: { '#DD2E44': tone, '#BE1931': tone, '#A0041E': shade }, kite: { '#55ACEE': tone, '#3B88C3': shade, '#9266CC': light },
    umbrella: { '#bea5d0': tone, '#e6afc3': light, '#d29cb6': shade },
    bucket: { '#88C9F9': tone, '#3B88C3': shade, '#55ACEE': tone, '#004A77': shade },
    chair: { '#A4523A': shade, '#C1694F': tone, '#D99E82': light }, bus: { '#e9bd6b': tone, '#bd975e': shade, '#fff0bc': light },
    cup: { '#eaf5f8': tone, '#7da6b8': shade, '#b6d7e2': light }, pencil: { '#FFCC4D': tone },
    drum: { '#F18F26': tone, '#9D0522': shade, '#FCAB40': light, '#DA2F47': tone },
    shirt: { '#3B88C3': shade, '#55ACEE': tone }, gift: { '#FDD888': light, '#FCAB40': tone },
    backpack: { '#b19ac9': tone, '#a68abb': shade, '#c1aad5': light, '#9e81b5': shade, '#dfafc0': light, '#bd92aa': tone },
  }[object] || {};
  for (const [from, to] of Object.entries(replacements)) body = body.replaceAll(from, to);
  return body;
}

export function sleepingReadingAnimal(markup) {
  return markup
    .replace(/<ellipse cx="(\d+)" cy="(\d+)" rx="5" ry="7" fill="#343247"\/><circle[^>]*\/>/gu, (_, x, y) => `<path d="M${Number(x) - 7} ${y}q7 7 14 0" stroke="#625664" stroke-width="4" stroke-linecap="round"/>`)
    .replace(/<circle cx="151" cy="64" r="5"[^>]*\/>/u, '<path d="M144 63q7 8 14 0" stroke="#625664" stroke-width="4" stroke-linecap="round"/>')
    .replace('<circle cx="145" cy="62" r="5" fill="#423a37"/>', '<path d="M139 61q6 7 12 0" stroke="#625664" stroke-width="4" stroke-linecap="round"/>')
    .replaceAll('class="pup-tail"', '');
}

export function readingScene(id, baseArt) {
  if (!hasReadingScene(id)) return null;
  const spec = READING_SCENES[id];
  const raw = (object, color) => {
    let body = baseArt(object).replace(/^<svg\b[^>]*>/u, '').replace(/<\/svg>$/u, '');
    if (spec.kind === 'moment' && spec.action === 'dream' && spec.object === object) body = sleepingReadingAnimal(body);
    if (object === 'pencil' && spec.kind === 'position' && spec.position === 'on') body = `<g transform="rotate(-45 100 100)">${body}</g>`;
    return paintedReadingObject(object, color, body);
  };
  const place = (body, x, y, size, cls = '') => `<g transform="translate(${x} ${y}) scale(${size / 200})"><g class="${cls}">${body}</g></g>`;
  const at = (object, x, y, size, color, cls = '') => {
    const role = object === spec.object ? 'scene-subject' : object === spec.anchor ? 'scene-landmark' : '';
    return place(raw(object, color), x, y, size, [cls,role].filter(Boolean).join(' '));
  };
  if (spec.kind === 'moment') return readingMomentArt(spec, at);
  const actor = (object, asleep) => {
    if (object === 'cat' || object === 'rabbit') {
      const color = object === 'cat' ? '#dfb381' : '#d9cec6';
      return `<path d="M139 139q35-4 28-31" stroke="${color}" stroke-width="14" stroke-linecap="round"/><ellipse cx="111" cy="137" rx="49" ry="28" fill="${color}"/><path d="M89 151l-18 25m56-24 18 24" stroke="${color}" stroke-width="14" stroke-linecap="round"/>${place(asleep ? sleepingReadingAnimal(raw(object)) : raw(object), 7, 6, 128)}`;
    }
    let body = raw(object);
    if (object === 'bird' && spec.action === 'fly') body = body.replace('M83 94Q139 94 105 136Q75 138 73 110', 'M81 104Q35 68 52 30Q93 46 112 103Q120 126 101 134Z');
    return asleep ? sleepingReadingAnimal(body) : body;
  };
  let body = '';
  if (spec.kind === 'nature') {
    const flying = spec.action === 'fly', jumping = spec.action === 'jump';
    body = ground + at(spec.anchor, 90, 54, 108);
    if (jumping) body += '<path d="M15 148q-2-23 11-37" fill="none" stroke="#ac92ac" stroke-width="4" stroke-dasharray="4 5"/>';
    if (flying) body += '<path d="M4 67q7-16 20-16" fill="none" stroke="#98b1bc" stroke-width="4" stroke-linecap="round"/>';
    if (spec.action === 'walk') body += '<g fill="#c7b797"><ellipse cx="13" cy="171" rx="4" ry="2"/><ellipse cx="23" cy="177" rx="4" ry="2"/><ellipse cx="33" cy="171" rx="4" ry="2"/></g>';
    if (spec.action === 'crawl') body += '<path d="M6 179q11-5 23-1t17-1" fill="none" stroke="#c3c9ad" stroke-width="3" stroke-linecap="round"/>';
    body += place(actor(spec.object, false), flying || jumping ? 0 : 8, flying ? 24 : jumping ? 70 : 93, 100, `scene-${spec.action}`);
  }
  if (spec.kind === 'color') body = at(spec.object, 14, 12, 172, spec.color);
  if (spec.kind === 'count') {
    const positions = spec.count === 2 ? [[13, 56], [105, 56]] : spec.count === 3 ? [[58, 9], [13, 104], [105, 104]] : [[13, 9], [105, 9], [13, 104], [105, 104]];
    body = positions.map(([x, y]) => at(spec.object, x, y, 82, spec.color, spec.flying ? 'scene-flying' : '')).join('');
  }
  if (spec.kind === 'position') {
    body = ground;
    if (spec.anchor === 'chair' || spec.anchor === 'bench' || spec.anchor === 'bed') {
      body += furnitureScene(spec, raw(spec.object, spec.color));
    } else if (spec.anchor === 'table') {
      body += at('table', 43, 64, 148);
      const pos = { on: [84, 40, 58], under: [85, 131, 58], near: [0, 131, 58] }[spec.position];
      body += at(spec.object, ...pos, spec.color);
    } else if (spec.anchor === 'box') {
      body += '<path d="M76 112L94 99H169L183 112V183H76Z" fill="#d7b387"/><path d="M85 113H174V131H85Z" fill="#b78c68"/>';
      const pos = { in: [82, 80, 91], on: [82, 28, 91], near: [0, 110, 83] }[spec.position];
      if (spec.object === 'pencil' && spec.position === 'on') pos[1] = 68;
      body += at(spec.object, ...pos, spec.color);
      if (spec.position === 'in') body += '<path d="M76 131H183V183H76Z" fill="#dab88c"/><path d="M126 136V179" stroke="#c9a37d" stroke-width="3"/>';
      body += '<path d="M76 112L61 125L110 133L126 115M182 112L196 125L150 134L129 115" fill="#e6c69c"/>';
    } else if (spec.anchor === 'flower') {
      body += at('flower', 62, 68, 128);
      const pos = { above: [95, 0, 61], on: [95, 55, 61], near: [0, 120, 61] }[spec.position];
      if (spec.size) { pos[2] = spec.size === 'small' ? 43 : 83; if (spec.position !== 'near') pos[0] = 125 - pos[2] / 2; }
      body += at(spec.object, ...pos, spec.color);
    } else if (spec.anchor === 'tree') {
      body += at('tree', 61, 74, 133);
      if (spec.position === 'on') body += '<path d="M118 100H171" stroke="#a47e5c" stroke-width="5" stroke-linecap="round"/>';
      const pos = { above: [111, 0, 66], on: [105, 41, 68], near: [0, 126, 68] }[spec.position];
      body += at(spec.object, ...pos, spec.color);
    }
  }
  if (spec.kind === 'arrangement') {
    if (spec.anchor === 'table') {
      body = ground + at('table', 10, 30, 180);
      const y = spec.position === 'on' ? 47 : 135;
      const xs = spec.count === 2 ? [56, 108] : [34, 82, 130];
      body += xs.map(x => at(spec.object, x, y, 38)).join('');
    } else if (spec.anchor === 'plate') {
      body = at('plate', 66, 55, 130);
      const positions = spec.position === 'near' ? [[2, 55], [3, 105], [10, 151]] : spec.count === 2 ? [[87, 89], [134, 89]] : [[111, 72], [88, 111], [136, 111]];
      body += positions.map(([x, y]) => at(spec.object, x, y, 37)).join('');
    } else if (spec.anchor === 'basket' || spec.anchor === 'box') {
      // An open container leaves every counted object visible. Matching choices
      // vary its contents and position, so a child must read both details.
      const basket = spec.anchor === 'basket';
      body = ground;
      if (basket) body += '<path d="M94 118Q91 31 141 31Q192 31 190 118" fill="none" stroke="#a47a51" stroke-width="10"/><path d="M84 111H194L181 181H97Z" fill="#e7c48d" stroke="#b58c59" stroke-width="3"/><ellipse cx="139" cy="110" rx="55" ry="37" fill="#aa8057" stroke="#d6b17b" stroke-width="4"/>';
      else body += '<path d="M86 92L102 65H180L195 92V181H86Z" fill="#c69c6c"/><path d="M93 89L105 75H177L188 89V153H93Z" fill="#96714d"/><path d="M86 92L76 74L112 64L125 79M195 92L198 75L165 63L153 78" fill="#e4c293"/>';
      const inside = { 2: [[99, 101], [147, 101]], 3: [[123, 68], [99, 109], [147, 109]], 4: [[99, 68], [147, 68], [99, 109], [147, 109]] };
      const beside = { 2: [[10, 91], [38, 139]], 3: [[10, 59], [37, 108], [7, 153]], 4: [[5, 68], [45, 68], [5, 135], [45, 135]] };
      const positions = (spec.position === 'in' ? inside : beside)[spec.count];
      body += positions.map(([x, y]) => at(spec.object, x, y, 38)).join('');
      if (basket) body += '<path d="M89 147Q139 160 189 147L181 181H97Z" fill="#e0b982" stroke="#b58c59" stroke-width="3"/><path d="M94 159Q139 169 186 159M96 170Q139 180 183 170M109 151L113 181M126 155L128 181M143 156V181M160 155L158 181M177 151L174 181" fill="none" stroke="#be965e" stroke-width="2"/>';
      else body += '<path d="M86 147H195V181H86Z" fill="#d6af7d"/><path d="M139 149V181" stroke="#bd915f" stroke-width="3"/>';
    }
  }
  if (spec.kind === 'travel') {
    body = `${at(spec.anchor, 10, 8, 105)}<path d="M5 182H195" stroke="#c8c1ba" stroke-width="17"/><path d="M8 182H192" stroke="#faf4dc" stroke-width="3" stroke-dasharray="12 12"/>${at('car', 80, 87, 114, spec.color, 'scene-driving')}<path d="M57 143H73M48 154H72" stroke="#d8c9b5" stroke-width="4" stroke-linecap="round"/>`;
  }
  if (spec.kind === 'action') {
    body = ground;
    if (id.startsWith('story-animal-')) body += at('flower', 154, 132, 39);
    if (spec.reference) body += at('flower', 127, 112, 76);
    const size = spec.size === 'small' ? 104 : spec.size === 'big' ? 165 : 164;
    const x = spec.reference ? 3 : 19;
    const lift = spec.action === 'jump' || spec.action === 'fly' ? 30 : 0;
    const y = 185 - size * .88 - lift;
    if (spec.action === 'eat' || spec.action === 'drink') {
      body += place(actor(spec.object, false), 20, 18, 147, 'scene-feeding');
      body += '<path d="M57 153H144L135 181H67Z" fill="#8bb8c5"/><ellipse cx="100" cy="153" rx="43" ry="12" fill="#c6dfe6"/>';
      if (spec.action === 'drink') {
        body += '<ellipse cx="100" cy="153" rx="34" ry="8" fill="#65b6df"/><path d="M89 117q-11 13-4 17q7 3 7-5M114 115q-11 13-4 17q7 3 7-5" fill="#65b6df"/>';
      } else {
        body += '<g fill="#ac825c"><circle cx="76" cy="153" r="5"/><circle cx="91" cy="150" r="5"/><circle cx="108" cy="153" r="5"/><circle cx="123" cy="150" r="5"/></g>';
        const food = spec.food || (spec.object === 'rabbit' ? 'carrot' : spec.object === 'bird' ? 'apple' : 'bone');
        body += at(food, 86, 116, 31);
      }
    } else if (spec.action === 'swim') {
      body += '<ellipse cx="102" cy="158" rx="89" ry="32" fill="#80c5d9" stroke="#5ea4c4" stroke-width="4"/>';
      body += at(spec.object, 45, spec.object === 'dog' ? 62 : 53, 108, undefined, 'scene-flying');
      body += '<path d="M33 147q13-8 26 0m78 7q14-8 28 0M72 171q17-9 34 0m19 1q13-6 26 0" stroke="#d9f5fa" stroke-width="4" stroke-linecap="round"/>';
    } else if (spec.action === 'sleep' && spec.anchor) {
      body += moon + at(spec.anchor, 25, spec.anchor === 'bed' ? 41 : 75, 155);
      const [x, y, width] = spec.anchor === 'bed' ? [43, 74, 73] : spec.anchor === 'nest' ? [60, 73, 75] : [63, 82, 69];
      body += place(sleepingReadingAnimal(raw(spec.object)), x, y, width, 'scene-sleeping');
    } else if (spec.action === 'sleep') {
      body += '<ellipse cx="102" cy="168" rx="78" ry="17" fill="#d8e4e6"/>' + moon;
      const pose = spec.object === 'dog' ? `<g transform="rotate(-75 100 103)">${actor(spec.object, true)}</g>` : actor(spec.object, true);
      body += place(pose, x, 185 - size * .78, size, 'scene-sleeping');
    } else if (spec.action === 'water') {
      body += at(spec.object, 101, 60, 96);
      body += '<path d="M119 137H181L174 181H126Z" fill="#c8866c"/><path d="M115 137H184" stroke="#aa634f" stroke-width="6" stroke-linecap="round"/>';
      body += at('watering-can', 7, 31, 103);
      body += '<path d="M101 78Q132 80 140 119" stroke="#5dadc7" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10"/>';
    } else if (spec.action === 'enter') {
      body += '<path d="M89 182V38H175V182Z" fill="#756075" stroke="#b9715c" stroke-width="10" stroke-linejoin="round"/>';
      body += '<path d="M174 38L195 55V167L174 182Z" fill="#e0a387"/><circle cx="182" cy="108" r="3" fill="#fff1ba"/>';
      body += at(spec.object, 78, 77, 105);
      body += '<path d="M38 146h24m-15 15h21" stroke="#bfa79a" stroke-width="5" stroke-linecap="round"/>';
    } else {
      if (spec.action === 'run') body += '<path d="M8 103H26M2 117H23M8 133H27" stroke="#c9b7cc" stroke-width="5" stroke-linecap="round"/>';
      if (spec.action === 'jump') body += '<path d="M14 151q-4-33 13-53M17 165v-7" stroke="#cbb9d1" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 6"/>';
      if (spec.action === 'fly') body += '<path d="M27 79q24-42 58-19M125 39q28-12 53 20" stroke="#d5d7df" stroke-width="4" stroke-linecap="round"/>';
      const tilt = spec.action === 'run' ? `<g transform="rotate(-13 100 130)">${actor(spec.object, false)}</g>` : actor(spec.object, false);
      body += place(tilt, x, y, size, `scene-${spec.action}`);
    }
  }
  return body;
}
