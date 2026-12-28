import test from 'node:test';
import assert from 'node:assert/strict';
import { SharedAlbum, newCode, normalizeCode, formatCode, withPending, compactContribution } from '../dist/sync.js';
import { finishSession, freshProgress } from '../dist/engine.js';
import { MISSION_IDS } from '../dist/content.js';
import { STICKERS, LEGACY_STICKERS } from '../dist/stickers.js';
import { LETTERS } from '../dist/letters.js';
import { LETTER_MODES, sanitizeLetterPractice, suggestedLetters } from '../dist/letter-progress.js';
import { FAMILY_KEY, GAME_KEY, openAriel } from '../dist/profiles.js';
import { syncClock } from './helpers/sync-clock.mjs';
import { exportAlbum, readBackup, restoreAlbum } from '../dist/album-backup.js';
import { RESET_KEY, LOCAL_FLOOR_KEY, retainLocalAlbum } from '../dist/progress-preservation.js';

function storage() {
  const values = new Map();
  return { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
}

function server() {
  const albums = new Map();
  let online = true;
  const fetcher = async (_url, options) => {
    if (!online) throw new Error('offline');
    const request = JSON.parse(options.body);
    if (Buffer.byteLength(JSON.stringify(request.device_totals)) > 4096) return Response.json({ message: 'invalid_progress' }, { status: 400 });
    if (!albums.has(request.access_code)) {
      if (!request.create_album) return Response.json({ message: 'album_not_found' }, { status: 400 });
      albums.set(request.access_code, new Map());
    }
    const devices = albums.get(request.access_code);
    const old = devices.get(request.device_key) || freshProgress();
    const next = request.device_totals ?? freshProgress();
    old.clockLessons |= next.clockLessons || 0;
    for (const mission of MISSION_IDS) {
      const previousCount = old.missions[mission];
      old.missions[mission] = Math.max(old.missions[mission], next.missions[mission]);
      old.skills[mission].correct = Math.max(old.skills[mission].correct + Math.max(0, next.missions[mission] - previousCount) * 6, next.skills?.[mission]?.correct || 0);
      old.skills[mission].assisted = Math.max(old.skills[mission].assisted, next.skills[mission].assisted);
    }
    const letters = sanitizeLetterPractice(next.letterPractice);
    for (const language of Object.keys(LETTERS)) {
      old.letterPractice[language].start = Math.max(old.letterPractice[language].start, letters[language].start);
      for (const mode of LETTER_MODES) old.letterPractice[language][mode] = old.letterPractice[language][mode].map((n, i) => Math.max(n, letters[language][mode][i]));
    }
    devices.set(request.device_key, old);
    const combined = freshProgress();
    for (const value of devices.values()) combined.clockLessons |= value.clockLessons;
    for (const value of devices.values()) for (const mission of MISSION_IDS) {
      combined.missions[mission] += value.missions[mission];
      combined.skills[mission].correct += value.skills[mission].correct;
      combined.skills[mission].assisted += value.skills[mission].assisted;
    }
    for (const value of devices.values()) for (const language of Object.keys(LETTERS)) {
      combined.letterPractice[language].start = Math.max(combined.letterPractice[language].start, value.letterPractice[language].start);
      for (const mode of LETTER_MODES) combined.letterPractice[language][mode] = combined.letterPractice[language][mode].map((n, i) => n + value.letterPractice[language][mode][i]);
    }
    const response = withPending(combined, freshProgress(), freshProgress());
    // The deployed RPC returns the original twelve IDs plus uncapped totals.
    response.stickers = LEGACY_STICKERS.slice(0, response.sessions);
    return Response.json(response);
  };
  return { fetcher, online: value => { online = value; } };
}

const config = { url: 'https://test.example', key: 'public-test-key' };

test('A throttled album keeps old and new stickers and writing after reopening, then retries automatically once', async () => {
  const api = server(), clock = syncClock(), saved = storage(), code = newCode();
  let limited = false, calls = 0;
  const fetcher = (...args) => {
    calls++;
    return limited ? Promise.resolve(new Response('Busy', { status: 429, headers: { 'Retry-After': '60' } })) : api.fetcher(...args);
  };
  let album = new SharedAlbum({ config, storage: saved, fetcher, retryOptions: clock.options });
  await album.link(code, legacyProgress(26), { create: true });
  limited = true;
  album.complete('math', 0); album.recordWriting('hebrew', 'he-vav', 'writingMain'); album.recordClockLesson(6);
  await album.flush();
  assert.equal(album.status, 'throttled');
  const before = calls;
  album.complete('english', 0);
  await Promise.all(Array.from({ length: 20 }, () => album.flush()));
  assert.equal(calls, before, 'Focus, polling and continued play cannot bypass Retry-After');
  clock.close(); // Closing the browser removes timers, but retains its saved state.
  album = new SharedAlbum({ config, storage: saved, fetcher, retryOptions: clock.options });
  assert.equal(album.progress.stickers.length, 28);
  assert.equal(album.progress.letterPractice.hebrew.writingMain[5], 1);
  assert.equal(album.progress.clockLessons & 64, 64);
  await album.flush(); await clock.advance(60000);
  assert.equal(calls, before, 'Reopening also respects the stored wait');
  limited = false; await clock.advance(251);
  assert.equal(calls, before + 1);
  assert.equal(album.pending, false); assert.equal(album.status, 'synced');
  const other = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  await other.link(code, freshProgress());
  assert.equal(other.progress.stickers.length, 28);
  assert.equal(other.progress.letterPractice.hebrew.writingMain[5], 1);
  assert.equal(other.progress.clockLessons & 64, 64);
});

test('Repeated creation attempts wait without changing the local game or creating an accidental album', async () => {
  const api = server(), clock = syncClock(), saved = storage(), local = legacyProgress(26);
  const before = structuredClone(local);
  const existing = newCode(), other = new SharedAlbum({config,storage:storage(),fetcher:api.fetcher});
  await other.link(existing,freshProgress(),{create:true});
  let limited = true, calls = 0;
  const album = new SharedAlbum({ config, storage: saved, retryOptions: clock.options, fetcher: (...args) => {
    calls++;
    return limited && JSON.parse(args[1].body).create_album ? Promise.resolve(Response.json({message:'album_creation_limited'}, { status: 429, headers: { 'Retry-After': '120' } })) : api.fetcher(...args);
  } });
  await assert.rejects(album.link(newCode(), local, { create: true }), /album_creation_limited/);
  await assert.rejects(album.link(newCode(), local, { create: true }), /album_creation_limited/);
  assert.equal(calls, 1); assert.equal(album.linked, false); assert.deepEqual(local, before);
  await album.link(existing,local);
  assert.equal(album.progress.stickers.length,26,'An existing album can be joined during a creation cooldown');
  album.disconnect();
  await assert.rejects(album.link(newCode(),local,{create:true}),/album_creation_limited/);
  assert.equal(calls,2);
  await clock.advance(120251); limited = false;
  await album.link(newCode(), local, { create: true });
  assert.equal(album.progress.stickers.length, 26);
});

test('A late throttled response from a disconnected album cannot delay a different child', async () => {
  const api = server(), clock = syncClock();
  let release, delay = false;
  const album = new SharedAlbum({ config, storage: storage(), retryOptions: clock.options, fetcher: (...args) => delay ? new Promise(resolve => { release = () => resolve(Response.json({}, { status: 429 })); }) : api.fetcher(...args) });
  await album.link(newCode(), legacyProgress(26), { create: true });
  delay = true; const request = album.flush(); album.disconnect(); release(); await request;
  delay = false; await album.link(newCode(), freshProgress(), { create: true });
  assert.equal(album.progress.stickers.length, 0); assert.equal(album.status, 'synced');
});

test('A character adventure adds one shared sticker and six Hebrew answers across offline reopening', async () => {
  const api = server(), code = newCode(), saved = storage();
  const safari = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  let tablet = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  await safari.link(code, legacyProgress(26), { create: true }); await tablet.link(code, freshProgress());
  api.online(false); tablet.complete('characters', 2); await tablet.flush();
  tablet = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  assert.equal(tablet.progress.stickers.length, 27); assert.equal(tablet.progress.stars, 162);
  api.online(true); await tablet.flush(); await safari.flush(); await tablet.flush();
  assert.equal(safari.progress.sessions, 27); assert.equal(safari.progress.stickers.length, 27);
  assert.equal(safari.progress.skills.hebrew.correct, 162); assert.equal(safari.progress.skills.hebrew.assisted, 2);
  assert.equal(safari.progress.missions.characters, undefined, 'Older clients need only the existing Hebrew subject');
  await tablet.flush(); await safari.flush(); assert.equal(safari.progress.sessions, 27);
});

test('Print and capitals sync independently of handwriting and lowercase, retain offline practice and preserve the album', async () => {
  const api = server(), saved = storage(), code = newCode();
  const first = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  let second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  const old = legacyProgress(26); old.clockLessons = 35; old.letterPractice.hebrew.writing[5] = 3;
  await first.link(code, old, { create: true }); await second.link(code, freshProgress());
  first.recordWriting('hebrew', 'he-vav', 'writingMain'); await first.flush();
  api.online(false);
  second.recordWriting('english', 'en-l', 'writingMain');
  second.recordWriting('english', 'en-l');
  second.recordWriting('hebrew', 'he-vav', 'writingMain');
  await second.flush();
  second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  assert.equal(second.progress.letterPractice.english.writingMain[11], 1);
  assert.equal(second.progress.letterPractice.english.writing[11], 1);
  api.online(true); await second.flush(); await first.flush(); await second.flush();
  for (const device of [first, second]) {
    assert.equal(device.progress.letterPractice.hebrew.writingMain[5], 2);
    assert.equal(device.progress.letterPractice.hebrew.writing[5], 3);
    assert.equal(device.progress.letterPractice.english.writingMain[11], 1);
    assert.equal(device.progress.letterPractice.english.writing[11], 1);
    assert.ok(device.progress.letterPractice.english.recognition.every(n => n === 0));
    assert.equal(device.progress.stickers.length, 26); assert.equal(device.progress.stars, 156);
    assert.equal(device.progress.clockLessons, 35);
  }
  assert.equal(suggestedLetters(second.progress.letterPractice, 'english', 'writingMain', 1, 11)[0].familiar, 'M');
  assert.throws(() => first.recordWriting('english', 'en-l', 'recognition'), /invalid_writing_mode/);
});

test('A Safari album with 26 stickers pairs to an empty Home Screen app and survives reopening', async () => {
  const api = server(), safariStore = storage(), homeStore = storage();
  let safari = new SharedAlbum({ config, storage: safariStore, fetcher: api.fetcher });
  let home = new SharedAlbum({ config, storage: homeStore, fetcher: api.fetcher });
  const original = legacyProgress(26), code = newCode();
  await safari.link(code, original, { create: true });
  await home.link(code, freshProgress());
  assert.equal(home.progress.stickers.length, 26);
  assert.equal(safari.progress.stickers.length, 26);
  assert.equal(original.sessions, 26);
  safari = new SharedAlbum({ config, storage: safariStore, fetcher: api.fetcher });
  home = new SharedAlbum({ config, storage: homeStore, fetcher: api.fetcher });
  assert.equal(home.progress.stickers.length, 26);
  assert.equal(safari.progress.stickers.length, 26);
  home.complete('math', 0);
  await home.flush(); await safari.flush();
  assert.equal(home.progress.stickers.length, 27);
  assert.equal(safari.progress.stickers.length, 27);
  assert.equal(safari.progress.stars, 162, 'The existing 26 rounds contribute their original 156 answers');
  assert.equal(safari.progress.skills.hebrew.correct, 156);
  assert.equal(safari.progress.skills.math.correct, 6);
  await home.flush(); await safari.flush();
  assert.equal(home.progress.sessions, 27);
  home = new SharedAlbum({ config, storage: homeStore, fetcher: api.fetcher });
  assert.equal(home.progress.stars, 162);
  assert.equal(home.progress.stickers.length, 27);
});

test('Opening the Ariel-only game leaves an unpaired visitor local until a known code is entered', async () => {
  const api = server(), familyCode = newCode();
  let requests = 0;
  const fetcher = (...args) => {
    requests++;
    return api.fetcher(...args);
  };
  const familyStore = openAriel(storage());
  const family = new SharedAlbum({ config, storage: familyStore, fetcher });
  await family.link(familyCode, legacyProgress(26), { create: true });
  const visitorStore = openAriel(storage());
  const browser = new SharedAlbum({ config, storage: visitorStore, fetcher });
  await browser.flush();
  assert.equal(requests, 1);
  assert.equal(browser.progress, null);
  assert.equal(visitorStore.getItem(FAMILY_KEY), null);
  await assert.rejects(browser.link(newCode(), freshProgress()), /album_not_found/);
  assert.equal(browser.linked, false);
  assert.equal(family.progress.sessions, 26);

  await browser.link(familyCode, freshProgress());
  assert.deepEqual(browser.progress, family.progress);
  assert.deepEqual(browser.progress.stickers, STICKERS.slice(0, 26));
  const reopened = new SharedAlbum({ config, storage: visitorStore, fetcher });
  assert.deepEqual(reopened.progress, family.progress);
});

test('A cached earned sticker survives an incomplete response, successful sync and reload', async () => {
  const api = server(), saved = openAriel(storage()), code = newCode();
  const family = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  await family.link(code, legacyProgress(26), { create: true });
  const displayed = family.progress;
  displayed.stickers.push(STICKERS[29]);
  saved.setItem(GAME_KEY, JSON.stringify({ progress: displayed }));
  assert.equal(JSON.parse(saved.getItem(FAMILY_KEY)).remote.stickers.length, 26);
  let incomplete = true;
  const fetcher = (...args) => incomplete ? Promise.resolve(Response.json(freshProgress())) : api.fetcher(...args);
  const reopened = new SharedAlbum({ config, storage: saved, localProgress: JSON.parse(saved.getItem(GAME_KEY)).progress, fetcher });
  assert.deepEqual(reopened.progress, displayed);
  await reopened.flush();
  assert.equal(reopened.status, 'offline');
  assert.deepEqual(reopened.progress, displayed);
  incomplete = false;
  await reopened.flush();
  assert.equal(reopened.status, 'synced');
  assert.deepEqual(reopened.progress, displayed);
  assert.deepEqual(new SharedAlbum({ config, storage: saved, fetcher }).progress, displayed);
});

test('Full albums send compact counters within the real RPC payload limit', () => {
  const progress = legacyProgress(1000);
  progress.stickers = [...STICKERS];
  for (const language of Object.keys(LETTERS)) for (const mode of LETTER_MODES) progress.letterPractice[language][mode].fill(1000000);
  const body = compactContribution(progress);
  assert.ok(Buffer.byteLength(JSON.stringify(body)) < 4096);
  assert.equal(body.stickers, undefined);
  assert.equal(body.missions.hebrew, 1000);
  assert.equal(body.letterPractice.hebrew.writing[26], 1000000);
});

test('Both letter paths sync across devices and offline writing survives reopening without awarding adventures', async () => {
  const api = server(), saved = storage();
  const first = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  let second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, freshProgress(), { create: true });
  await second.link(code, freshProgress());
  first.complete('letters', 1, { language: 'hebrew', ids: LETTERS.hebrew.slice(0, 3).map(letter => letter.id) });
  await first.flush(); await second.flush();
  assert.deepEqual(suggestedLetters(second.progress.letterPractice, 'hebrew').map(letter => letter.familiar), ['ד','ה','ו']);
  api.online(false);
  second.recordWriting('english', 'en-l');
  await second.flush();
  second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  assert.equal(second.progress.letterPractice.english.writing[11], 1);
  assert.equal(second.progress.sessions, 1);
  assert.equal(second.pending, true);
  api.online(true);
  await second.flush(); await first.flush(); await second.flush();
  assert.equal(first.progress.letterPractice.english.writing[11], 1);
  assert.equal(first.progress.letterPractice.english.recognition[11], 0);
  assert.equal(first.progress.sessions, 1);
  assert.equal(first.progress.stickers.length, 1);
  assert.deepEqual(first.progress.letterPractice, second.progress.letterPractice);
});

