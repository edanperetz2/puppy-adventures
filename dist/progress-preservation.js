import { finishSession, sanitizeProgress } from './engine.js?v=2.7.1-pepper';
import { MISSION_IDS } from './content.js';
import { LETTER_MODES } from './letter-progress.js';

export const RESET_KEY = 'puppy-local-reset-v1';
export const LOCAL_FLOOR_KEY = 'puppy-local-album-floor-v1';
export const RECEIPT_PREFIX = 'puppy-award-v1:';
export const roundUuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const localScope = epoch => 'local-' + (epoch || 'original');

export function higherProgress(a, b) {
  const next = sanitizeProgress(a), other = sanitizeProgress(b);
  next.sessions = Math.max(next.sessions, other.sessions);
  next.stars = Math.max(next.stars, other.stars);
  next.clockLessons |= other.clockLessons;
  next.stickers.push(...other.stickers);
  for (const id of MISSION_IDS) {
    next.missions[id] = Math.max(next.missions[id], other.missions[id]);
    for (const key of ['correct', 'assisted']) next.skills[id][key] = Math.max(next.skills[id][key], other.skills[id][key]);
  }
  for (const [language, practice] of Object.entries(next.letterPractice)) {
    practice.start = Math.max(practice.start, other.letterPractice[language].start);
    for (const mode of LETTER_MODES) practice[mode] = practice[mode].map((n, i) => Math.max(n, other.letterPractice[language][mode][i]));
  }
  return sanitizeProgress(next);
}

export function rememberAward(storage, scope, mission, helped, letters, id, length) {
  if (!roundUuid.test(id)) return;
  const key = RECEIPT_PREFIX + scope + ':' + id;
  if (!storage.getItem(key)) storage.setItem(key, JSON.stringify({ id, mission, helped, letters, length, at: Date.now() }));
}

function keysFor(storage, prefix) {
  if (storage.receiptKeys) return storage.receiptKeys(prefix);
  return Array.from({ length: storage.length || 0 }, (_, i) => storage.key(i)).filter(key => key?.startsWith(prefix));
}

export function recoverAwards(storage, scope, progress, awarded = []) {
  const prefix = RECEIPT_PREFIX + scope + ':';
  const ids = new Set(Array.isArray(awarded) ? awarded.filter(id => roundUuid.test(id)) : []), expired = [];
  let result = progress;
  for (const key of keysFor(storage, prefix)) {
    const id = key.slice(prefix.length);
    if (!roundUuid.test(id)) continue;
    try {
      const record = JSON.parse(storage.getItem(key));
      if (!record || record.id !== id) continue;
      if (ids.has(id)) {
        // Once an award has been in the snapshot for a day, its temporary
        // race-recovery record can be removed. The normal ID history remains.
        if (Date.now() - record.at > 86400000) expired.push(key);
        continue;
      }
      if (!Number.isSafeInteger(record.length) || record.length < 1 || record.length > 10
        || !Number.isInteger(record.helped) || record.helped < 0 || record.helped > record.length) continue;
      result = finishSession(result, record.mission, record.helped, record.letters, record.length).progress;
      ids.add(id);
    } catch { /* A malformed auxiliary record cannot discard a valid album. */ }
  }
  return { progress: result, awarded: [...ids].slice(-10000), expired };
}

export function pairingDevice(storage, familyKey) {
  // A denied read does not mean the family was disconnected in another tab.
  const raw = storage.getItem(familyKey);
  try {
    const saved=JSON.parse(raw);
    const code=String(saved?.code || '').toUpperCase().replace(/[\s-]/g,'');
    return /^[0-9A-HJKMNP-TV-Z]{24}$/.test(code) && /^[0-9a-f-]{36}$/i.test(saved?.device) ? saved.device : null;
  }
  catch { return null; }
}

export function mergeAwards(storage, scope, current, currentIds, saved, savedIds) {
  const a = recoverAwards(storage, scope, current, currentIds);
  const b = recoverAwards(storage, scope, saved, savedIds);
  return { progress: higherProgress(a.progress, b.progress),
    awarded: [...new Set([...b.awarded, ...a.awarded])].slice(-10000), expired: b.expired };
}

// Older app versions do not know this key. If an old Home tab later writes a
// game snapshot from before the upgrade, the next launch can still restore
// every previously earned sticker, including legacy nonsequential IDs.
export function readLocalAlbum(storage, epoch, current, ids) {
  const raw = storage.getItem(LOCAL_FLOOR_KEY);
  let saved;
  try { saved = JSON.parse(raw); } catch { /* Replace a damaged backup. */ }
  const scope = localScope(epoch);
  const merged = saved && saved.epoch === epoch
    ? mergeAwards(storage, scope, current, ids, saved.progress, saved.awarded)
    : recoverAwards(storage, scope, current, ids);
  const restored = saved?.epoch === epoch ? saved.restored : undefined;
  return { merged, restored, raw };
}

export function retainLocalAlbum(storage, epoch, current, ids) {
  const { merged, restored, raw } = readLocalAlbum(storage, epoch, current, ids);
  const next = JSON.stringify({epoch, progress:merged.progress, awarded:merged.awarded, restored});
  if (next !== raw) storage.setItem(LOCAL_FLOOR_KEY,next);
  return merged;
}
