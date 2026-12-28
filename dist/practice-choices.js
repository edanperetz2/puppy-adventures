import { uiIcon } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { ENGLISH_WORDS, singleWordClip } from './journey.js?v=2.2.5-practice';

const labels = {
  together: 'נְתַרְגֵּל בְּיַחַד',
  revisit: 'זְמַן לַחֲזָרָה',
  resume: 'מַמְשִׁיכוֹת',
  step: 'צַעַד קָדִימָה',
  explore: 'נְגַלֶּה',
};
const subjects = { english: 'אַנְגְּלִית', hebrew: 'עִבְרִית', math: 'מִסְפָּרִים' };
export const pickLabel = ({ activity, kind }) => labels[kind] + ' · ' + subjects[activity.group];

export function practiceSample({ activity, focus }) {
  if (activity.group === 'english' && focus.length) {
    return focus.map(id => singleWordClip(ENGLISH_WORDS.find(word => word.id === id)));
  }
  if (activity.group === 'hebrew' && focus.length) return ['he-' + focus[0]];
  return [activity.intro];
}

function card(pick, index, text) {
  const { activity, reason } = pick;
  const title = text(activity.he[0]);
  return `<li class="idea" data-cover="${activity.group}">
    <button class="idea-play" data-pick="${index}">
      <i aria-hidden="true"></i>
      <span class="idea-copy">
        <span class="idea-note">${text(pickLabel(pick))}</span>
        <strong>${title}</strong>
        <span class="idea-detail">${text(reason)}</span>
      </span>
      <span class="idea-go">${uiIcon('arrow')}</span>
    </button>
    <button class="idea-hear" data-sample="${index}" aria-label="${text('לִשְׁמֹעַ דֻּגְמָה')} · ${title}" aria-pressed="false">${uiIcon('sound')}</button>
  </li>`;
}

// A preview only plays a recording. Keep this snapshot in memory so a sync
// cannot change what a tap means while the child is comparing the cards.
export function showPracticeChoices({ picks, trigger, nikud, listen, silence, launch }) {
  const text = value => hebrewText(value, nikud);
  const sheet = document.createElement('dialog');
  sheet.id = 'practice-choices';
  sheet.setAttribute('aria-labelledby', 'ideas-title');
  sheet.innerHTML = `<div class="ideas-sky">
    <img src="./assets/guide-luli.webp" alt="">
    <div><h2 id="ideas-title" tabindex="-1">${text('הָרַעְיוֹנוֹת שֶׁל לוּלִי')}</h2>
      <p>${text('בְּמָה נְשַׂחֵק הַיּוֹם?')}</p></div>
    <button class="ideas-close" aria-label="${text('סְגִירָה')}">${uiIcon('close')}</button>
  </div>
  <ul>${picks.map((pick, i) => card(pick, i, text)).join('')}</ul>
  <p class="ideas-notice" role="status"></p>`;
  document.body.append(sheet);
  const notice = sheet.querySelector('.ideas-notice');
  let playing, generation = 0;
  function stop() {
    generation++;
    playing?.setAttribute('aria-pressed', 'false');
    playing = null;
    silence();
    notice.textContent = '';
  }
  function close() {
    stop();
    sheet.close();
    sheet.remove();
    trigger.focus({ preventScroll: true });
    window.removeEventListener('popstate', close);
  }
  sheet.addEventListener('cancel', event => { event.preventDefault(); close(); });
  window.addEventListener('popstate', close);
  sheet.addEventListener('click', async event => {
    if (event.target === sheet) {
      const r = sheet.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('.ideas-close')) return close();
    if (button.hasAttribute('data-pick')) {
      close();
      launch(picks[button.dataset.pick]);
      return;
    }
    if (playing === button) return stop();
    stop();
    const request = generation;
    playing = button;
    button.setAttribute('aria-pressed', 'true');
    const ok = await listen(practiceSample(picks[button.dataset.sample]));
    if (request !== generation) return;
    stop();
    if (!ok) notice.textContent = text('הַקּוֹל לֹא נִשְׁמַע. אֶפְשָׁר לְנַסּוֹת שׁוּב.');
  });
  sheet.showModal();
  sheet.querySelector('h2').focus({ preventScroll: true });
}
