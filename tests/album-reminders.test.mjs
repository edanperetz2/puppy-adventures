import { test } from 'node:test';
import assert from 'node:assert/strict';
import { albumReminders, confirmDownload } from '../dist/album-reminders.js';
import { BACKUP_REMINDER_KEY, FAMILY_KEY, GAME_KEY, openAriel } from '../dist/profiles.js';

const day = 86400000, now = 20000 * day;
const linked = receipt => ({ linked: true, state: { receipt } });
const local = { linked: false };
const memory = () => {
  const data = new Map([[FAMILY_KEY, 'family'], [GAME_KEY, 'progress']]);
  return openAriel({ getItem: key => data.get(key), setItem: (key,value) => data.set(key,value) });
};

test('only a linked album can need sync and only a new receipt clears the warning', () => {
  const storage = memory();
  assert.equal(albumReminders(storage, local, 173, now).syncDue, false);
  for (const receipt of [0, null, undefined, NaN, now + day, now - day * 3]) {
    assert.equal(albumReminders(storage, linked(receipt), 173, now).syncDue, true);
  }
  assert.equal(albumReminders(storage, linked(now - day * 3 + 1), 173, now).syncDue, false);
  assert.equal(albumReminders(storage, linked(now - day * 4), 173, now).syncDays, 4);
});

test('a confirmed copy reduces reminders without changing the game or claiming the album synced', () => {
  const storage = memory();
  const album = linked(now - 5 * day);
  assert.equal(albumReminders(storage, local, 0, now).backupDue, false);
  assert.equal(albumReminders(storage, album, 173, now).backupDue, true);
  assert.equal(storage.getItem(BACKUP_REMINDER_KEY), undefined);
  assert.equal(confirmDownload(storage, 173, now), true);
  assert.deepEqual(JSON.parse(storage.getItem(BACKUP_REMINDER_KEY)), { at: now, count: 173 });
  assert.equal(albumReminders(storage, album, 173, now).syncDue, true);
  assert.equal(albumReminders(storage, album, 182, now + 14 * day - 1).backupDue, false);
  assert.equal(albumReminders(storage, album, 183, now).backupDue, true);
  assert.equal(albumReminders(storage, album, 173, now + 14 * day).backupDue, true);
  assert.equal(albumReminders(storage, album, 172, now).backupDue, true);
  assert.equal(storage.getItem(GAME_KEY), 'progress');
  assert.equal(storage.getItem(FAMILY_KEY), 'family');
});

test('broken reminder storage and future dates cannot hide a reminder or throw', () => {
  const bad = { getItem() { throw Error('private'); }, setItem() { throw Error('quota'); } };
  assert.equal(confirmDownload(bad, 173, now), false);
  assert.equal(albumReminders(bad, local, 173, now).backupDue, true);
  const s = memory();
  for (const value of ['bad', '{}', '{"count":1,"at":false}', JSON.stringify({ count: 173, at: now+1 })]) {
    s.setItem(BACKUP_REMINDER_KEY, value);
    assert.equal(albumReminders(s, local, 173, now).backupDue, true);
  }
});