test('Writing done during an in-flight upload is retained and concurrent devices add their practice once', async () => {
  const api = server();
  let pause = false, release;
  const fetcher = async (...args) => {
    const response = await api.fetcher(...args);
    if (pause) { pause = false; await new Promise(resolve => { release = resolve; }); }
    return response;
  };
  const first = new SharedAlbum({ config, storage: storage(), fetcher });
  const second = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, freshProgress(), { create: true });
  await second.link(code, freshProgress());
  pause = true;
  first.recordWriting('english', 'en-l');
  await Promise.resolve();
  first.recordWriting('hebrew', 'he-vav');
  second.recordWriting('english', 'en-l');
  await second.flush();
  release();
  await first.flush(); await first.flush(); await second.flush();
  assert.equal(second.progress.letterPractice.english.writing[11], 2);
  assert.equal(second.progress.letterPractice.hebrew.writing[5], 1);
  assert.equal(second.progress.sessions, 0);
  assert.equal(second.progress.stickers.length, 0);
});

test('An older ten-step round and a new six-step round sync together and earn two rewards', async () => {
  const api = server(), saved = storage();
  let pause = false, release;
  const fetcher = async (...args) => {
    const response = await api.fetcher(...args);
    if (pause) { pause = false; await new Promise(resolve => { release = resolve; }); }
    return response;
  };
  const first = new SharedAlbum({ config, storage: saved, fetcher });
  const second = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, freshProgress(), { create: true });
  await second.link(code, freshProgress());
  pause = true;
  first.complete('math', 7, null, crypto.randomUUID(), 10);
  await Promise.resolve();
  first.complete('math', 2);
  assert.equal(first.progress.stars, 16);
  assert.equal(first.progress.sessions, 2);
  assert.equal(first.progress.stickers.length, 2);
  release();
  await first.flush(); await first.flush(); await second.flush();
  assert.equal(second.progress.skills.math.correct, 16);
  assert.equal(second.progress.skills.math.assisted, 9);
  assert.equal(second.progress.stickers.length, 2);
  const reopened = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  assert.equal(reopened.progress.stars, 16);
  assert.equal(reopened.pending, false);
});

