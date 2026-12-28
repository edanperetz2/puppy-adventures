import { art } from './art.js';
import { stickerDefinition } from './stickers.js';
import { buddyIcon } from './sticker-shelf.js';

export function buddyButton(id, className = '') {
  const info = stickerDefinition(id);
  if (!info) return '';
  return `<button type="button" class="travel-buddy ${className}" data-action="sticker-play" data-buddy
    data-sticker="${id}" aria-label="איתי במסע · ${info.name} · משחק ובחירה" aria-haspopup="dialog">
    ${art(id)}<i aria-hidden="true">${buddyIcon}</i>
  </button>`;
}

export function buddyResponse(clip) {
  if (clip === 'complete' || clip === 'complete-all') return 'win';
  if (/^correct-[123]$/.test(clip) || clip === 'bridge-cross') return 'cheer';
  if (clip === 'try-again') return 'encourage';
  return null;
}

const lines = {
  cheer: ['יֵשׁ!', 'כָּל הַכָּבוֹד!', 'נֶהֱדָר!'],
  encourage: ['נְנַסֶּה יַחַד', 'אֲנִי אִתָּךְ'],
  win: ['הִצְלַחְנוּ בְּיַחַד!', 'אֵיזוֹ הַרְפַּתְקָה!'],
};

// Feedback follows the game's own events even with sound turned off. It
// never starts audio, takes focus, or sits over the answer controls.
export function buddyFeedback(root, pointed, motion) {
  let timer, current, turn = 0;
  const clear = () => {
    clearTimeout(timer);
    current?.remove();
    current = null;
  };
  function react(clip) {
    const kind = buddyResponse(clip);
    const button = root.querySelector('header [data-buddy]');
    if (!button || !kind || document.querySelector('dialog[open]')) return;
    clear();
    const el = document.createElement('div');
    el.className = 'buddy-response ' + kind;
    el.setAttribute('aria-hidden','true');
    const line = lines[kind][turn++ % lines[kind].length];
    const text = pointed() ? line : line.replace(/[\u0591-\u05c7]/g,'');
    const away = button.getBoundingClientRect().top < 0;
    el.innerHTML = `${away ? art(button.dataset.sticker) : ''}<strong>${text}</strong>`;
    if (away) el.classList.add('away');
    (away ? root : button.parentElement).append(el);
    if (motion()) {
      const target = away ? el : button;
      const frames = kind === 'encourage' ? ['none','rotate(12deg)','rotate(-8deg)','none']
        : ['none','translateY(-8px) scale(1.15) rotate(-14deg)','translateY(2px) rotate(9deg)','none'];
      target.animate(frames.map(transform=>({transform})), { duration:560, iterations:kind==='win'?2:1 });
    }
    current = el;
    timer = setTimeout(clear, kind === 'win' ? 2050 : 1250);
  }
  return { clear, react };
}
