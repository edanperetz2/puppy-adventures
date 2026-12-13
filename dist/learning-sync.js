import { LEARNING_KEY, applyObservation, applyObservations, cleanItems, cleanPark, mergePark } from './learning.js';
import { normalizeCode } from './sync.js?v=2.2.2-six';
import { SyncRetry, rateLimitError } from './sync-retry.js';
import { RESET_KEY, roundUuid } from './progress-preservation.js';

const uuid = () => globalThis.crypto.randomUUID();
const MAX_QUEUE = 20000;

function readState(raw, writer) {
  const saved = JSON.parse(raw || 'null');
  return {
    writer: roundUuid.test(saved?.writer) ? saved.writer : writer || uuid(),
    seq: Number.isSafeInteger(saved?.seq) ? saved.seq : 0,
    code: normalizeCode(saved?.code),
    remote: cleanItems(saved?.remote),
    pending: Array.isArray(saved?.pending) ? saved.pending.filter(e => Number.isSafeInteger(e.seq) && e.seq > 0).slice(0, MAX_QUEUE) : [],
    park: cleanPark(saved?.park),
    parkPending: cleanPark(saved?.parkPending),
    receipt: Number.isSafeInteger(saved?.receipt) ? saved.receipt : 0,
    receipts: Array.isArray(saved?.receipts) ? saved.receipts.filter(id => typeof id === 'string' && id.length < 160).slice(-10000) : [],
    revision: Number.isSafeInteger(saved?.revision) ? saved.revision : 0,
  };
}

function applyChange(state, change) {
  if (change.park) {
    state.parkPending = mergePark(state.parkPending, change.park);
    return;
  }
  const event = change.event;
  if (!event || state.receipts.includes(event.eventId) || !applyObservation({}, event)[event.item]) return;
  if (state.pending.length >= MAX_QUEUE) throw Error('learning_queue_full');
  state.pending.push({ ...event, seq: ++state.seq });
  state.receipts = [...state.receipts, event.eventId].slice(-10000);
}

function acknowledge(state, { writer, data, events, park }, now) {
  if (writer !== state.writer || data.ack > state.seq || data.ack < (events.at(-1)?.seq || 0)) throw Error('invalid_ack');
  // A reply from an older tab must not replace a newer server snapshot or
  // acknowledge changes that were not part of its upload.
  const revision = data.revision ?? 0;
  const confirmed = state.pending[0] ? state.pending[0].seq - 1 : state.seq;
  if (!Number.isSafeInteger(revision) || revision < state.revision || data.ack < confirmed
      || data.ack > Math.max(confirmed, events.at(-1)?.seq || 0)) throw Error('stale_ack');
  const items = cleanItems(data.items), updatedPark = cleanPark(data.park);
  if (events.some(event => !Object.hasOwn(items, event.item))
      || Object.keys(state.remote).some(item => !Object.hasOwn(items, item))
      || Object.keys(park).some(cell => !updatedPark[cell])) throw Error('incomplete_ack');
  state.revision = revision;
  state.remote = items;
  state.pending = state.pending.filter(event => event.seq > data.ack);
  state.park = mergePark(state.park, updatedPark);
  for (const [cell, value] of Object.entries(park)) {
    if (state.parkPending[cell]?.nonce === value.nonce) delete state.parkPending[cell];
  }
  state.receipt = now;
}

export class LearningStore {
  constructor({storage, config, getCode = () => null, fetcher = globalThis.fetch.bind(globalThis), onChange = () => {},
    now = Date.now, retryOptions = {}, locks = globalThis.window?.navigator?.locks}) {
    Object.assign(this, {storage, config, getCode, fetcher, onChange, now});
    this.locks = storage?.changeKeys && locks;
    this.inflight = null;
    this.generation = 0;
    this.status = 'local';
    this.again = false;
    this.storageFailed = false;
    this.changes = new Map();
    this.retry = new SyncRetry({...retryOptions, storage, key: LEARNING_KEY + '-retry'});
    try {
      this.epoch = storage.getItem(RESET_KEY);
      this.state = readState(storage.getItem(LEARNING_KEY));
    } catch {
      this.state = readState(null);
      this.storageFailed = true;
    }
  }

  get items() {
    const { remote, seq, pending } = this.state;
    const cached = this.cache;
    if (cached && cached.remote === remote && cached.seq === seq && cached.length === pending.length) return cached.items;
    const items = applyObservations(remote, pending);
    this.cache = { remote, seq, length: pending.length, items };
    return items;
  }
  get park() { return mergePark(this.state.park, this.state.parkPending); }
  get pending() { return this.state.pending.length + Object.keys(this.state.parkPending).length; }
  notify() { this.onChange(this); }

  refresh() {
    if (this.changes.size) return;
    try {
      if (this.storage.getItem(RESET_KEY) !== this.epoch) return;
      const state = readState(this.storage.getItem(LEARNING_KEY));
      if (state.code && state.code !== normalizeCode(this.getCode())) return;
      this.state = state;
      this.notify();
    } catch { /* Keep the last readable snapshot. */ }
  }

  record(info, kind = 'independent', mode = '') {
    const event = { ...info, eventId: info.eventId || uuid(), kind, mode, at: this.now() };
    if (this.state.receipts.includes(event.eventId) || !applyObservation({}, event)[event.item]) return;
    this.stage({ event });
  }

