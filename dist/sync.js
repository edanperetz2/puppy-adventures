import { finishSession, freshProgress, sanitizeProgress } from './engine.js?v=2.2.2-six';
import { STICKERS, MISSION_IDS } from './content.js';
import { recordLetters, pendingLetterPractice } from './letter-progress.js';
import { recordClockLesson } from './clock-learning.js';
import { SyncRetry, rateLimitError } from './sync-retry.js';
import { LOCAL_FLOOR_KEY, RESET_KEY, higherProgress, mergeAwards, recoverAwards, rememberAward, roundUuid } from './progress-preservation.js';
import { afterRestore } from './album-backup.js';
import { FAMILY_KEY as KEY } from './profiles.js';

const JOINING = KEY + '-joining';
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const keepStickers = (progress, saved) => {
  const earned = new Set([...progress.stickers, ...saved.stickers]);
  return STICKERS.filter((id, index) => index < progress.sessions || earned.has(id));
};

export function normalizeCode(value) {
  const code = String(value || '').toUpperCase().replace(/[\s-]/g, '');
  return /^[0-9A-HJKMNP-TV-Z]{24}$/.test(code) ? code : null;
}

export function formatCode(code) { return code.match(/.{1,4}/g).join('-'); }

export function newCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), n => ALPHABET[n & 31]).join('');
}

async function deviceId(seed, code) {
  // One temporary seed lets a retry recover the same UUID even after a
  // mistyped code. Different families never receive the same device ID.
  const input = new TextEncoder().encode(`${seed}:${code}`);
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', input), 0, 16);
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}

export function withPending(remote, own, confirmed) {
  const next = sanitizeProgress(remote);
  for (const mission of MISSION_IDS) {
    const sessions = Math.max(0, own.missions[mission] - confirmed.missions[mission]);
    const stars = Math.max(0, own.skills[mission].correct - confirmed.skills[mission].correct);
    next.sessions += sessions;
    next.stars += stars;
    next.missions[mission] += sessions;
    next.skills[mission].correct += stars;
    next.skills[mission].assisted += Math.max(0, own.skills[mission].assisted - confirmed.skills[mission].assisted);
  }
  next.sessions = Math.max(next.sessions, Object.values(next.missions).reduce((sum, n) => sum + n, 0));
  next.stars = Math.max(next.stars, Object.values(next.skills).reduce((sum, skill) => sum + skill.correct, 0));
  next.stickers = keepStickers(next, own);
  next.letterPractice = pendingLetterPractice(next.letterPractice, own.letterPractice, confirmed.letterPractice);
  next.clockLessons |= own.clockLessons;
  return next;
}

function sameContribution(a, b) {
  return a.clockLessons === b.clockLessons && MISSION_IDS.every(m => a.missions[m] === b.missions[m] && a.skills[m].correct === b.skills[m].correct && a.skills[m].assisted === b.skills[m].assisted) && JSON.stringify(a.letterPractice) === JSON.stringify(b.letterPractice);
}

// A successful HTTP response can still be an older snapshot. Only the
// counters travel to the server. Nonsequential sticker IDs are kept locally.
function requireTotals(remote, expected, reason = 'sync_unavailable') {
  if (remote.sessions < expected.sessions || remote.stars < expected.stars
      || !sameContribution(remote, higherProgress(remote, expected))) throw Error(reason);
}

export function compactContribution(progress) {
  const safe = sanitizeProgress(progress);
  // The RPC needs counters only; a 1,000-item sticker list exceeds its size cap.
  return { missions: safe.missions, skills: Object.fromEntries(MISSION_IDS.map(id => [id, { correct: Math.max(safe.skills[id].correct, safe.missions[id] * 6), assisted: safe.skills[id].assisted }])), letterPractice: safe.letterPractice, clockLessons: safe.clockLessons };
}