function legacyProgress(sessions) {
  const progress = freshProgress();
  progress.sessions = sessions;
  progress.stars = sessions * 6;
  progress.missions.hebrew = sessions;
  progress.skills.hebrew.correct = sessions * 6;
  progress.stickers = [...LEGACY_STICKERS];
  return progress;
}

test('Clock lessons merge across paired devices, survive offline reopening and keep all earned stickers', async()=>{
  const api=server(),saved=storage(),code=newCode();
  const first=new SharedAlbum({config,storage:storage(),fetcher:api.fetcher});
  let second=new SharedAlbum({config,storage:saved,fetcher:api.fetcher});
  await first.link(code,legacyProgress(26),{create:true});await second.link(code,freshProgress());
  first.recordClockLesson(1);await first.flush();
  api.online(false);second.recordClockLesson(0);second.recordClockLesson(5);await second.flush();
  second=new SharedAlbum({config,storage:saved,fetcher:api.fetcher});
  assert.equal(second.progress.clockLessons,33);assert.equal(second.progress.stickers.length,26);
  api.online(true);await second.flush();await first.flush();await second.flush();
  assert.equal(first.progress.clockLessons,35);assert.equal(second.progress.clockLessons,35);
  assert.equal(first.progress.stars,156);assert.equal(first.progress.sessions,26);
  second.recordClockLesson(5);await second.flush();await first.flush();
  assert.equal(first.progress.clockLessons,35);assert.equal(first.progress.stickers.length,26);
});

