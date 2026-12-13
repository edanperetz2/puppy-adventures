import { art, pup, uiIcon } from './art.js';

// The drawing follows the pages that were actually completed, including on
// older ten-page routes. Only the optional stamp needs to be saved.
function drawing(memory, stamp, labels, counting) {
  const parts = [];
  const include = (id, name, label, n = 1) => {
    if (!n) return;
    parts.push({ label, html: `<span class="letter-${name}">${art(id).repeat(n)}</span>` });
  };
  if (memory.props.includes('sun')) include('sun', 'sun', 'שמש');
  include('cloud', 'clouds', 'שני עננים', memory.groups.cloud || 0);
  if (memory.props.includes('color-heart-red')) include('color-heart-red', 'heart', 'לב אדום');
  include('flower', 'flowers', 'שלושה פרחים', memory.groups.flower || 0);
  if (memory.props.includes('color-butterfly-blue')) include('color-butterfly-blue', 'butterfly', 'פרפר כחול');
  const stamped = Object.hasOwn(labels, stamp);
  const caption = ['הציור לסבתא', ...parts.map(part => part.label), stamped && 'חותמת ' + labels[stamp]].filter(Boolean).join(', ');
  return `<span class="letter-paper" role="img" aria-label="${caption}">
    <span class="letter-scenery"></span>${parts.map(part => part.html).join('')}
    ${stamped ? `<span class="letter-stamp" data-imprint="${stamp}">${art(stamp)}</span>` : ''}
  </span>${counting}`;
}

export function stampTray(stamps, value) {
  return `<div class="letter-stamps" role="group" aria-label="בחירת חותמת לציור">
    <strong>חוֹתֶמֶת לַצִּיּוּר</strong>
    ${Object.entries(stamps).map(([id, label]) => `<button type="button" data-j="stamp"
      data-stamp="${id}" aria-pressed="${id === value}" aria-label="${label}">${art(id)}</button>`).join('')}
  </div>`;
}

export function toggleLetter(button) {
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'להחזיר את הציור למעטפה' : 'לפתוח את המעטפה');
  button.querySelector('.letter-paper').setAttribute('aria-hidden', String(!open));
}

function delivery(picture, tied, replied) {
  return `<div class="story-scene letter-delivery">
    <button type="button" data-j="letter" aria-expanded="true" aria-label="להחזיר את הציור למעטפה">
      <span class="letter-pocket"></span>${picture}
      <span class="letter-fold"></span>
      <span class="letter-seal">${tied ? art('ribbon') : art('paw')}</span>
      <span class="letter-turn">${uiIcon('arrow')}</span>
    </button>
    ${pup('luli')}
    ${replied ? `<span role="img" aria-label="הכוכב של סבתא ללולי" class="letter-reply">${art('star')}</span>` : ''}
  </div>`;
}

export function letterScene({story, page}, plan, memory, {countObjects, movedObject, dropZones}) {
  const picture = drawing(memory, plan.letterStamp, story.stamps, plan.state.resolved ? '' : countObjects);
  if (page.target === 'star') return delivery(picture, memory.props.includes('ribbon'), plan.state.resolved);
  if (page.task === 'place') {
    return `<div class="story-scene letter-pack ${plan.state.placed ? 'story-changed' : ''}">
      <div class="story-table">${art('table')}</div>
      <div class="story-pup">${pup(story.pup)}</div>${picture}${movedObject}${dropZones}
    </div>`;
  }
  const pencil = memory.props.includes('pencil') ? `<span class="letter-pencil">${art('pencil')}</span>` : '';
  const ribbon = memory.props.includes('ribbon') ? `<span class="letter-ribbon">${art('ribbon')}</span>` : '';
  return `<div class="story-scene letter-desk">
    <div class="letter-easel">${picture}${ribbon}</div>
    ${pup(story.pup)}${pencil}
  </div>`;
}