export class SharedAlbum {
  constructor({ config, storage, localProgress, fetcher = globalThis.fetch.bind(globalThis), onChange = () => {}, retryOptions = {} }) {
    this.config = config;
    this.fetcher = fetcher;
    this.onChange = onChange;
    this.storage = storage;
    this.status = 'local';
    this.storageFailed = false;
    this.joining = false;
    this.generation = 0;
    this.inflight = null;
    this.again = false;
    this.state = null;
    try {
      this.storage ||= globalThis.localStorage;
      const saved = JSON.parse(this.storage.getItem(KEY) || 'null');
      if (normalizeCode(saved?.code) && /^[0-9a-f-]{36}$/i.test(saved.device)) {
        this.state = { receipt: Number.isSafeInteger(saved.receipt) ? saved.receipt : 0, code: normalizeCode(saved.code), device: saved.device, own: sanitizeProgress(saved.own), confirmed: sanitizeProgress(saved.confirmed), remote: sanitizeProgress(saved.remote), completedIds: (Array.isArray(saved.completedIds) ? saved.completedIds : []).filter(id => /^[0-9a-f-]{36}$/i.test(id)).slice(-10000) };
        // The game also saves the last album it showed. Use that copy to
        // recover earned sticker IDs if the browser saved one key late.
        if (localProgress) this.state.remote.stickers = keepStickers(this.state.remote, sanitizeProgress(localProgress));
        const recovered = recoverAwards(this.storage, this.state.device, this.state.own, this.state.completedIds);
        this.state.own = recovered.progress; this.state.completedIds = recovered.awarded;
        this.status = this.pending ? 'pending' : 'synced';
      }
    } catch { /* Browser restrictions must never block the local game. */ }
    this.retry = new SyncRetry({ ...retryOptions, storage: this.storage, key: `${KEY}-retry` });
    this.creationRetry = new SyncRetry({ ...retryOptions, storage: this.storage, key: `${KEY}-creation-retry` });
  }

  get linked() { return Boolean(this.state); }
  get pending() { return this.linked && !sameContribution(this.state.own, this.state.confirmed); }
  get progress() { return this.linked ? withPending(this.state.remote, this.state.own, this.state.confirmed) : null; }
  get code() { return this.state?.code || null; }

  refreshDevice() {
    if (!this.state) return false;
    const saved = JSON.parse(this.storage.getItem(KEY) || 'null');
    if (saved?.device !== this.state.device || normalizeCode(saved?.code) !== this.state.code) {
      // A different tab reset this device or paired it with another family.
      // An old tab or delayed network response must not restore its own link.
      this.generation++; this.state = null; this.again = false; this.status = 'local';
      return false;
    }
    const merged = mergeAwards(this.storage, saved.device, this.state.own, this.state.completedIds,
      saved.own, saved.completedIds || []);
    this.state.own = merged.progress; this.state.completedIds = merged.awarded;
    this.expiredReceipts = merged.expired;
    this.state.confirmed = higherProgress(this.state.confirmed, saved.confirmed);
    this.state.remote = higherProgress(this.state.remote, saved.remote);
    if (Number.isSafeInteger(saved.receipt)) this.state.receipt = Math.max(this.state.receipt, saved.receipt);
    return true;
  }

  prepareEdit() {
    if (!this.linked) throw Error('not_linked');
    try { this.refreshDevice(); }
    catch { this.storageFailed = true; } // Preserve in memory until storage is readable again.
    if (!this.linked) throw Error('not_linked');
  }

  persist() {
    try {
      if (!this.refreshDevice()) return false;
      this.storage.setItem(KEY, JSON.stringify(this.state));
      this.storageFailed = false;
      for (const key of this.expiredReceipts || []) this.storage.removeItem(key);
      return true;
    } catch {
      this.storageFailed = true;
      this.status = 'storage-error';
      return false;
    }
  }

  notify() { this.onChange(this); }