test('A lesson completed during an upload is retained alongside the captured lesson', async()=>{
  const api=server();let pause=false,release;
  const fetcher=async(...args)=>{const response=await api.fetcher(...args);if(pause){pause=false;await new Promise(resolve=>{release=resolve;});}return response;};
  const first=new SharedAlbum({config,storage:storage(),fetcher}),second=new SharedAlbum({config,storage:storage(),fetcher:api.fetcher});
  const code=newCode();await first.link(code,freshProgress(),{create:true});await second.link(code,freshProgress());
  pause=true;first.recordClockLesson(0);await Promise.resolve();first.recordClockLesson(1);release();
  await first.flush();await first.flush();await second.flush();
  assert.equal(second.progress.clockLessons,3);assert.equal(second.progress.sessions,0);assert.equal(second.progress.stickers.length,0);
});

test('Expanded rewards derive from shared totals and survive offline progress beyond the old limit', async () => {
  const api = server();
  const saved = storage();
  const first = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  let second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, legacyProgress(15), { create: true });
  await second.link(code, freshProgress());
  assert.deepEqual(first.progress.stickers, STICKERS.slice(0, 15));
  assert.deepEqual(second.progress.stickers, first.progress.stickers);
  api.online(false);
  const earned = second.complete('clock', 1);
  assert.equal(earned.sticker, STICKERS[15]);
  await second.flush();
  second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  assert.equal(second.progress.stickers.length, 16);
  api.online(true);
  await second.flush(); await first.flush(); await second.flush();
  assert.equal(first.progress.sessions, 16);
  assert.deepEqual(first.progress.stickers, STICKERS.slice(0, 16));
  assert.deepEqual(second.progress.stickers, first.progress.stickers);
});

