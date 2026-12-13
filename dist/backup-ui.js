import { exportAlbum, readBackup, MAX_BACKUP_BYTES } from './album-backup.js';
import { uiIcon } from './art.js';

export function albumStatus(album, failed) {
  if (failed) return 'השמירה במכשיר לא הושלמה';
  if (!album.linked) return 'האלבום בדפדפן הזה בלבד';
  if (album.pending) return 'נשמר במכשיר · ממתין לאישור האלבום המשפחתי';
  if (album.status === 'offline' || album.status === 'throttled') return 'אלבום משפחתי · העותק האחרון במכשיר';
  if (album.status === 'syncing') return 'אלבום משפחתי · בודקים עדכונים';
  return album.state.receipt ? 'אלבום משפחתי · השמירה אושרה' : 'אלבום משפחתי · מחובר';
}

export function mountBackup(panel, { album, snapshot, restore, retry, reload, version }) {
  panel.innerHTML = `<div class="backup-summary">
    <span class="backup-symbol" aria-hidden="true">${uiIcon('album')}</span>
    <div><h3>שמירה וגיבוי</h3><p data-album-state></p><p data-last-sync hidden></p></div>
    <strong data-backup-count></strong>
  </div>
  <div class="backup-failure" hidden><p></p>
    <button type="button" class="secondary-button" data-backup="retry">לנסות לשמור שוב</button></div>
  <details id="backup-actions"><summary>גיבוי ושחזור של האלבום</summary>
    <p>הגיבוי כולל מדבקות וסיכומי התקדמות. קוד המשפחה, הקלטות, ציורים, הפארק ומשחקים באמצע אינם כלולים. שמרו את הקובץ במקום פרטי.</p>
    <div class="backup-buttons">
      <button type="button" class="primary-button" data-backup="download">שמירת קובץ גיבוי</button>
      <button type="button" class="secondary-button" data-backup="choose">בחירת קובץ לשחזור</button>
    </div>
    <input type="file" hidden accept=".json,application/json" aria-label="קובץ גיבוי של האלבום">
    <p data-linked-backup hidden>המכשיר מחובר לאלבום משפחתי. במכשיר נוסף מומלץ להתחבר עם הקוד. שחזור מקובץ זמין רק בדפדפן שאינו מחובר.</p>
    <div class="backup-preview" hidden>
      <p></p><p>השחזור יוסיף את ההתקדמות החסרה במכשיר הזה בלבד. אין צורך לאפס את המשחק.</p>
      <div class="backup-buttons"><button type="button" class="primary-button" data-backup="confirm">אישור השחזור</button>
      <button type="button" class="secondary-button" data-backup="cancel">ביטול</button></div>
    </div>
    <small>גרסת המשחק <bdi dir="ltr">${version}</bdi></small>
  </details>
  <div data-update-ready hidden><p>עדכון המשחק מוכן. אפשר לשמור את המשחק ולהמשיך בגרסה החדשה.</p>
    <button type="button" class="secondary-button" data-backup="reload">שמירה וטעינה מחדש</button></div>
  <p class="backup-message" role="status"></p>`;
  const button = action => panel.querySelector(`[data-backup="${action}"]`);
  const message = panel.querySelector('.backup-message');
  const file = panel.querySelector('input');
  const preview = panel.querySelector('.backup-preview');
  const active = () => panel.closest('dialog')?.open;
  let candidate, generation = 0;
  function cancel() {
    generation++;
    candidate = null;
    preview.hidden = true;
    file.value = '';
    message.textContent = '';
  }

  button('retry').onclick = async () => {
    const saved = await retry();
    message.textContent = saved ? 'השמירה במכשיר הושלמה.' : 'עדיין לא הצלחנו לשמור. השאירו את המשחק פתוח.';
  };
  button('reload').onclick = reload;
  button('download').onclick = async () => {
    const download = button('download');
    download.disabled = true;
    try {
      const { progress, awarded } = snapshot();
      const json = await exportAlbum(progress, awarded);
      if (!active()) return;
      const link = document.createElement('a');
      link.download = `puppy-album-${new Date().toISOString().slice(0,10)}-${progress.stickers.length}.json`;
      link.href = URL.createObjectURL(new Blob([json], { type:'application/json' }));
      panel.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      message.textContent = `הקובץ הוכן עם ${progress.stickers.length} מדבקות. ודאו שנשמר בתיקיית ההורדות.`;
    } catch {
      message.textContent = 'לא הצלחנו להכין את הקובץ. השאירו את המשחק פתוח ונסו שוב.';
    } finally { download.disabled = false; }
  };

  button('choose').onclick = () => { cancel(); file.click(); };
  button('cancel').onclick = () => { cancel(); button('choose').focus(); };
  file.onchange = async () => {
    const input = file.files[0], id = ++generation;
    if (!input) return;
    try {
      if (input.size > MAX_BACKUP_BYTES) throw Error('too_large');
      const data = await readBackup(await input.text());
      if (!active() || id !== generation || album.linked) return;
      const date = new Date(data.created).toLocaleDateString('he-IL');
      candidate = data;
      preview.querySelector('p').textContent = `בגיבוי מ־${date} יש ${data.progress.stickers.length} מדבקות. במכשיר יש כעת ${snapshot().progress.stickers.length}.`;
      preview.hidden = false;
      button('cancel').focus();
    } catch {
      if (id === generation) message.textContent = 'הקובץ אינו גיבוי תקין של המשחק. האלבום לא השתנה.';
    }
  };
  button('confirm').onclick = () => {
    if (!candidate || !active() || album.linked || album.joining) return;
    try {
      const count = restore(candidate);
      cancel();
      message.textContent = `האלבום נשמר במכשיר עם ${count} מדבקות.`;
    } catch (error) {
      cancel();
      message.textContent = error.message === 'different_album'
        ? 'הגיבוי אינו כולל את כל ההתקדמות הקיימת. האלבום נשאר כפי שהיה.'
        : 'לא ניתן להשלים את השחזור במכשיר הזה. בדקו את החיבור לאלבום ואת המקום הפנוי.';
    }
    button('choose').focus();
  };
}