  async request(state, own, create = false) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await this.fetcher(`${this.config.url}/rest/v1/rpc/puppy_sync_album`, {
        method: 'POST',
        headers: { apikey: this.config.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_code: state.code, device_key: state.device, device_totals: own ? compactContribution(own) : null, create_album: create }),
        signal: controller.signal,
      });
      const value = await response.json().catch(() => null);
      const limited = rateLimitError(response, value, this.retry.now());
      if (limited) throw limited;
      if (!response.ok) {
        const message = value?.message === 'album_not_found' ? 'album_not_found' : 'sync_unavailable';
        throw new Error(message);
      }
      if (value?.version !== 1 || !Number.isSafeInteger(value.sessions)) throw new Error('sync_unavailable');
      return sanitizeProgress(value);
    } finally { clearTimeout(timeout); }
  }

  async link(code, local, options = {}) {
    if (this.joining) throw new Error('already_linked');
    this.joining = true;
    try {
      const start = () => this.join(code, local, options);
      const locks = globalThis.navigator?.locks;
      return await (locks ? locks.request(this.storage.storageKey?.(JOINING) || JOINING, start) : start());
    } finally { this.joining = false; }
  }

  async join(code, local, { create = false, getLocal = () => local } = {}) {
    const valid = normalizeCode(code);
    if (!valid) throw new Error('invalid_code');
    if (this.linked) throw new Error('already_linked');
    if (create && this.creationRetry.blocked) throw this.creationRetry.error('album_creation_limited');
    if (this.retry.blocked) throw this.retry.error();
    // The server takes the maximum per device, then sums different devices.
    // Reserve one identity BEFORE sending, including across lost replies/reloads.
    // Only a newly generated creation code needs to survive a failed request.
    const generation = this.generation;
    let attempt, epoch, floor;
    try {
      if (this.storage.getItem(KEY)) throw Error('already_linked');
      epoch = this.storage.getItem(RESET_KEY) ?? null;
      attempt = JSON.parse(this.storage.getItem(JOINING) || 'null');
      if (!attempt || attempt.epoch !== epoch || !roundUuid.test(attempt.seed)) attempt = { epoch, seed: crypto.randomUUID() };
      if (create) attempt.createCode = normalizeCode(attempt.createCode) || valid;
      this.storage.setItem(JOINING, JSON.stringify(attempt));
      floor = JSON.parse(this.storage.getItem(LOCAL_FLOOR_KEY) || 'null');
    } catch { throw new Error('storage_unavailable'); }
    const target = create ? attempt.createCode : valid;
    const candidate = { code: target, device: await deviceId(attempt.seed, target) };
    const baseline = value => !create && value?.epoch === epoch ? value.restored : undefined;
    const restored = baseline(floor);
    const assertCurrent = () => {
      if (generation !== this.generation || (this.storage.getItem(RESET_KEY) ?? null) !== epoch || this.storage.getItem(KEY)
          || JSON.parse(this.storage.getItem(JOINING) || 'null')?.seed !== attempt.seed) throw Error('sync_unavailable');
      const latest = JSON.parse(this.storage.getItem(LOCAL_FLOOR_KEY) || 'null');
      if (JSON.stringify(baseline(latest)) !== JSON.stringify(restored)) throw Error('scope_changed');
      return latest;
    };
    let snapshot;
    try {
      assertCurrent();
      const family = restored ? await this.request(candidate, null) : null;
      assertCurrent();
      if (restored) requireTotals(family, restored, 'different_album');
      snapshot = sanitizeProgress(getLocal());
      candidate.own = restored ? afterRestore(snapshot, restored, family) : snapshot;
      candidate.remote = await this.request(candidate, candidate.own, create);
      requireTotals(candidate.remote, snapshot);
    }
    catch (error) {
      if (generation === this.generation && error.retryAfterMs) {
        (error.message === 'album_creation_limited' ? this.creationRetry : this.retry).pause(error);
      }
      throw error;
    }
    // A round can finish in another tab while a parent is connecting.
    floor = assertCurrent();
    const latest = higherProgress(snapshot, getLocal());
    const combined = floor?.epoch === epoch ? higherProgress(latest, floor.progress) : latest;
    candidate.completedIds = floor?.epoch === epoch ? floor.awarded || [] : [];
    candidate.receipt = Date.now();
    candidate.confirmed = sanitizeProgress(candidate.own);
    candidate.own = restored ? afterRestore(combined, restored, candidate.remote) : combined;
    candidate.remote.stickers = keepStickers(candidate.remote, combined);
    try { this.storage.setItem(KEY, JSON.stringify(candidate)); }
    catch { throw new Error('storage_unavailable'); }
    try { this.storage.removeItem(JOINING); } catch { /* The durable pairing takes precedence. */ }
    this.state = candidate;
    this.generation++;
    this.status = this.pending ? 'pending' : 'synced';
    this.retry.clear();
    this.notify();
    if (this.pending) void this.flush();
    return this.progress;
  }

  complete(mission, assisted, letterRound = null, roundId = null, questionCount) {
    this.prepareEdit();
    this.state.completedIds ||= [];
    if (roundId && this.state.completedIds.includes(roundId)) return { progress: this.progress, sticker: null };
    if (roundId) this.state.completedIds = [...this.state.completedIds, roundId].slice(-10000);
    const before = this.progress;
    try { rememberAward(this.storage, this.state.device, mission, assisted, letterRound, roundId, questionCount ?? 6); }
    catch { /* Main pairing snapshot still records an award when storage is full. */ }
    this.state.own = finishSession(this.state.own, mission, assisted, letterRound, questionCount).progress;
    this.status = 'pending';
    this.persist();
    const progress = this.progress;
    const sticker = progress.stickers.find(id => !before.stickers.includes(id)) || null;
    this.notify();
    void this.flush();
    return { progress, sticker };
  }

  recordWriting(language, id, mode = 'writing') {
    this.prepareEdit();
    if (!['writing', 'writingMain'].includes(mode)) throw new Error('invalid_writing_mode');
    this.state.own.letterPractice = recordLetters(this.state.own.letterPractice, language, mode, [id]);
    this.status = 'pending';
    this.persist();
    this.notify(); void this.flush();
    return this.progress;
  }

  recordClockLesson(index) {
    this.prepareEdit();
    const mask = recordClockLesson(this.state.own.clockLessons, index);
    if (mask === this.state.own.clockLessons) return this.progress;
    this.state.own.clockLessons = mask;
    this.status = 'pending';
    this.persist();
    this.notify(); void this.flush();
    return this.progress;
  }

  flush() {
    if (!this.linked) return Promise.resolve();
    if (this.inflight) { this.again = true; return this.inflight; }
    if (this.retry.blocked) {
      this.status = 'throttled';
      const generation = this.generation;
      this.retry.schedule(() => { if (generation === this.generation) void this.flush(); });
      this.notify();
      return Promise.resolve();
    }
    this.inflight = this.performFlush().finally(() => {
      this.inflight = null;
      if (this.again && this.linked) { this.again = false; void this.flush(); }
    });
    return this.inflight;
  }

  async performFlush() {
    try { if (!this.refreshDevice()) return; } catch {
      this.storageFailed = true; this.status = 'storage-error'; this.notify(); return;
    }
    if (this.storageFailed) this.persist();
    const generation = this.generation;
    const captured = sanitizeProgress(this.state.own);
    const state = this.state;
    this.status = 'syncing';
    this.notify();
    try {
      const remote = await this.request(state, captured);
      if (generation !== this.generation || !this.refreshDevice()) return;
      requireTotals(remote, withPending(state.remote, captured, state.confirmed));
      remote.stickers = keepStickers(remote, state.remote);
      this.state.receipt = Date.now();
      this.state.remote = remote;
      this.state.confirmed = higherProgress(this.state.confirmed, captured);
      this.retry.clear();
      this.status = this.pending ? 'pending' : 'synced';
      this.persist();
    } catch (error) {
      if (generation !== this.generation) return;
      this.again = false;
      if (error.retryAfterMs) {
        this.retry.pause(error);
        this.retry.schedule(() => { if (generation === this.generation) void this.flush(); });
        this.status = 'throttled';
      } else this.status = this.pending ? 'pending' : 'offline';
    }
    this.notify();
  }

  disconnect() {
    if (this.state && this.refreshDevice()) this.storage.removeItem(KEY);
    this.generation++;
    this.state = null;
    this.again = false;
    this.retry.clear();
    this.status = 'local';
    this.storageFailed = false;
    this.notify();
  }
}
