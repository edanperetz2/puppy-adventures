// Classic workers also support browsers without module service workers.
importScripts('./narration-mp3.js?v=2');
const CACHE = 'puppy-adventures-shell-2.38.0';
const RECORDINGS = 'puppy-adventures-recordings-v1';
const BASE = new URL('./', self.location.href);
const asset = path => new URL(path, BASE).href;
const latestLegacy = async () => (await caches.keys()).filter(key => /^puppy-adventures-\d/.test(key)).at(-1);
let catalogPromise, legacyPromise, downloading;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(asset('offline-core.json'), { cache: 'no-store' });
    if (!response.ok) throw new Error('Offline asset list unavailable');
    const assets = await response.json();
    const cache = await caches.open(CACHE);
    await cache.addAll(['./offline-core.json', './offline-audio.json', ...assets].map(asset));
    await refreshSavedVoices(cache);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = new Set([CACHE, RECORDINGS, await latestLegacy()]);
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('puppy-adventures-') && !keep.has(key)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
// Safari requests MP3 byte ranges. Cached recordings must return a real partial
// response, including offline, instead of a 200 response containing the file.
async function serveRange(request, response) {
  const header = request.headers.get('range');
  if (!header || response.status !== 200) return response;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return response;
  const buffer = await response.arrayBuffer();
  const size = buffer.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  const headers = new Headers(response.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.delete('Content-Encoding');
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) {
    headers.set('Content-Range', `bytes */${size}`);
    headers.set('Content-Length', '0');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(buffer.slice(start, end + 1), { status: 206, headers });
}

function audioCatalog(shell) {
  return catalogPromise ??= shell.match(asset('offline-audio.json')).then(response => response.json()).catch(error => {
    catalogPromise = null;
    throw error;
  });
}

function recordingKey(url, sha) {
  const key = new URL(url);
  key.search = `?v=${sha}`;
  return key.href;
}

async function refreshSavedVoices(shell) {
  const voices = await caches.open(RECORDINGS);
  const saved = new Set((await voices.keys()).map(request => request.url));
  if (!saved.size) return;
  const paths = new Set([...saved].map(url => url.split('?')[0]));
  const { recordings } = await audioCatalog(shell);
  const retakes = Object.entries(recordings).filter(([path, sha]) =>
    paths.has(asset(path)) && !saved.has(recordingKey(asset(path), sha)));
  // Replace only voices this device has already downloaded. If a corrected
  // word cannot be saved, keep the previous worker active and retry on update.
  for (let i = 0; i < retakes.length; i += 4) {
    await Promise.all(retakes.slice(i, i + 4).map(async ([path, sha]) => {
      const url = asset(path);
      if (await shell.match(url)) return;
      const response = await fetch(url, { cache: 'reload' });
      if (!await rememberRecording(response, voices, recordingKey(url, sha), sha)) throw new Error('Could not save updated voice');
    }));
  }
}

async function getRecording(url, sha, shell, recordings, requireSave = false) {
  const key = recordingKey(url, sha);
  const cached = await shell.match(url) || await recordings.match(key);
  if (cached) return cached;

  // An earlier installed copy already has full audio responses. Reuse only
  // exact recordings so a changed pronunciation cannot be served from it.
  const legacy = await (legacyPromise ??= latestLegacy().then(name => name ? caches.open(name) : null));
  const previous = await legacy?.match(url);
  if (previous && await rememberRecording(previous, recordings, key, sha)) return previous;

  const response = await fetch(url, { cache: 'no-cache' });
  const saved = await rememberRecording(response, recordings, key, sha);
  if (requireSave && !saved) throw new Error('Recording could not be verified or saved');
  return response;
}

async function recordingMatches(bytes, sha) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') === sha;
}

async function rememberRecording(response, cache, key, sha) {
  if (response.status !== 200) return false;
  const bytes = await response.clone().arrayBuffer();
  if (!await recordingMatches(bytes, sha)) return false;
  const headers = new Headers(response.headers);
  headers.delete('Content-Encoding');
  try {
    await cache.put(key, new Response(bytes, { headers }));
    return true;
  } catch { return false; }
}

// Safari often asks for a probe, then the full clip. Share the work but
// give each request its own Response so ranges can be read independently.
const voices = new Map();
function preparedVoice(filename, master, sha, catalog, shell) {
  if (voices.has(filename)) return voices.get(filename);
  if (voices.size >= 6) voices.delete(voices.keys().next().value);
  const forget = () => { if (voices.get(filename) === task) voices.delete(filename); };
  const task = (async () => {
    const response = await getRecording(asset(master), sha, shell, await caches.open(RECORDINGS));
    if (!response.ok) { forget(); return { response }; }
    const bytes = new Uint8Array(await response.arrayBuffer());
    // A changed CDN take must not inherit the old take's trim or stay in memory.
    const verified = await recordingMatches(bytes, sha);
    if (!verified) forget();
    const onset = verified ? catalog.onsets?.[filename.slice(0, -4)] : undefined;
    return { voice: prepareNarrationMp3(bytes, onset) };
  })().catch(error => { forget(); throw error; });
  voices.set(filename, task);
  return task;
}

