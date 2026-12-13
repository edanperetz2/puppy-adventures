const available = () => 'serviceWorker' in navigator && window.isSecureContext;

export function registerOffline() {
  if (!available()) return;
  const register = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (document.readyState === 'complete') void register();
  else window.addEventListener('load', register, { once: true });
}

export function recordingPreloader(keys) {
  let task;
  return () => {
    if (task || !navigator.onLine || !navigator.serviceWorker?.controller) return;
    task = Promise.allSettled(Array.from({ length: 3 }, async (_, lane) => {
      for (let i = lane; i < keys.length; i += 3) {
        const response = await fetch(`./assets/audio/${keys[i]}.mp3`);
        if (!response.ok) throw new Error('Recording unavailable');
        await response.arrayBuffer();
      }
    })).then(results => {
      if (results.some(result => result.status === 'rejected')) task = null;
    });
  };
}

export function mountOfflineAudio(panel, { listen, silence }) {
  const watcher = new AbortController();
  const { signal } = watcher;
  const button = panel.querySelector('[data-download]');
  const status = panel.querySelector('[role="status"]');
  const meter = panel.querySelector('.voice-meter');
  const bar = meter.querySelector('progress');
  const hint = panel.querySelector('.listen-check [role="status"]');
  const initialHint = hint.textContent;
  let port, timer, playing, pack;
  let sampleId = 0;

  function stopSample() {
    if (!playing) return;
    playing.setAttribute('aria-pressed', 'false');
    playing = null;
    hint.textContent = initialHint;
    silence();
  }

  for (const sample of panel.querySelectorAll('[data-sample]')) {
    sample.addEventListener('click', async () => {
      const stop = playing === sample;
      stopSample();
      if (stop) return;
      const id = ++sampleId;
      playing = sample;
      sample.setAttribute('aria-pressed', 'true');
      hint.textContent = 'משמיעים דוגמה…';
      const ok = await listen(sample.dataset.sample);
      if (playing !== sample || id !== sampleId) return;
      stopSample();
      hint.textContent = ok ? 'אם לא שמעתם, בדקו את עוצמת הקול במכשיר.' : 'הדוגמה לא זמינה. בדקו את החיבור ונסו שוב.';
    }, { signal });
  }

  function disconnect() {
    clearTimeout(timer);
    port?.close();
    port = null;
  }
  function close() {
    disconnect();
    watcher.abort();
    stopSample();
  }

  if (!available()) {
    status.textContent = 'הדפדפן הזה אינו תומך בהורדה למשחק בלי אינטרנט.';
    button.hidden = true;
    return close;
  }
  const service = navigator.serviceWorker;

  function retryStatus() {
    disconnect();
    pack = null;
    button.hidden = false;
    button.disabled = false;
    button.textContent = 'בדיקה חוזרת';
    status.textContent = 'לא הצלחנו לבדוק אילו הקלטות שמורות. אפשר לנסות שוב.';
  }

  function show(data) {
    const { bytes, count, total, busy, incomplete } = data;
    pack = data;
    meter.hidden = false;
    bar.max = total;
    bar.value = count;
    meter.querySelector('bdi').textContent = count.toLocaleString('he-IL') + ' / ' + total.toLocaleString('he-IL');
    button.hidden = count === total;
    button.disabled = busy || !navigator.onLine;
    button.textContent = busy ? 'ההורדה מתבצעת…' : count ? 'המשך ההורדה' : 'הורדת ההקלטות';
    // Keep the live region quiet while the progress bar changes.
    const message = count === total ? 'כל ההקלטות שמורות במכשיר הזה. אפשר לשחק בלי אינטרנט.'
      : !navigator.onLine ? 'אין חיבור לאינטרנט. ההקלטות שנשמרו זמינות גם עכשיו.'
      : busy ? 'שומרים הקלטות במכשיר. כדאי להשאיר את המשחק פתוח עד לסיום.'
      : incomplete ? 'ההורדה נעצרה. בדקו את החיבור ואת המקום הפנוי ואז המשיכו מהנקודה שבה עצרתם.'
      : 'כדי לשמוע את כל המילים גם בלי אינטרנט, הורידו את ההקלטות למכשיר (עד כ־' + Math.ceil(bytes / 1000000) + ' מ״ב).';
    if (status.textContent !== message) status.textContent = message;
  }

  function ask(type) {
    disconnect();
    button.disabled = true;
    const worker = service.controller;
    timer = setTimeout(retryStatus, 12000);
    if (!worker) {
      status.textContent = 'מכינים את המשחק לשימוש בלי אינטרנט…';
      return;
    }
    const channel = new MessageChannel();
    port = channel.port1;
    port.onmessage = ({ data }) => {
      if (port !== channel.port1) return;
      if (data.error) return retryStatus();
      if (data.done) disconnect();
      else {
        clearTimeout(timer);
        timer = setTimeout(retryStatus, 45000);
      }
      show(data);
    };
    try { worker.postMessage({ type }, [channel.port2]); }
    catch { retryStatus(); }
  }

  const update = () => ask('offline-status');
  button.addEventListener('click', () => {
    if (!pack) return update();
    if (navigator.onLine) ask('offline-download');
  }, { signal });
  service.addEventListener('controllerchange', update, { signal });
  window.addEventListener('online', update, { signal });
  window.addEventListener('offline', () => { if (pack) show(pack); }, { signal });
  update();
  return close;
}
