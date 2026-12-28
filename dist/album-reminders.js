import { BACKUP_REMINDER_KEY } from './profiles.js';

const DAY = 86400000;

// These reminders are local to a profile. They never write the album, the
// server receipt or the saved game, even if a download fails midway.
export function confirmDownload(storage, count, at = Date.now()) {
  try {
    storage.setItem(BACKUP_REMINDER_KEY, JSON.stringify({ at, count }));
    return true;
  } catch {
    return false;
  }
}

export function albumReminders(storage, album, count, now = Date.now()) {
  const age = time => Number.isSafeInteger(time) && time > 0 && time <= now ? now - time : Infinity;
  const syncAge = age(album.state?.receipt);
  const syncDue = album.linked && syncAge >= 3 * DAY;
  let saved;
  try { saved = JSON.parse(storage.getItem(BACKUP_REMINDER_KEY)); }
  catch { /* A missing reminder record must never prevent an export. */ }
  const valid = Number.isSafeInteger(saved?.count) && saved.count > 0 && saved.count <= count
    && Number.isFinite(age(saved.at));
  const backupDue = count > 0 && (!valid || age(saved.at) >= 14 * DAY || count - saved.count >= 10);
  return {
    syncDue,
    syncDays: Number.isFinite(syncAge) ? Math.floor(syncAge / DAY) : null,
    backupDue,
    lastBackup: valid ? saved.at : null,
  };
}
