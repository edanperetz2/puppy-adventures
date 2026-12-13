import { freshProgress, sanitizeProgress } from './engine.js';
import { LETTER_MODES } from './letter-progress.js';
import { FAMILY_KEY, GAME_KEY } from './profiles.js';
import { LOCAL_FLOOR_KEY, RESET_KEY, higherProgress, readLocalAlbum, roundUuid } from './progress-preservation.js';

const FORMAT = 'puppy-adventures-album';
export const MAX_BACKUP_BYTES = 512 * 1024;
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Integrity check for a damaged download. This is not an authentication token.
async function digest(payload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function exportAlbum(progress, ids) {
  // Never serialize the storage container, pairing, device, child or activity data.
  const awarded = [...new Set(ids.filter(id => typeof id === 'string' && roundUuid.test(id)))].slice(-10000);
  const payload = { format: FORMAT, version: 1, created: Date.now(), progress: sanitizeProgress(progress), awarded };
  return JSON.stringify({ ...payload, checksum: await digest(payload) });
}

export async function readBackup(text) {
  if (typeof text !== 'string' || text.length > MAX_BACKUP_BYTES) throw Error('invalid_backup');
  const { checksum, ...data } = JSON.parse(text);
  const { format, version, created, progress, awarded } = data;
  if (format !== FORMAT || version !== 1 || !Number.isSafeInteger(created) || created <= 0
      || created > 8640000000000000 || Object.keys(data).length !== 5
      || !Array.isArray(awarded) || awarded.length > 10000 || new Set(awarded).size !== awarded.length
      || !awarded.every(id => typeof id === 'string' && roundUuid.test(id))
      || !equal(progress, sanitizeProgress(progress))
      || progress.sessions > 9999999 || progress.stars > 99999999
      || Object.values(progress.missions).some(n => n > 9999999)
      || Object.values(progress.skills).some(skill => skill.correct > 99999999)
      || checksum !== await digest(data)) throw Error('invalid_backup');
  return data;
}

// Only restore a superset. A stale or unrelated file cannot subtract a sticker,
// overwrite an active family or silently combine two different histories.
export function restoreAlbum(storage, epoch, current, ids, backup) {
  if (storage.getItem(RESET_KEY) !== epoch || storage.getItem(FAMILY_KEY)) throw Error('scope_changed');
  const game = JSON.parse(storage.getItem(GAME_KEY) || 'null');
  if (game && (game.albumEpoch || null) === epoch) {
    current = higherProgress(current, game.progress);
    ids = [...new Set([...ids, ...(game.awardedRounds || [])])];
  }
  const { merged: latest } = readLocalAlbum(storage, epoch, current, ids);
  const progress = backup.progress;
  if (equal(latest.progress, progress)) return latest;
  if (!equal(higherProgress(latest.progress, progress), progress)) throw Error('different_album');
  const awarded = [...new Set([...backup.awarded, ...latest.awarded])].slice(-10000);
  // Commit the restore and its upload baseline together, before changing the UI.
  storage.setItem(LOCAL_FLOOR_KEY, JSON.stringify({ epoch, progress, awarded, restored: progress }));
  return { progress, awarded };
}

// An existing family already owns the restored totals. Only new play belongs
// to this device. A new family can instead start with the entire local album.
export function afterRestore(local, restored, family) {
  const delta = freshProgress();
  if (family.sessions < restored.sessions || local.sessions < restored.sessions) throw Error('different_album');
  for (const id of Object.keys(delta.missions)) {
    if (family.missions[id] < restored.missions[id] || local.missions[id] < restored.missions[id]) throw Error('different_album');
    const n = local.missions[id] - restored.missions[id];
    const correct = local.skills[id].correct - restored.skills[id].correct;
    const assisted = local.skills[id].assisted - restored.skills[id].assisted;
    if (correct < n * 6 || correct > n * 10 || assisted < 0 || assisted > correct) throw Error('different_album');
    delta.missions[id] = n;
    delta.sessions += n;
    delta.stars += correct;
    delta.skills[id] = { correct, assisted };
  }
  for (const [language, letters] of Object.entries(delta.letterPractice)) {
    letters.start = local.letterPractice[language].start;
    for (const mode of LETTER_MODES) {
      letters[mode] = local.letterPractice[language][mode].map((n, i) => Math.max(0, n - restored.letterPractice[language][mode][i]));
    }
  }
  delta.clockLessons = local.clockLessons;
  return delta;
}