  decorate(cell, type) {
    const park = cleanPark({ [cell]: { type, at: this.now(), nonce: uuid() } });
    if (!park[cell]) return;
    this.stage({ park });
    return park[cell].nonce;
  }

  stage(change) {
    const key = 'learning-change:' + uuid();
    change.epoch = this.epoch;
    this.changes.set(key, change);
    if (this.locks) {
      // Save the intent synchronously in case this tab closes before its lock.
      // The sequence number is allocated only inside the shared transaction.
      try { this.storage.setItem(key, JSON.stringify(change)); } catch { /* Try the snapshot too. */ }
      try { applyChange(this.state, change); } catch { this.storageFailed = true; }
      this.notify();
    }
    void this.flush();
  }

  commit(reply) {
    if (this.storage.getItem(RESET_KEY) !== this.epoch) return false;
    const raw = this.storage.getItem(LEARNING_KEY);
    const state = readState(raw, this.state.writer);
    const code = normalizeCode(this.getCode());
    if (state.code && code && state.code !== code) return false;
    state.code ||= code;
    const changes = new Map(this.changes);
    const staged = this.storage.changeKeys?.() || [];
    for (const key of staged) {
      const entry = JSON.parse(this.storage.getItem(key) || 'null');
      if (entry && entry.epoch === this.epoch) changes.set(key, entry);
    }
    for (const change of changes.values()) applyChange(state, change);
    if (reply) acknowledge(state, reply, this.now());
    const value = JSON.stringify(state);
    try {
      if (value !== raw && (raw || changes.size || code)) this.storage.setItem(LEARNING_KEY, value);
    } catch (error) {
      this.state = state;
      this.storageFailed = true;
      throw error;
    }
    this.state = state;
    this.changes.clear();
    for (const key of staged) if (changes.has(key)) this.storage.removeItem(key);
    this.storageFailed = false;
    return true;
  }

  // Do not hold a lock while waiting for the network. Read the latest queue
  // again when the response arrives. Plain storage adapters run synchronously.
  transact(action) {
    if (this.locks) return this.locks.request(this.storage.storageKey(LEARNING_KEY), action);
    return action();
  }

  reset() {
    this.generation++;
    this.retry.clear();
    this.again = false;
    this.state = readState(null);
    this.changes.clear();
    try {
      this.epoch = this.storage.getItem(RESET_KEY);
      this.storage.setItem(LEARNING_KEY, JSON.stringify(this.state));
      for (const key of this.storage.changeKeys?.() || []) this.storage.removeItem(key);
      this.storageFailed = false;
    } catch { this.storageFailed = true; }
    this.status = this.storageFailed ? 'storage-error' : 'local';
    this.notify();
  }

  async flush() {
    const code = normalizeCode(this.getCode());
    if (this.state.code && code && this.state.code !== code) this.reset();
    const generation = this.generation;
    try {
      const commit = () => generation === this.generation && this.commit();
      const saved = this.locks ? await this.transact(commit) : commit();
      if (!saved || generation !== this.generation || code !== normalizeCode(this.getCode())) return;
    } catch {
      this.storageFailed = true;
      this.status = 'storage-error';
      this.notify();
      return;
    }
    if (!code) {
      if (this.inflight) this.generation++;
      this.retry.clear();
      this.again = false;
      this.status = 'local';
      this.notify();
      return;
    }
    if (this.inflight) { this.again = true; return this.inflight; }
    if (this.retry.blocked) {
      this.status = 'throttled';
      this.retry.schedule(() => { if (generation === this.generation && normalizeCode(this.getCode()) === code) void this.flush(); });
      this.notify();
      return;
    }
    this.inflight = this.upload(code, generation).finally(() => {
      this.inflight = null;
      if (this.again && this.getCode()) { this.again = false; void this.flush(); }
    });
    return this.inflight;
  }

  async upload(code, generation) {
    const { writer, pending, parkPending } = this.state;
    const events = pending.slice(0, 30), park = { ...parkPending };
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 15000);
    const current = () => generation === this.generation && normalizeCode(this.getCode()) === code;
    this.status = 'syncing';
    this.notify();
    try {
      const response = await this.fetcher(this.config.url + '/rest/v1/rpc/puppy_sync_learning', {
        method: 'POST', headers: {apikey:this.config.key, 'Content-Type':'application/json'}, signal: controller.signal,
        body: JSON.stringify({access_code:code, writer_key:writer, observations:events, park_changes:park}),
      });
      const data = await response.json().catch(() => null);
      const limited = rateLimitError(response, data, this.retry.now());
      if (limited) throw limited;
      if (!response.ok || data?.version !== 1 || !Number.isSafeInteger(data.ack) || !data.items || !data.park) throw Error('sync_unavailable');
      const saved = await this.transact(() => current() && this.commit({writer, data, events, park}));
      if (!saved || !current()) return;
      this.retry.clear();
      this.status = this.pending ? 'pending' : 'synced';
      if (this.state.pending.length) this.again = true;
    } catch (error) {
      if (current()) {
        this.again = false;
        if (error.retryAfterMs) {
          this.retry.pause(error);
          this.retry.schedule(() => { if (current()) void this.flush(); });
          this.status = 'throttled';
        } else this.status = this.pending ? 'pending' : 'offline';
      }
    } finally { clearTimeout(timer); this.notify(); }
  }
}
