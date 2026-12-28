import { subjects, lessons } from './lesson-routes.js';
import { art, uiIcon } from './art.js';
import { buddyButton } from './travel-buddy.js';

const hero = (key,title,subtitle) => `<div class="discover-banner ${key}">
  <div class="discover-picture"></div>
  <div><h1 tabindex="-1">${title}</h1><p>${subtitle}</p></div>
</div>`;

const countBadge = count => `<b data-album-count dir="ltr">${count}</b>`;

// A family sync can change the count in the middle of a lesson. Keep the
// buttons, keyboard focus and current answer in place.
export function updateAlbumCounts(root, count) {
  const value = String(count);
  for (const badge of root.querySelectorAll('[data-album-count]')) {
    if (badge.textContent !== value) badge.textContent = value;
  }
}

export function topbar(key, sound, buddy, count) {
  return `<header class="discover-bar">
    ${buddyButton(buddy)}
    <button class="discover-brand" data-go="home" aria-label="חזרה הביתה">
      ${key==='home'?'<img alt="" src="./assets/icon-192.png">':uiIcon('home')}
      <span>${key==='home'?'חבורת ההרפתקאות':'הביתה'}</span>
    </button>
    <button type="button" class="discover-album" data-go="album"${key==='album'?' aria-current="page"':''}>
      ${uiIcon('album')}<span>המדבקות שלי</span> ${countBadge(count)}
    </button>
    <button class="sound-toggle" data-action="sound" aria-label="${sound?'כיבוי הקול':'הפעלת הקול'}" aria-pressed="${sound}">${uiIcon(sound?'sound':'muted')}</button>
    <button class="discover-parent" data-action="parents" aria-label="להורים">${uiIcon('settings')}<span>להורים</span></button>
  </header>`;
}

export function homeScreen(count) {
  return `<main class="discover" id="main">
    ${hero('hello','הֵיי, אַרְיֵאל!','מָה נְגַלֶּה הַיּוֹם?')}
    <nav class="discover-grid" aria-label="בחירת נושא">
      ${[...Object.keys(subjects),'album'].map(k=>`
        <button data-go="${k}" class="discover-card ${k}">
          <span class="discover-scene"></span>
          <span class="discover-label">${subjects[k]?.title||'המדבקות שלי'}${k==='album'?countBadge(count):''}${uiIcon('arrow')}</span>
        </button>`).join('')}
    </nav>
  </main>`;
}

export function subjectScreen(key) {
  const {title,items}=subjects[key];
  return `<main class="discover" id="main">
    ${hero(key,title,'בְּמָה נְשַׂחֵק?')}
    <nav class="discover-list" aria-label="${title}">
    ${items.map(k=>{
      const [title,desc,icon]=lessons[k];
      return `<button data-go="${k}"><i dir="ltr">${/^[a-z]+$/.test(icon)?art(icon):icon}</i>
        <span>${title}<small>${desc}</small></span>${uiIcon('arrow')}</button>`;
    }).join('')}
    </nav>
  </main>`;
}
