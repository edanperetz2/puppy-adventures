import { CATALOG, GROUPS, findActivities } from './activity-catalog.js';
import { applyHebrewText } from './hebrew-display.js';
import { art, uiIcon } from './art.js';
import { GUIDE_EXTRAS } from './guide-content.js';
import { companionStickers } from './companion-stickers.js';

// The header must also work while an older installed game still serves art.js.
export const GUIDE_ICON = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6ZM12 6V21M5 8Q7 7 9 9M15 9Q17 7 19 8M5 12Q7 11 9 13M15 13Q17 11 19 12"/></g></svg>';

export const GUIDE_IMAGE = Object.freeze({ src: './assets/game-guide-current.webp', width: 2172, height: 1620, panelWidth: 1086 });
const symbol = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const searchIcon = symbol('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>');
const playIcon = symbol('<path fill="currentColor" d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z"/>');
const star = symbol('<path fill="#ffcf42" stroke="#ae620d" stroke-width="1.4" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>');
const topics = new Map(GROUPS.map(topic => [topic.id, topic]));
const words = {
  he: {
    title: 'מדריך המשחק', search: 'חיפוש בעברית או באנגלית', clear: 'ניקוי החיפוש',
    all: 'הכול', sticker: 'עם מדבקה', free: 'משחק חופשי', groups: 'בוחרות נושא', plays: 'משחקים',
    one: 'משחק אחד', back: 'לכל הנושאים', listen: 'שמיעת דוגמה בעברית', next: 'מומלץ לך',
    start: 'בואי נשחק', empty: 'לא מצאנו משחק מתאים', reset: 'לכל המשחקים', results: 'תוצאות החיפוש',
    close: 'חזרה למשחק', poster: 'המפה המלאה', download: 'להורדת המפה', noAudio: 'ההקלטה לא זמינה כרגע.',
    zoomIn: 'הגדלה', zoomOut: 'הקטנה', size: 'גודל תצוגה', full: 'האלבום מלא. אפשר להמשיך לשחק בכל המשחקים.',
    switch: 'לעבור למשחק אחר?', stay: 'להישאר כאן', go: 'לעבור',
  },
  en: {
    title: 'Game guide', search: 'Search in English or Hebrew', clear: 'Clear search',
    all: 'All', sticker: 'Earn a sticker', free: 'Free play', groups: 'Pick a topic', plays: 'games',
    one: 'One game', back: 'All topics', listen: 'Listen to a Hebrew preview', next: 'Picked for you',
    start: 'Play now', empty: 'No games found', reset: 'Show all games', results: 'Search results',
    close: 'Back to the game', poster: 'Full map', download: 'Download map', noAudio: 'Recording unavailable.',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', size: 'Zoom level', full: 'Album full. You can still play every game.',
    switch: 'Switch games?', stay: 'Stay here', go: 'Switch',
  },
};

function thumbnail(item) {
  if (item.group === 'stories') return `<span class="guide-thumb guide-story-art" data-journey="stories" data-level="${item.route.level}" aria-hidden="true"></span>`;
  const picture = ['stitch', 'pikachu'].includes(item.id)
    ? `<img src="./assets/home-${item.id === 'stitch' ? 'stitch.webp' : 'pikachu.png'}" alt="">`
    : art(item.icon);
  return `<span class="guide-thumb" data-cover="${item.group}" aria-hidden="true">${picture}</span>`;
}

