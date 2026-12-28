import { stickerDefinition, stickerPage, isSticker, STICKER_THEMES, STICKERS_PER_PAGE } from './stickers.js';
import { art } from './art.js';

export const SHELF_KEY = 'puppy-sticker-shelf-v1';
export const heartIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21 3.8 13C-3 6 6.8-1.3 12 5.5 17.2-1.3 27 6 20.2 13Z"/></svg>';
export const buddyIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle cx="4" cy="10" r="2.5"/><ellipse cx="9" cy="5.8" rx="2.5" ry="3.2"/><ellipse cx="15" cy="5.8" rx="2.5" ry="3.2"/><circle cx="20" cy="10" r="2.5"/><path d="M12 10C8 10 1 19 7 21Q12 19 17 21C23 19 16 10 12 10"/></svg>';

// Local preferences are never used as evidence of ownership.
export function readShelf(storage, earned) {
  let data;
  try { data = JSON.parse(storage.getItem(SHELF_KEY)); } catch { /* Optional. */ }
  const owned = new Set(earned.filter(isSticker));
  const favorites = Array.isArray(data?.favorites) ? data.favorites.filter(id => owned.has(id)) : [];
  return { favorites: [...new Set(favorites)], buddy: owned.has(data?.buddy) ? data.buddy : null };
}

export function togglePick(storage, earned, id, kind) {
  if (!isSticker(id) || !earned.includes(id) || !['favorite','buddy'].includes(kind)) return false;
  // Read again in case a different tab picked a sticker in the meantime.
  const next = readShelf(storage, earned);
  if (kind === 'buddy') next.buddy = next.buddy === id ? null : id;
  else if (next.favorites.includes(id)) next.favorites = next.favorites.filter(x => x !== id);
  else next.favorites.unshift(id);
  try { storage.setItem(SHELF_KEY, JSON.stringify(next)); return true; }
  catch { return false; }
}

export function shelfPage(earned, picks, filter, requested) {
  if (filter === 'all') return stickerPage(earned, requested);
  const owned = new Set(earned.filter(isSticker));
  const ids = filter === 'favorites'
    ? picks.favorites.filter(id => owned.has(id))
    : [...owned].filter(id => String(stickerDefinition(id).theme) === filter);
  const pageCount = Math.max(1, Math.ceil(ids.length / STICKERS_PER_PAGE));
  const index = Math.min(pageCount - 1, Math.max(0, Number.isInteger(requested) ? requested : 0));
  const start = index * STICKERS_PER_PAGE;
  const entries = ids.slice(start, start + STICKERS_PER_PAGE).map(id =>
    ({ id, number: stickerDefinition(id).index + 1, unlocked:true }));
  return { collected:owned.size, total:ids.length, entries, index, pageCount, start, end:start + entries.length };
}

export function shelfControls(earned, picks, filter) {
  const counts = STICKER_THEMES.map(() => 0);
  for (const id of earned) {
    const definition = stickerDefinition(id);
    if (definition) counts[definition.theme]++;
  }
  return `<section class="album-filters" aria-label="בחירת מדבקות">
    <button data-action="shelf" data-filter="all" aria-pressed="${filter==='all'}">כל האלבום</button>
    <button data-action="shelf" data-filter="favorites" aria-pressed="${filter==='favorites'}">${heartIcon} אהובות <b>${picks.favorites.length}</b></button>
    <label class="shelf-themes">${art('rainbow')}
      <select data-shelf-theme aria-label="המדבקות שלי לפי נושא">
        <option value="all">לפי נושא</option>
        ${STICKER_THEMES.map((name, i) => counts[i] ? `<option value="${i}" ${filter===String(i)?'selected':''}>${name} · ${counts[i]}</option>` : '').join('')}
      </select>
    </label>
  </section>`;
}

export function shelfStamps(id, picks) {
  return `${picks.favorites.includes(id) ? `<span class="shelf-stamp loved" aria-hidden="true">${heartIcon}</span>` : ''}
    ${picks.buddy===id ? `<span class="shelf-stamp joined" aria-hidden="true">${buddyIcon}</span>` : ''}`;
}