export function updateBackup(panel, { album, count, failed, learningFailed, updateReady }) {
  if (!panel?.querySelector('.backup-summary')) return;
  panel.querySelector('[data-album-state]').textContent = albumStatus(album, failed);
  panel.querySelector('[data-backup-count]').textContent = count + ' מדבקות';
  const last = panel.querySelector('[data-last-sync]');
  const { receipt, own, confirmed } = album.state || {};
  last.hidden = !receipt && !album.pending;
  if (!last.hidden) {
    const time = receipt && new Date(receipt).toLocaleString('he-IL', {day:'numeric', month:'numeric', hour:'2-digit', minute:'2-digit'});
    const rounds = Math.max(0, own.sessions - confirmed.sessions);
    last.textContent = [time && `אישור אחרון ב־${time}`, rounds && `הרפתקאות שממתינות לאישור: ${rounds}`].filter(Boolean).join(' · ');
  }
  const warning = panel.querySelector('.backup-failure');
  warning.hidden = !(failed || learningFailed);
  if (!warning.hidden) warning.querySelector('p').textContent = learningFailed
    ? 'השאירו את המשחק פתוח ונסו לשמור שוב. קובץ הגיבוי כולל את המדבקות, אבל אינו כולל את הפארק ואת היסטוריית הלמידה.'
    : 'השאירו את המשחק פתוח. אפשר לשמור קובץ גיבוי גם אם השמירה בדפדפן נכשלה.';
  panel.querySelector('[data-linked-backup]').hidden = !album.linked;
  panel.querySelector('[data-backup="choose"]').hidden = album.linked;
  if (album.linked) panel.querySelector('.backup-preview').hidden = true;
  panel.querySelector('[data-update-ready]').hidden = !updateReady;
  panel.querySelector('[data-backup="reload"]').disabled = failed || learningFailed;
}