// A guide visit is independent of the active lesson. Search, filters, preview
// audio and zoom are ephemeral, and closing the dialog never remounts the game.
export function createGuide({ launch, dismiss, listen, silence }) {
  const dialog = document.createElement('dialog');
  dialog.id = 'game-guide';
  dialog.className = 'game-guide';
  dialog.setAttribute('aria-labelledby', 'game-guide-title');
  dialog.innerHTML = `<div class="guide-head">
      <h2 id="game-guide-title">${GUIDE_ICON}<span></span></h2>
      <div class="guide-langs"><button data-guide="he" lang="he">עברית</button><button data-guide="en" lang="en">English</button></div>
      <button class="circle-button" data-guide="close">${uiIcon('close')}</button>
    </div>
    <div class="guide-find">
      <label>${searchIcon}<input type="search" maxlength="80" dir="auto" autocomplete="off" spellcheck="false"></label>
      <button data-guide="clear" hidden>${uiIcon('close')}</button>
    </div>
    <div class="guide-filters" role="group">
      <button data-reward="all"></button><button data-reward="sticker"></button><button data-reward="free"></button>
    </div>
    <div class="guide-text" tabindex="0" role="region"></div>
    <div class="guide-viewport" tabindex="0" role="region" dir="ltr" hidden>
      <img class="guide-image" width="${GUIDE_IMAGE.width}" height="${GUIDE_IMAGE.height}" alt="חבורת ההרפתקאות · Puppy Adventures">
      <p class="guide-load-error" hidden>התמונה לא נטענה. אפשר לנסות שוב כשיש חיבור לאינטרנט.</p>
    </div>
    <div class="guide-foot">
      <button data-guide="fit">${GUIDE_ICON} <span></span></button>
      <a href="${GUIDE_IMAGE.src}" download="puppy-adventures-guide.webp" hidden></a>
      ${companionStickers()}
      <div class="guide-zoom" dir="ltr"><button data-guide="out">−</button><output aria-live="polite"></output><button data-guide="in">+</button></div>
    </div>
    <p class="guide-notice" role="status"></p>
    <div class="guide-confirm" hidden><div role="alertdialog" aria-labelledby="guide-switch"><h3 id="guide-switch"></h3>
      <p></p><button data-guide="stay"></button><button data-guide="go"></button></div></div>`;
  document.body.append(dialog);
  const get = selector => dialog.querySelector(selector);
  const tool = name => get('[data-guide="' + name + '"]');
  const reader = get('.guide-text'), viewport = get('.guide-viewport'), image = get('.guide-image');
  const search = get('input'), filters = get('.guide-filters'), confirm = get('.guide-confirm');
  const notice = get('.guide-notice');
  let language = 'he', reward = 'all', group = '', scale = 1, textSize = 1;
  let options, opener, previousOverflow, pending, audioButton, restoreFocus, lastScroll = 0;
  const label = () => words[language];
  const count = n => n === 1 ? label().one : n + ' ' + label().plays;

  function translate() {
    const t = label();
    dialog.dir = language === 'he' ? 'rtl' : 'ltr';
    dialog.lang = language;
    get('h2 span').textContent = t.title;
    reader.setAttribute('aria-label', t.title);
    viewport.setAttribute('aria-label', t.poster);
    search.placeholder = t.search;
    search.setAttribute('aria-label', t.search);
    for (const key of ['en', 'he']) tool(key).setAttribute('aria-pressed', String(!reader.hidden && key === language));
    for (const [key, text] of Object.entries({ close:t.close, clear:t.clear, in:t.zoomIn, out:t.zoomOut })) tool(key).setAttribute('aria-label', text);
    get('output').setAttribute('aria-label', t.size);
    get('.guide-foot a').textContent = t.download;
    get('[data-guide="fit"] span').textContent = t.poster;
    get('#guide-switch').textContent = t.switch;
    tool('stay').textContent = t.stay;
    tool('go').textContent = t.go;
    filters.setAttribute('aria-label', t.plays);
    for (const button of filters.children) button.innerHTML = (button.dataset.reward === 'sticker' ? star : '') + t[button.dataset.reward];
  }

  function stopPreview() {
    audioButton?.setAttribute('aria-pressed', 'false');
    audioButton = null;
    notice.textContent = '';
    silence();
  }
  async function preview(button) {
    const same = audioButton === button;
    stopPreview();
    if (same) return;
    audioButton = button;
    button.setAttribute('aria-pressed', 'true');
    const played = await listen(CATALOG[button.dataset.preview].intro);
    if (audioButton !== button) return;
    button.setAttribute('aria-pressed', 'false');
    audioButton = null;
    if (!played) notice.textContent = label().noAudio;
  }

  function card(item) {
    const [title, detail] = item[language];
    const t = label();
    const badge = item.sticker ? (options.full ? '' : star + t.sticker) : t.free;
    return `<article class="guide-game">
      <a href="#play/${item.id}" data-play="${item.id}">${thumbnail(item)}
        <span class="guide-info"><strong>${title}</strong><span>${detail}</span>
          ${badge ? `<small class="${item.sticker ? 'guide-prize' : ''}">${badge}</small>` : ''}
        </span><span class="guide-play">${playIcon}</span></a>
      ${item.intro ? `<button class="guide-listen" data-preview="${item.id}" aria-label="${t.listen} · ${title}" aria-pressed="false">${uiIcon('sound')}</button>` : ''}
    </article>`;
  }

  function spotlight(item) {
    const t = label();
    return `<a class="guide-pick" href="#play/${item.id}" data-play="${item.id}" data-subject="${item.group}">
      <i aria-hidden="true"></i><span>${star}${t.next}</span><strong>${item[language][0]}</strong><b>${playIcon}${t.start}</b></a>`;
  }

  function draw() {
    stopPreview();
    const t = label();
    const query = search.value.trim();
    const matches = findActivities({ group, query, reward });
    search.dir = search.value ? 'auto' : dialog.dir;
    tool('clear').hidden = !search.value;
    for (const b of filters.children) b.setAttribute('aria-pressed', String(b.dataset.reward === reward));
    const heading = (title, back) => `<div class="guide-label">${back ? `<button data-guide="topics">${uiIcon('arrow')}${t.back}</button>` : ''}
      <h3 tabindex="-1">${title}</h3><span role="status">${count(matches.length)}</span></div>`;
    if (!query && !group) {
      const tiles = GROUPS.map(topic => {
        const size = matches.filter(item => item.group === topic.id).length;
        return size ? `<button class="guide-topic" data-topic="${topic.id}" data-cover="${topic.id}">
          <i aria-hidden="true"></i><strong>${topic[language][0]}</strong><span>${count(size)} ${uiIcon('arrow')}</span></button>` : '';
      }).join('');
      const [parent, info] = GUIDE_EXTRAS.find(item => item.id === 'parents')[language];
      reader.innerHTML = (reward === 'all' ? spotlight(options.pick) : '') + heading(t.groups, false)
        + `<div class="guide-topics">${tiles}</div><details class="guide-parent"><summary>${parent}</summary><p>${info}</p></details>`;
    } else {
      const topic = topics.get(group);
      reader.innerHTML = heading(topic ? topic[language][0] : t.results, true)
        + (topic ? `<p class="guide-explain">${topic[language][1]}</p>` : '')
        + (matches.length ? `<div class="guide-games">${matches.map(card).join('')}</div>`
          : `<div class="guide-empty">${searchIcon}<strong>${t.empty}</strong><button data-guide="reset">${t.reset}</button></div>`);
    }
    if (options.full) reader.insertAdjacentHTML('afterbegin', `<p class="guide-full">${t.full}</p>`);
    if (language === 'he') applyHebrewText(reader, options.nikud);
    reader.scrollTop = 0;
  }

  function zoom(next, center = true) {
    const [min, max] = reader.hidden ? [0.1, 3] : [0.85, 2];
    const previousScale = scale;
    scale = Math.max(min, Math.min(max, next));
    get('output').value = Math.round(scale * 100) + '%';
    tool('out').disabled = scale <= min;
    tool('in').disabled = scale >= max;
    if (!reader.hidden) {
      textSize = scale;
      reader.style.fontSize = scale + 'rem';
      return;
    }
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / previousScale;
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / previousScale;
    image.style.width = Math.round(GUIDE_IMAGE.width * scale) + 'px';
    image.style.height = Math.round(GUIDE_IMAGE.height * scale) + 'px';
    viewport.scrollLeft = center ? x * scale - viewport.clientWidth / 2 : 0;
    viewport.scrollTop = center ? y * scale - viewport.clientHeight / 2 : 0;
  }

  function showPoster(show) {
    stopPreview();
    reader.hidden = show;
    filters.hidden = show;
    get('.guide-find').hidden = show;
    viewport.hidden = !show;
    get('.guide-foot a').hidden = !show;
    tool('fit').hidden = show;
    translate();
    if (show) {
      if (!image.hasAttribute('src')) image.src = GUIDE_IMAGE.src;
      zoom(Math.min(1, (viewport.clientWidth - 2) / GUIDE_IMAGE.width, (viewport.clientHeight - 2) / GUIDE_IMAGE.height), false);
      viewport.focus();
    } else zoom(textSize);
  }

  function hideConfirm() {
    pending = null;
    confirm.hidden = true;
    for (const node of dialog.children) node.inert = false;
    restoreFocus?.focus({ preventScroll: true });
    restoreFocus = null;
  }

  function close() {
    if (!dialog.open) return;
    lastScroll = reader.scrollTop;
    stopPreview();
    if (pending) hideConfirm();
    dialog.close();
    document.body.style.overflow = previousOverflow;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }

  function choose(item, link) {
    if (options.confirm && !pending) {
      stopPreview();
      pending = item;
      restoreFocus = link;
      get('.guide-confirm p').textContent = item[language][0];
      for (const node of dialog.children) node.inert = node !== confirm;
      confirm.hidden = false;
      tool('stay').focus();
      return;
    }
    const personal = (link || restoreFocus)?.classList.contains('guide-pick');
    close();
    launch(item, personal ? options.recommendation : undefined);
  }

  search.addEventListener('input', () => { group = ''; draw(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); if (pending) hideConfirm(); else dismiss(); });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button,a');
    if (!button) {
      if (event.target === dialog && !pending) {
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dismiss();
      }
      return;
    }
    const { guide, topic, play, reward:filter, preview:id } = button.dataset;
    if (play) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(CATALOG[play], button);
    } else if (id) void preview(button);
    else if (filter) {
      reward = filter;
      draw();
    } else if (topic) {
      group = topic;
      draw();
      get('.guide-label h3').focus({ preventScroll: true });
    } else if (guide === 'topics' || guide === 'reset') {
      const previous = group;
      if (guide === 'reset') reward = 'all';
      group = search.value = '';
      draw();
      (get('[data-topic="' + previous + '"]') || get('.guide-label h3')).focus();
    } else if (guide === 'go') choose(pending);
    else if (guide === 'stay') hideConfirm();
    else if (guide === 'close') dismiss();
    else if (guide === 'clear') {
      group = search.value = '';
      search.focus();
      draw();
    } else if (guide === 'he' || guide === 'en') {
      language = guide;
      showPoster(false);
      draw();
    } else if (guide === 'fit') showPoster(true);
    else if (guide === 'in' || guide === 'out') zoom(guide === 'in' ? scale * 1.25 : scale / 1.25);
  });
  image.addEventListener('error', () => { get('.guide-load-error').hidden = false; });
  image.addEventListener('load', () => { get('.guide-load-error').hidden = true; });
  return {
    get visible() { return dialog.open; },
    close,
    open(trigger, settings, restore) {
      if (dialog.open) return;
      options = settings;
      opener = trigger;
      previousOverflow = document.body.style.overflow;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      if (!restore) {
        reward = 'all';
        group = search.value = '';
      }
      showPoster(false);
      draw();
      if (restore) reader.scrollTop = lastScroll;
      tool('close').focus({ preventScroll: true });
    },
  };
}