test('The thousandth shared reward is stable across devices and repeated uploads', async () => {
  const api = server();
  const first = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  const second = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, legacyProgress(999), { create: true });
  await second.link(code, freshProgress());
  const result = second.complete('math', 0);
  assert.equal(result.sticker, 'sticker-1000');
  await second.flush(); await first.flush(); await second.flush();
  assert.equal(first.progress.sessions, 1000);
  assert.deepEqual(first.progress.stickers, STICKERS);
  assert.deepEqual(second.progress.stickers, STICKERS);
  assert.equal(first.complete('letters', 0).sticker, null);
  await first.flush(); await second.flush();
  assert.equal(second.progress.sessions, 1001);
  assert.equal(second.progress.stickers.length, 1000);
});

test('The browser fetch API keeps its required Window receiver', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = function () {
      assert.equal(this, globalThis);
      return Promise.resolve(Response.json(freshProgress()));
    };
    const device = new SharedAlbum({ config, storage: storage() });
    await device.link(newCode(), freshProgress(), { create: true });
    assert.equal(device.linked, true);
  } finally { globalThis.fetch = original; }
});

test('Family codes are random, losslessly formatted and reject incomplete input', () => {
  const codes = new Set(Array.from({ length: 100 }, newCode));
  assert.equal(codes.size, 100);
  for (const code of codes) {
    assert.equal(code.length, 24);
    assert.equal(normalizeCode(formatCode(code).toLowerCase()), code);
  }
  assert.equal(normalizeCode('123'), null);
  assert.equal(normalizeCode('<script>'), null);
});

