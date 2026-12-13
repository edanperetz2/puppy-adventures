import test from 'node:test';
import assert from 'node:assert/strict';
import { LearningStore } from '../dist/learning-sync.js';
import { LEARNING_KEY, applyObservations, mergePark } from '../dist/learning.js';
import { openAriel } from '../dist/profiles.js';
import { RESET_KEY } from '../dist/progress-preservation.js';
import { newCode } from '../dist/sync.js';
import { syncClock } from './helpers/sync-clock.mjs';

// Exercise the same key filtering and profile namespace as the game.
function profile() {
  const values = new Map([['puppy-adventures-ariel-storage-v1', crypto.randomUUID()]]);
  return openAriel({
    get length() { return values.size; },
    key: i => [...values.keys()][i],
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  });
}

const locks = { request: (_key, action) => Promise.resolve().then(action) };
const dog = { item: 'read:dog', domain: 'hebrew', eventId: 'dog-1' };
const cat = { item: 'read:cat', domain: 'hebrew', eventId: 'cat-1' };

test('two tabs preserve both park edits and assign each answer one sequence number', async () => {
  const storage = profile();
  const open = () => new LearningStore({ storage, locks });
  const a = open(), b = open();
  a.record(dog);
  b.record(cat);
  b.record(dog);
  a.decorate(1, 'tree');
  b.decorate(9, 'bench');
  await Promise.all([a.flush(), b.flush()]);
  const reopened = open();
  assert.equal(reopened.park[1].type, 'tree');
  assert.equal(reopened.park[9].type, 'bench');
  assert.deepEqual(reopened.state.pending.map(e => e.seq), [1, 2]);
  assert.equal(reopened.items[cat.item].independent, 1);
  assert.equal(reopened.items[dog.item].independent, 1);
  assert.deepEqual(storage.changeKeys(), []);
  assert.equal(a.state.writer, b.state.writer);
});

test('a tab closed before its lock leaves recoverable edits scoped to the last reset', async () => {
  const storage = profile();
  const interrupted = new LearningStore({storage, locks: { request: () => new Promise(() => {}) }});
  interrupted.record(dog);
  interrupted.decorate(1, 'tree');
  assert.equal(storage.changeKeys().length, 2);
  const fresh = new LearningStore({storage, locks});
  await fresh.flush();
  assert.equal(fresh.items[dog.item].independent, 1);
  assert.equal(fresh.park[1].type, 'tree');
  assert.deepEqual(storage.changeKeys(), []);
  interrupted.record(cat);
  storage.setItem(RESET_KEY, crypto.randomUUID());
  fresh.reset();
  interrupted.decorate(4, 'flower');
  const reopened = new LearningStore({storage, locks});
  await reopened.flush();
  assert.equal(reopened.pending, 0);
  assert.deepEqual(reopened.park, {});
});

test('a failed snapshot keeps edits in memory for a retry without duplicates', async () => {
  const storage = profile(), write = storage.setItem;
  storage.setItem = () => { throw Error('quota'); };
  const store = new LearningStore({storage, locks});
  store.record(dog);
  store.decorate(1, 'tree');
  await store.flush();
  assert.equal(store.storageFailed, true);
  assert.equal(store.pending, 2);
  storage.setItem = write;
  await store.flush();
  assert.equal(store.storageFailed, false);
  assert.equal(new LearningStore({storage}).pending, 2);
});

test('the game profile retains a learning cooldown and pending answer after reopening', async () => {
  const storage = profile(), code = newCode(), clock = syncClock();
  let calls = 0;
  const options = {
    storage, getCode: () => code, config: {}, retryOptions: clock.options,
    fetcher: async () => {
      calls++;
      return Response.json({}, { status: 429, headers: { 'Retry-After': '60' } });
    },
  };
  const first = new LearningStore(options);
  first.record(dog);
  await first.flush();
  clock.close();
  const reopened = new LearningStore(options);
  await reopened.flush();
  assert.equal(reopened.status, 'throttled');
  assert.equal(reopened.pending, 1);
  assert.equal(calls, 1);
});

test('a success missing its uploaded observation and park cannot clear the queue', async () => {
  const storage = profile(), code = newCode();
  const data = new LearningStore({storage});
  data.record(dog);
  data.decorate(2, 'tree');
  const sync = new LearningStore({
    storage, config: {}, getCode: () => code,
    fetcher: async () => Response.json({version: 1, ack: 1, items: {}, park: {}}),
  });
  await sync.flush();
  assert.equal(sync.status, 'pending');
  const reopened = new LearningStore({storage});
  assert.equal(reopened.pending, 2);
  assert.equal(reopened.park[2].type, 'tree');
  assert.equal(reopened.items[dog.item].independent, 1);
});

test('a delayed reply cannot overwrite a newer tab’s confirmed answers and park', async () => {
  const storage = profile(), code = newCode();
  let release, items = {}, park = {}, ack = 0, revision = 0;
  const server = async (_url, init) => {
    const { observations, park_changes } = JSON.parse(init.body);
    const added = observations.filter(e => e.seq > ack);
    items = applyObservations(items, added);
    ack = added.at(-1)?.seq ?? ack;
    park = mergePark(park, park_changes);
    const reply = Response.json({version: 1, revision: ++revision, ack, items, park});
    if (revision === 1) await new Promise(resolve => { release = resolve; });
    return reply;
  };
  const open = () => new LearningStore({storage, config: {}, getCode: () => code, fetcher: server});
  const a = open();
  a.record(dog);
  const first = a.inflight;
  const b = open();
  b.record(cat);
  await b.inflight;
  b.decorate(4, 'bench');
  await b.inflight;
  const latest = storage.getItem(LEARNING_KEY);
  release();
  await first;
  assert.equal(storage.getItem(LEARNING_KEY), latest);
  assert.equal(open().items[cat.item].independent, 1);
  assert.equal(open().park[4].type, 'bench');
  assert.equal(open().pending, 0);
});