async function gameAsset(request, url) {
  const shell = await caches.open(CACHE);
  // Derive playback from the existing verified offline pack, including packs
  // downloaded before the lead-in was added. Apply ranges to the final bytes.
  if (url.href.startsWith(asset('./assets/voice/')) && url.pathname.endsWith('.mp3')) {
    const filename = url.pathname.split('/').pop();
    const master = './assets/audio/' + filename;
    const catalog = await audioCatalog(shell);
    const sha = catalog.recordings[master];
    if (!sha) return Response.error();
    const { response, voice } = await preparedVoice(filename, master, sha, catalog, shell);
    if (response) return response.clone();
    return serveRange(request, new Response(voice, { headers: {
      'Content-Type': 'audio/mpeg', 'Content-Length': String(voice.length), 'Accept-Ranges': 'bytes',
    } }));
  }
  const cached = await shell.match(request);
  if (cached) return serveRange(request, cached);
  // On iOS, the first audio request can ask for only a few bytes. Store the
  // full recording once, then answer the requested range on or off network.
  if (url.pathname.endsWith('.mp3') && url.href.startsWith(asset('./assets/audio/'))) {
    const { recordings } = await audioCatalog(shell);
    const sha = recordings[`./${url.href.slice(BASE.href.length)}`];
    if (sha) return serveRange(request, await getRecording(url.href, sha, shell, await caches.open(RECORDINGS)));
  }
  if (url.href === asset('./assets/theater-stage.webp')) {
    const response = await fetch(request);
    if (response.ok) await shell.put(request, response.clone()).catch(() => {});
    return response;
  }
  return fetch(request);
}

async function navigationResponse(request) {
  const controller = new AbortController();
  let timer;
  try {
    const response = await Promise.race([
      fetch(request, { signal: controller.signal }),
      new Promise((_, reject) => {
        timer = setTimeout(() => { controller.abort(); reject(new Error('Navigation timed out')); }, 3200);
      }),
    ]);
    if (response.status !== 408 && response.status < 500) return response;
    const shell = await caches.open(CACHE);
    return await shell.match(asset('index.html')) || response;
  } catch {
    const shell = await caches.open(CACHE);
    return await shell.match(asset('index.html')) || Response.error();
  } finally { clearTimeout(timer); }
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(navigationResponse(event.request));
    return;
  }
  event.respondWith(gameAsset(event.request, url).catch(() => Response.error()));
});

async function installRecordings(shell, recordings, missing, report) {
  let finished = 0;
  for (let i = 0; i < missing.length; i += 6) {
    const results = await Promise.allSettled(missing.slice(i, i + 6).map(async ([path, sha]) => {
      const response = await getRecording(asset(path), sha, shell, recordings, true);
      void response.body?.cancel().catch(() => {});
      if (++finished % 25 === 0) report(finished);
    }));
    // Stop on a lost connection or full storage. Resume by scanning the
    // verified cache next time, even if the page or worker has restarted.
    if (results.every(result => result.status === 'rejected')) break;
  }
}

const watchers = new Set();
self.addEventListener('message', event => {
  const { type } = event.data || {};
  const port = event.ports[0];
  if (!port || !['offline-status', 'offline-download'].includes(type)) return;
  event.waitUntil((async () => {
    const shell = await caches.open(CACHE);
    const voiceCache = await caches.open(RECORDINGS);
    const { bytes, recordings } = await audioCatalog(shell);
    const entries = Object.entries(recordings);
    const missingVoices = async () => {
      const stored = new Set((await Promise.all([shell.keys(), voiceCache.keys()])).flat().map(request => request.url));
      return entries.filter(([path, sha]) => !stored.has(asset(path)) && !stored.has(recordingKey(asset(path), sha)));
    };
    let missing = await missingVoices();
    const total = entries.length;
    const already = total - missing.length;
    if (type === 'offline-download' && missing.length && !downloading) {
      downloading = installRecordings(shell, voiceCache, missing, count => {
        for (const watcher of watchers) watcher.postMessage({ bytes, count: already + count, total, busy: true });
      }).finally(() => { downloading = null; });
    }
    const attempt = downloading;
    if (attempt) {
      port.postMessage({ bytes, count: already, total, busy: true });
      watchers.add(port);
      try { await attempt; } finally { watchers.delete(port); }
      missing = await missingVoices();
    }
    port.postMessage({ bytes, count: total - missing.length, total, done: true, incomplete: Boolean(attempt && missing.length) });
  })().catch(() => port.postMessage({ done: true, error: true })));
});