test('Different devices share progress and repeated uploads do not duplicate it', async () => {
  const api = server();
  const first = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  const second = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, finishSession(freshProgress(), 'hebrew', 1).progress, { create: true });
  await second.link(code, freshProgress());
  assert.equal(second.progress.sessions, 1);
  second.complete('english', 2);
  await second.flush();
  await first.flush();
  assert.equal(first.progress.sessions, 2);
  assert.equal(first.progress.skills.english.assisted, 2);
  await Promise.all([first.flush(), second.flush(), first.flush()]);
  assert.equal(first.progress.sessions, 2);
  assert.equal(second.progress.stickers.length, 2);
});

test('Offline completions survive reopening and upload once when reconnected', async () => {
  const api = server();
  const saved = storage();
  let device = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  await device.link(newCode(), freshProgress(), { create: true });
  api.online(false);
  device.complete('math', 0);
  await device.flush();
  assert.equal(device.progress.sessions, 1);
  assert.ok(device.pending);
  device = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  assert.equal(device.progress.sessions, 1);
  api.online(true);
  await device.flush();
  await device.flush();
  assert.equal(device.progress.sessions, 1);
  assert.equal(device.pending, false);
});

test('A rejected join preserves the local game and does not create a family', async () => {
  const api = server();
  const device = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  await assert.rejects(device.link(newCode(), freshProgress()), /album_not_found/);
  assert.equal(device.linked, false);
});

test('Letter adventures merge with previous subjects and upload once after offline play', async () => {
  const api = server(), saved = storage();
  const first = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  let second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, finishSession(freshProgress(), 'math', 1).progress, { create: true });
  await second.link(code, freshProgress());
  api.online(false);
  second.complete('letters', 2);
  await second.flush();
  second = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  assert.equal(second.progress.missions.letters, 1);
  api.online(true);
  await second.flush(); await second.flush(); await first.flush();
  assert.equal(first.progress.sessions, 2);
  assert.equal(first.progress.missions.math, 1);
  assert.equal(first.progress.skills.letters.correct, 6);
  assert.equal(first.progress.skills.letters.assisted, 2);
  assert.equal(first.progress.stickers.length, 2);
});

test('Clock practice syncs with the original subjects and survives offline reopening', async () => {
  const api = server();
  const local = storage();
  const first = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  let second = new SharedAlbum({ config, storage: local, fetcher: api.fetcher });
  const code = newCode();
  await first.link(code, finishSession(freshProgress(), 'hebrew', 1).progress, { create: true });
  await second.link(code, freshProgress());
  api.online(false);
  second.complete('clock', 2);
  await second.flush();
  second = new SharedAlbum({ config, storage: local, fetcher: api.fetcher });
  assert.equal(second.progress.missions.clock, 1);
  assert.equal(second.progress.missions.hebrew, 1);
  api.online(true);
  await second.flush(); await first.flush(); await second.flush();
  assert.equal(first.progress.sessions, 2);
  assert.equal(first.progress.missions.clock, 1);
  assert.equal(first.progress.skills.clock.correct, 6);
  assert.equal(first.progress.skills.clock.assisted, 2);
  assert.equal(first.progress.missions.hebrew, 1);
});

test('a lost join or create reply followed by a reload submits one contribution', async () => {
  for (const create of [false, true]) {
    const api = server(), code = newCode(), saved = openAriel(storage()), attempts = [];
    if (!create) await new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher }).link(code, freshProgress(), { create: true });
    const fetcher = async (url, options) => {
      const { access_code, device_key } = JSON.parse(options.body);
      attempts.push([access_code, device_key]);
      const response = await api.fetcher(url, options);
      if (attempts.length === 1) throw Error('lost_response');
      return response;
    };
    const open = () => new SharedAlbum({ config, storage: saved, fetcher });
    await assert.rejects(open().link(code, legacyProgress(173), { create }), /lost_response/);
    assert.equal(open().linked, false);
    const result = await open().link(create ? newCode() : code, legacyProgress(173), { create });
    assert.deepEqual(attempts[0], attempts[1]);
    assert.deepEqual(result.stickers, STICKERS.slice(0, 173));
    assert.equal(saved.getItem(FAMILY_KEY + '-joining'), null);
  }
});

test('retries are scoped to the intended family without saving an entered code', async () => {
  const saved = openAriel(storage()), first = newCode(), other = newCode(), ids = [];
  const fetcher = async (_url, init) => {
    ids.push(JSON.parse(init.body).device_key);
    throw Error('lost');
  };
  for (const code of [first, other, first]) {
    const album = new SharedAlbum({config, storage: saved, fetcher});
    await assert.rejects(album.link(code, legacyProgress(3)), /lost/);
    assert.ok(!saved.getItem(FAMILY_KEY + '-joining').includes(code));
  }
  assert.notEqual(ids[0], ids[1]);
  assert.equal(ids[0], ids[2]);
});

test('a failed final pairing write keeps the album local and can retry the committed upload', async () => {
  const api = server(), saved = storage(), code = newCode(), original = saved.setItem;
  let block = true;
  saved.setItem = (k, v) => {
    if (block && k === FAMILY_KEY) throw Error('full');
    original(k, v);
  };
  const a = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  await assert.rejects(a.link(code, legacyProgress(173), { create: true }), /storage_unavailable/);
  assert.equal(a.linked, false);
  block = false;
  await a.link(code, legacyProgress(174));
  assert.equal(a.progress.sessions, 174);
});

test('an incomplete success cannot confirm a join or remove the newest pending sticker', async () => {
  const api = server(), saved = openAriel(storage()), code = newCode();
  let stale = true;
  const fetcher = (...args) => stale ? Promise.resolve(Response.json(legacyProgress(172))) : api.fetcher(...args);
  const open = () => new SharedAlbum({config, storage: saved, fetcher});
  const local = legacyProgress(173);
  await assert.rejects(open().link(code, local, {create: true}), /sync_unavailable/);
  assert.equal(saved.getItem(FAMILY_KEY), null);
  stale = false;
  const first = open();
  await first.link(code, legacyProgress(172), {create: true});
  stale = true;
  first.complete('hebrew', 0, null, crypto.randomUUID());
  await first.flush();
  const reopened = open();
  assert.equal(reopened.pending, true);
  assert.deepEqual(reopened.progress.stickers, STICKERS.slice(0,173));
  stale = false;
  await reopened.flush();
  assert.equal(reopened.pending, false);
  assert.deepEqual(open().progress.stickers, STICKERS.slice(0,173));
});

test('a paired round won while storage reads are denied can be backed up and retried', async () => {
  const api = server(), saved = openAriel(storage()), code = newCode();
  const open = () => new SharedAlbum({config, storage: saved, fetcher: api.fetcher});
  const album = open();
  await album.link(code, legacyProgress(172), {create: true});
  const read = saved.getItem;
  saved.getItem = () => { throw Error('access_denied'); };
  const id = crypto.randomUUID();
  const result = album.complete('math', 0, null, id);
  await album.flush();
  assert.equal(result.sticker, STICKERS[172]);
  assert.equal(album.storageFailed, true);
  const copy = await readBackup(await exportAlbum(album.progress, album.state.completedIds));
  assert.equal(copy.progress.sessions, 173);
  saved.getItem = read;
  await album.flush();
  assert.equal(album.storageFailed, false);
  assert.equal(open().complete('math', 0, null, id).sticker, null);
  assert.equal(open().progress.sessions, 173);
});

test('a restored album refuses a family with fewer rounds before writing any totals', async () => {
  const api = server(), code = newCode(), saved = openAriel(storage()), writes = [];
  await new SharedAlbum({config, storage: storage(), fetcher: api.fetcher}).link(code, legacyProgress(10), {create: true});
  const data = await readBackup(await exportAlbum(legacyProgress(173), []));
  const restored = restoreAlbum(saved, null, freshProgress(), [], data);
  const album = new SharedAlbum({config, storage: saved, fetcher: async (url, options) => {
    writes.push(JSON.parse(options.body).device_totals);
    return api.fetcher(url, options);
  }});
  await assert.rejects(album.link(code, restored.progress), /different_album/);
  assert.deepEqual(writes, [null]);
  assert.equal(album.linked, false);
  assert.equal(retainLocalAlbum(saved, null, freshProgress(), []).progress.sessions, 173);
});

test('backup contains only album data, detects corruption and preserves exact nonsequential rewards', async () => {
  const code = newCode(), device = crypto.randomUUID(), id = crypto.randomUUID();
  const original = legacyProgress(173);
  original.stickers.push(STICKERS[722]);
  original.letterPractice.english.writing[3] = 19;
  const text = await exportAlbum({ ...original, code, device, settings: { name: 'private' }, voice: 'audio/webm' }, [id]);
  for (const secret of [code, device, 'private', 'audio/webm']) assert.ok(!text.includes(secret));
  await assert.rejects(readBackup(text.replace('sticker-0723', 'sticker-0724')), /invalid_backup/);
  await assert.rejects(readBackup(text.slice(0,-10)));
  await assert.rejects(readBackup(' '.repeat(525000)));
  const file = await readBackup(text), saved = openAriel(storage());
  const restored = restoreAlbum(saved, null, freshProgress(), [], file);
  assert.deepEqual(restored.progress.stickers, [...STICKERS.slice(0, 173),STICKERS[722]]);
  assert.equal(restored.progress.letterPractice.english.writing[3], 19);
  assert.deepEqual(restored.awarded, [id]);
  assert.deepEqual(retainLocalAlbum(saved, null, freshProgress(), []).progress, restored.progress);
  assert.deepEqual(restoreAlbum(saved, null, restored.progress, restored.awarded, file).progress, restored.progress);
});

test('an older file, a changed reset generation, or a paired profile cannot overwrite an album', async () => {
  const saved = openAriel(storage()), file = await readBackup(await exportAlbum(legacyProgress(173), []));
  retainLocalAlbum(saved, null, legacyProgress(181), []);
  const old = saved.getItem(LOCAL_FLOOR_KEY);
  assert.throws(() => restoreAlbum(saved, null, freshProgress(), [], file), /different_album/);
  saved.setItem(FAMILY_KEY, JSON.stringify({code:newCode()}));
  assert.throws(() => restoreAlbum(saved, null, freshProgress(), [], file), /scope_changed/);
  saved.removeItem(FAMILY_KEY);
  saved.setItem(RESET_KEY, crypto.randomUUID());
  assert.throws(() => restoreAlbum(saved, null, freshProgress(), [], file), /scope_changed/);
  assert.equal(saved.getItem(LOCAL_FLOOR_KEY),old);
});

test('a restored album can earn locally then rejoin its original family without re-uploading 173 rounds', async () => {
  const api = server(), code = newCode(), saved = openAriel(storage());
  const source = new SharedAlbum({ config, storage: storage(), fetcher: api.fetcher });
  await source.link(code, legacyProgress(173), { create:true });
  const initial = crypto.randomUUID();
  const file = await readBackup(await exportAlbum(source.progress, [initial]));
  const restored = restoreAlbum(saved, null, freshProgress(), [], file);
  const earned = finishSession(restored.progress, 'english', 1, null, 10).progress;
  retainLocalAlbum(saved, null, earned, restored.awarded);
  const reopened = new SharedAlbum({ config, storage: saved, fetcher: api.fetcher });
  await reopened.link(code, earned);
  assert.equal(reopened.state.own.sessions, 1);
  assert.equal(reopened.complete('hebrew',0,null,initial).sticker, null);
  assert.deepEqual(reopened.progress.stickers, STICKERS.slice(0,174));
  await source.flush();
  assert.equal(source.progress.sessions, 174);
  assert.equal(source.progress.skills.english.correct, 10);
});
for (const order of [[0,1],[1,0]]) {
  test('3.0 keeps a 206-sticker family and two offline rounds when device '+order[0]+' reconnects first',async()=>{
    const api=server(), devices=[storage(),storage()];
    const open=i=>new SharedAlbum({config,storage:devices[i],fetcher:api.fetcher});
    const code=newCode(), ids=[crypto.randomUUID(),crypto.randomUUID()];
    const clients=[open(0),open(1)];
    await clients[0].link(code,legacyProgress(206),{create:true});
    await clients[1].link(code,freshProgress());
    api.online(false);
    for(const i of order) {
      assert.deepEqual(clients[i].progress.stickers,STICKERS.slice(0,206));
      const mission=i?'english':'math';
      clients[i].complete(mission,2,null,ids[i],6);
      await clients[i].flush();
      clients[i]=open(i);
      assert.equal(clients[i].complete(mission,2,null,ids[i],6).sticker,null);
      assert.equal(clients[i].progress.stickers.length,207);
      await clients[i].flush();
    }
    api.online(true);
    for(const i of [...order,...order,...order]) await clients[i].flush();
    for (const i of order) {
      const app=open(i);
      await app.flush();
      assert.deepEqual(app.progress.stickers,STICKERS.slice(0,208));
      assert.equal(app.progress.sessions,208);
      assert.equal(app.progress.skills.english.assisted,2);
      assert.equal(app.progress.skills.math.assisted,2);
    }
  });
}
