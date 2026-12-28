import { applyHebrewText } from './hebrew-display.js';
import { switchTheme } from './appearance.js';
import { LearningStore } from './learning-sync.js?v=2.2.2-six';
import { LEARNING_KEY } from './learning.js';
import { mountDashboard } from './parent-dashboard.js';
import { parentLearning, learningStatus } from './learning-parent.js?v=2.3.3-dictation';
import { MISSIONS, MISSION_IDS, STICKERS, READING_LEVELS } from './content.js?v=2.7.1-pepper';
import { freshProgress, sanitizeSettings, sanitizeProgress } from './engine.js?v=2.7.1-pepper';
import { art, uiIcon } from './art.js?v=2.7.0-science';
import { Narrator } from './audio.js?v=2.20.1';
import { SharedAlbum } from './sync.js?v=2.2.6-album';
import { RESET_KEY, RECEIPT_PREFIX, higherProgress, localScope, mergeAwards, pairingDevice, retainLocalAlbum, rememberAward } from './progress-preservation.js';
import { FAMILY_KEY } from './profiles.js?v=2.2.3-ariel';
import { SYNC_CONFIG } from './sync-config.js';
import { mountFamilyPanel, updateFamilyStatus } from './family-ui.js?v=2.2.6-album';
import { restoreAlbum } from './album-backup.js';
import { albumStatus, mountBackup, updateBackup } from './backup-ui.js';
import { albumReminders } from './album-reminders.js';
import { CLOCK_LEVELS } from './clock.js';
import { readShelf, togglePick, SHELF_KEY, shelfPage, shelfControls, shelfStamps } from './sticker-shelf.js';
import { albumSticker, rewardSticker, createStickerPlayer } from './playable-stickers.js';
import { buddyFeedback } from './travel-buddy.js';
import { createStickerStage } from './sticker-stage.js';
import { ARIEL, openAriel, readArielInvitation, GAME_KEY, STITCH_KEY, PIKACHU_KEY } from './profiles.js?v=2.2.3-ariel';
import { profileSpeech } from './profile-speech.js?v=2.2.0-voices';
import { mountOfflineAudio, registerOffline } from './offline-audio.js';
import { CLOCK_ACTIVITIES_ENABLED, isPracticeAvailable } from './availability.js';
import { STUDIO_KEY } from './sticker-studio.js';
import { awardLocalRound } from './round-lifecycle.js';
import { clearTrialSaves } from './trial-path.js';
import { playKey, readPlay } from './play-round.js';
import { detectivePlay } from './detective-play.js';
import { bridgePlay } from './bridge-play.js';
import { verbPlay } from './verb-play.js';
import { postcardPlay } from './postcard-play.js';
import { trainGames } from './train-play.js';
import { flightPlay } from './flight-play.js';
import { builderPlay } from './builder-play.js';
import { netaPlay, basketPlay } from './river-adventures.js';
import { destination, address, subjectOf, subjects, lessons } from './lesson-routes.js';
import { topbar, homeScreen, subjectScreen } from './lesson-menu.js';
import { mountLesson } from './lesson.js';

const playGames = {detective:detectivePlay,bridge:bridgePlay,verbs:verbPlay,postcard:postcardPlay,neta:netaPlay,basket:basketPlay,bob:builderPlay,flight:flightPlay,...trainGames};
const gameStorage = openAriel();
let pendingJoinCode = null;

const app = document.querySelector('#app');
const dialog = document.querySelector('#parent-dialog');
let refreshDashboard, closeOffline;
const STORAGE_KEY = GAME_KEY;
let settings = sanitizeSettings(null);
let progress = freshProgress();
let storageAvailable = true;
let updateReady = false;
const saveWarning = document.querySelector('#save-warning');
let albumEpoch = null, lastGameRaw = null, savedLocalFields = {};
let protectedAlbumValue = '';
let refreshAfterDialog = false;
let view = 'home';
let dialogOpener = null;

let lesson, learner, awardedRounds = [], albumPageIndex = null, albumFilter = 'all';
const progressScreens = ['home','album'];
const preferenceScreens = [...progressScreens,...Object.keys(subjects)];
const availableMissionIds = MISSION_IDS.filter(isPracticeAvailable);

try {
  albumEpoch = gameStorage.getItem(RESET_KEY);
  lastGameRaw = gameStorage.getItem(STORAGE_KEY);
  const parsed = JSON.parse(lastGameRaw || 'null');
  const saved = (parsed?.albumEpoch || null) === albumEpoch ? parsed : null;
  if (saved) {
    // Restore the established album before any optional adventure draft.
    settings=sanitizeSettings(saved.settings);progress=sanitizeProgress(saved.progress);
    awardedRounds=(Array.isArray(saved.awardedRounds)?saved.awardedRounds:[]).filter(id=>/^[0-9a-f-]{36}$/i.test(id)).slice(-10000);
  }
} catch { /* A corrupt or unavailable save must never prevent play. */ }

try {
  if (!pairingDevice(gameStorage,FAMILY_KEY)) {
    const recovered = retainLocalAlbum(gameStorage,albumEpoch,progress,awardedRounds);
    progress = recovered.progress; awardedRounds = recovered.awarded;
    protectedAlbumValue=JSON.stringify([progress,awardedRounds]);
  }
} catch { storageAvailable = false; }
savedLocalFields = fieldVersions(gameFields());

const album = new SharedAlbum({ config: SYNC_CONFIG, storage: gameStorage, localProgress: progress, onChange: source => {
  void learner?.flush();
  if (!source.linked) return;
  const updated = source.progress;
  const changed = JSON.stringify(progress) !== JSON.stringify(updated);
  progress = updated;
  save();
  updateFamilyStatus(source);
  updateParentProgress();
  const reset = dialog.querySelector('[data-dialog="reset"]');
  if (reset) reset.textContent = 'ניתוק מהאלבום ואיפוס המכשיר הזה';
  if (changed && progressScreens.includes(view)) {
    if (dialog.open) refreshAfterDialog = true;
    else render();
  }
} });
if (album.linked) progress = album.progress;
learner = new LearningStore({ storage:gameStorage, config:SYNC_CONFIG, getCode:()=>album.code, onChange:()=>{
  showSaveState();
  refreshDashboard?.();
  const status=dialog.querySelector('.learning-sync-status');if(status)status.textContent=learningStatus(learner);
} });


const narrator = new Narrator(status => lesson?.onAudio(status));
const stickerPlayer = createStickerPlayer({
  audio: narrator.audio,
  interrupt: () => { narrator.stop(); },
  status: document.querySelector('#sticker-announcement'),
});
const shelf = {
  read: () => readShelf(gameStorage, progress.stickers),
  toggle: (id, kind) => togglePick(gameStorage, progress.stickers, id, kind),
  refresh(opener) {
    const fromGrid = opener.closest('.sticker-grid');
    if (view === 'album') {
      renderAlbum();
      applyHebrewText(app.querySelector('main'), settings.nikud);
      showSaveState();
    } else {
      refreshHeader();
    }
    if (!opener.isConnected) {
      const target = fromGrid ? app.querySelector(`.sticker-grid [data-sticker="${opener.dataset.sticker}"]`)
        : app.querySelector(opener.matches('.album-spotlight') ? '.album-spotlight' : '[data-buddy]');
      target?.focus({preventScroll:true});
    }
  },
};
const stickerStage = createStickerStage({ player:stickerPlayer, motion:motionEnabled, shelf });
function stopStickerPlayback() {
  travel.clear();
  stickerStage.close();
  stickerPlayer.stop();
}
narrator.enabled = settings.sound;
narrator.resolveKey = profileSpeech(ARIEL);
const travel = buddyFeedback(app, () => settings.nikud, motionEnabled);

// Leave 2.x drafts and historical fields opaque. They belong to the old build.
// Only settings, completed awards and the existing progress ledger change here.
function gameFields() { return { settings }; }
const checkpoint = () => save();
function fieldVersions(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key,value])=>[key,JSON.stringify(value)]));
}
function currentAlbumScope() {
  return gameStorage.getItem(RESET_KEY) === albumEpoch && pairingDevice(gameStorage,FAMILY_KEY) === (album.state?.device || null);
}
function latestGame(raw) {
  try { const data=JSON.parse(raw); return (data?.albumEpoch || null) === albumEpoch ? data : null; }
  catch { return null; }
}
function save(reset=false) {
  try {
    if (!currentAlbumScope()) { storageAvailable = false; showSaveState(); return false; }
    const raw=gameStorage.getItem(STORAGE_KEY), latest=latestGame(raw);
    const fields=gameFields(), versions=fieldVersions(fields);
    let expired=[];
    if (!reset && latest) {
      // Save only paths this tab actually edited. A Home tab writing on pagehide
      // must retain another tab's latest settings and drafts as well as its album.
      for (const key of new Set([...Object.keys(fields),...Object.keys(savedLocalFields),...Object.keys(latest)])) {
        if (['progress','awardedRounds','albumEpoch'].includes(key) || versions[key]!==savedLocalFields[key]) continue;
        if (Object.hasOwn(latest,key)) fields[key]=latest[key]; else delete fields[key];
      }
      if (raw!==lastGameRaw) {
        if (album.linked) progress=higherProgress(progress,latest.progress);
        else {
          const recovered=mergeAwards(gameStorage,localScope(albumEpoch),progress,awardedRounds,latest.progress,latest.awardedRounds);
          progress=recovered.progress;awardedRounds=recovered.awarded;expired=recovered.expired;
        }
      }
    }
    if (!album.linked && (reset || raw!==lastGameRaw || JSON.stringify([progress,awardedRounds])!==protectedAlbumValue)) {
      try {
        const retained=retainLocalAlbum(gameStorage,albumEpoch,progress,awardedRounds);
        progress=retained.progress;awardedRounds=retained.awarded;protectedAlbumValue=JSON.stringify([progress,awardedRounds]);
      } catch { /* If quota is low, prioritize saving the normal game snapshot. */ }
    }
    const encoded=JSON.stringify({ ...fields, progress, awardedRounds, ...(albumEpoch ? {albumEpoch} : {}) });
    gameStorage.setItem(STORAGE_KEY,encoded);
    lastGameRaw=encoded;savedLocalFields=versions;
    for(const key of expired) gameStorage.removeItem(key);
    storageAvailable = true;
  } catch { storageAvailable = false; }
  showSaveState();
  return storageAvailable;
}

function showSaveState() {
  const failed = !storageAvailable || album.storageFailed;
  const learningFailed = learner?.storageFailed;
  saveWarning.hidden = !(failed || learningFailed);
  const message = failed
    ? 'השמירה במכשיר לא הושלמה. אל תסגרו את המשחק לפני שמירה או גיבוי.'
    : 'השינויים בלמידה טרם נשמרו. השאירו את המשחק פתוח ונסו שוב.';
  const notice = saveWarning.querySelector('p');
  if (!saveWarning.hidden && notice.textContent !== message) notice.textContent = message;
  const location = app.querySelector('[data-album-state]');
  if (location) location.textContent = albumStatus(album, failed);
  const local = app.querySelector('.album-connect-note p');
  if (local) local.hidden = failed;
  const attention = dialog.querySelector('[data-save-notice]');
  if (attention) {
    const count = progress.stickers.length;
    const reminders = albumReminders(gameStorage, album, count);
    const message = !saveWarning.hidden ? 'השמירה לא הושלמה · מעבר לשמירה וגיבוי'
      : reminders.syncDue ? 'כדאי לבדוק את החיבור לאלבום המשפחתי'
      : updateReady ? 'גרסה חדשה מוכנה · מעבר לעדכון'
      : reminders.backupDue ? 'הגיע הזמן לגבות את המדבקות · מעבר לגיבוי' : '';
    attention.hidden = !message;
    if (attention.textContent !== message) attention.textContent = message;
    updateBackup(dialog.querySelector('#backup-panel'), {album, count, failed, learningFailed, updateReady, reminders});
  }
}

async function retrySave() {
  checkpoint();
  if (album.linked && album.storageFailed) album.persist();
  void album.flush();
  await learner.flush();
  showSaveState();
  return storageAvailable && !album.storageFailed && !learner.storageFailed;
}

function backupSnapshot() {
  // Include in-memory awards even if the browser refuses all writes.
  if (album.linked) {
    try { if (!album.refreshDevice()) throw Error('scope_changed'); }
    catch (error) { if (!album.linked) throw error; }
    return { progress: higherProgress(progress, album.progress), awarded: album.state.completedIds || [] };
  }
  save();
  return { progress, awarded: awardedRounds };
}

function restoreBackup(backup) {
  if (album.linked || album.joining || !currentAlbumScope()) throw Error('scope_changed');
  const result = restoreAlbum(gameStorage, albumEpoch, progress, awardedRounds, backup);
  progress = result.progress;
  awardedRounds = result.awarded;
  albumPageIndex = null;
  save();
  updateParentProgress();
  refreshAfterDialog = true;
  return progress.stickers.length;
}

saveWarning.querySelector('[data-save="retry"]').onclick = retrySave;
saveWarning.querySelector('[data-save="parent"]').onclick = parentGate;
window.addEventListener('storage', event=>{
  try {
    if ((event.key === gameStorage.storageKey(RESET_KEY) || event.key === gameStorage.storageKey(FAMILY_KEY)) && !currentAlbumScope()) location.reload();
    if (event.key === gameStorage.storageKey(LEARNING_KEY) && currentAlbumScope()) learner.refresh();
  } catch {
    storageAvailable = false;
    showSaveState();
  }
});

function openAlbumInvite() {
  const invite = new URLSearchParams(location.hash.slice(1));
  if (!['album', 'child', 'voice', 'address', 'profile'].some(key => invite.has(key))) return;
  const code = readArielInvitation(invite);
  history.replaceState(null, '', location.pathname + location.search);
  if (code && !album.linked) {
    pendingJoinCode = code;
    parentGate();
  }
}

function applyPreferences() {
  document.documentElement.classList.toggle('still', !settings.motion);
  narrator.enabled = settings.sound;
  if (!settings.sound) stopStickerPlayback();
}

function motionEnabled() {
  return settings.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}


function header() { return topbar(view,settings.sound,shelf.read().buddy); }
function refreshHeader() {
  const bar=app.querySelector('.discover-bar');
  if (bar) bar.outerHTML=header();
}

function footer() { return ''; }
function renderAlbum() {
  const picks = shelf.read();
  const page = shelfPage(progress.stickers, picks, albumFilter, albumPageIndex);
  albumPageIndex = page.index;
  const previousButton = `<button class="secondary-button" data-action="album-page" data-page="${page.index - 1}" ${page.index === 0 ? 'disabled' : ''}>לעמוד הקודם</button>`;
  const nextButton = `<button class="secondary-button" data-action="album-page" data-page="${page.index + 1}" ${page.index === page.pageCount - 1 ? 'disabled' : ''}>לעמוד הבא</button>`;
  app.innerHTML = `${header()}<main id="main" class="album-page"><button class="text-button back-button" data-action="home">${uiIcon('home')} לבית החברים</button>
    <div class="album-heading">
      <div class="album-summary"><span class="eyebrow" data-album-state></span><h1 tabindex="-1">המדבקות שלי</h1><p>כבר גילית <b>${page.collected}</b> מתוך <b>${STICKERS.length.toLocaleString('en-US')}</b> מדבקות!</p><progress class="album-progress" value="${page.collected}" max="${STICKERS.length}" aria-label="${page.collected} מתוך ${STICKERS.length} מדבקות נאספו"></progress><p class="album-next-reward">${page.collected === STICKERS.length ? 'כל המדבקות באלבום שלך! אפשר להמשיך לגלות ולשחק ♡' : 'בכל הרפתקה שלמה מגלות מדבקה חדשה ♡'}</p></div>
      <div class="album-featured">${rewardSticker(progress.stickers.at(-1), 'star', 'album-spotlight')}
        ${page.collected ? '<button class="album-latest" data-action="album-latest" aria-label="לעמוד של המדבקה האחרונה">לעמוד שלי</button>' : '<span>מחכה למדבקה הראשונה</span>'}
      </div>
    </div>
    
    ${shelfControls(progress.stickers, picks, albumFilter)}
    ${page.entries.length ? `
    <nav class="album-pagination" aria-label="דפדוף בראש האלבום" ${page.pageCount === 1 ? 'hidden' : ''}>${previousButton}<label class="album-page-select"><span>עמוד ${page.index + 1} מתוך ${page.pageCount}</span><select data-album-page aria-label="בחירת עמוד באלבום">${Array.from({ length: page.pageCount }, (_, index) => `<option value="${index}" ${index === page.index ? 'selected' : ''}>עמוד ${index + 1}</option>`).join('')}</select></label>${nextButton}</nav>
    <p class="album-page-range" role="status">${albumFilter==='all' ? 'מדבקות' : 'מציגה'} <bdi dir="ltr">${page.start + 1}–${page.end}</bdi>${page.total ? ' מתוך '+page.total : ''}</p>
    <div class="orbit-only album-page-meter">
      <span>בעמוד הזה גילית ${page.entries.filter(entry => entry.unlocked).length} מתוך ${page.entries.length} מדבקות</span>
      <div aria-hidden="true">${page.entries.map(entry => `<i class="${entry.unlocked ? 'found' : ''}"></i>`).join('')}</div>
    </div>
    ${page.entries.some(entry => entry.unlocked) ? `<p class="album-play-hint">${settings.nikud ? 'גְּעִי בְּמַדְבֵּקָה כְּדֵי לְשַׂחֵק אִתָּהּ!' : 'געי במדבקה כדי לשחק איתה!'}</p>` : ''}
    <div class="sticker-grid">${page.entries.map(entry => albumSticker(entry, shelfStamps(entry.id, picks))).join('')}</div>
    <nav class="album-pagination album-bottom-pages" aria-label="דפדוף בתחתית האלבום" ${page.pageCount === 1 ? 'hidden' : ''}>${previousButton}${nextButton}</nav>`
    : `<div class="empty-shelf" role="status">${art('heart')}<strong>כאן יש מקום לאהובות שלך</strong>
      <p>פתחי מדבקה שגילית ולחצי על הלב.</p>
      <button class="secondary-button" data-action="shelf" data-filter="all">לאלבום שלי</button></div>`}
    ${!album.linked ? `<aside class="album-connect-note"><p>המדבקות שמורות בדפדפן הזה. כדי לראות את אותו האלבום בדפדפן או במכשיר נוסף, מחברים אותם לאותו קוד משפחתי.</p><button class="text-button" data-action="parents">חיבור האלבום עם הורה ${uiIcon('settings')}</button></aside>` : ''}
    </main>${footer()}`;
}

function selectShelf(filter) {
  albumFilter = filter;
  albumPageIndex = filter === 'all' ? null : 0;
  render();
  const control = app.querySelector('.album-filters [aria-pressed=true]') || app.querySelector('[data-shelf-theme]');
  control?.focus({preventScroll:true});
  app.querySelector('.album-filters')?.scrollIntoView({block:'nearest'});
}

function turnAlbumPage(index) {
  albumPageIndex = index;
  render(); focusTitle();
}

function focusTitle() {
  window.scrollTo({ top: 0, behavior: 'auto' });
  document.querySelector('main h1')?.focus({ preventScroll: true });
}

function renderSoundButton() {
  const button = document.querySelector('.sound-toggle');
  if (button) { button.innerHTML = uiIcon(settings.sound ? 'sound' : 'muted'); button.setAttribute('aria-pressed', String(settings.sound)); button.setAttribute('aria-label', settings.sound ? 'כיבוי הקול' : 'הפעלת הקול'); }
}

function completionClip(sticker) {
  return sticker ? 'complete' : progress.stickers.length === STICKERS.length ? 'complete-all' : 'correct-1';
}

function openDialog(content) {
  refreshDashboard = null;
  closeOffline?.();
  closeOffline = null;
  stopStickerPlayback();
  if (!dialog.open) dialogOpener = document.activeElement;
  dialog.innerHTML = `<button class="dialog-close circle-button" aria-label="סגירה" data-dialog="close">${uiIcon('close')}</button>${content}`;
  dialog.querySelector('[data-dialog="close"]').onclick = closeDialog;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  const heading = dialog.querySelector('#parent-title');
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
}

function closeDialog(updatePreferences = false) {
  refreshDashboard = null;
  closeOffline?.();
  closeOffline = null;
  stopStickerPlayback();
  const action = dialogOpener?.dataset.action;
  dialog.close();
  const refresh = refreshAfterDialog && progressScreens.includes(view) || updatePreferences === true && preferenceScreens.includes(view);
  refreshAfterDialog = false;
  if (refresh) render();
  const opener = dialogOpener?.isConnected ? dialogOpener : action && app.querySelector(`[data-action="${action}"]`);
  opener?.focus({ preventScroll: true });
}

function parentGate() {
  narrator.stop();
  openDialog(`<div class="parent-cover"><span class="section-kicker">רגע קטן להורים</span><h2 id="parent-title">פינת ההורים</h2></div><p>כדי לפתוח את ההגדרות, מה התוצאה?</p><form id="parent-gate"><label class="gate-label" for="gate-answer"><span dir="ltr">7 × 3 = ?</span></label><input id="gate-answer" name="answer" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="תשובה לחידה" required><p id="gate-error" role="status"></p><button class="primary-button" type="submit">כניסה</button></form>`);
  dialog.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (dialog.querySelector('input').value.trim() === '21') renderSettings();
    else dialog.querySelector('#gate-error').textContent = 'נסו שוב, או בקשו עזרה מהורה.';
  };
  dialog.querySelector('input').focus();
}

function renderSettings() {
  openDialog(`<div class="parent-cover"><span class="section-kicker">מתאימות את ההרפתקה</span><h2 id="parent-title">פינת ההורים</h2></div>
    <div class="parent-shortcuts">
      <nav class="family-links" aria-label="מעבר מהיר בפינת ההורים">
        <button data-target="settings-form">הגדרות</button>
        <button data-target="backup-panel">גיבוי</button>
        <button data-target="family-panel">משפחה</button>
        <button data-target="offline-panel">בלי אינטרנט</button>
      </nav>
      <button class="insight-notice" data-save-notice data-target="backup-panel" hidden></button>
      <section id="parent-dashboard" aria-label="תקציר הלמידה"></section>
    </div>
    <section id="backup-panel"></section>
    <form id="settings-form">
    <label class="setting-toggle"><span><b>ניקוד בעברית</b><small>ברירת המחדל: מילים מנוקדות</small></span><input name="nikud" type="checkbox" ${settings.nikud ? 'checked' : ''}></label>
    <label class="setting-row"><span>מילים בעברית</span><select name="reading">${Object.entries(READING_LEVELS).map(([key, stage]) => `<option value="${key}" ${settings.reading === key ? 'selected' : ''}>${stage.number ? `שלב ${stage.number}: ` : ''}${stage.name} · ${stage.range}</option>`).join('')}</select></label>
    <label class="setting-row"><span>ספירה וחיבור עד</span><select name="mathMax">${[5, 10, 20, 100].map(n => `<option value="${n}" ${settings.mathMax === n ? 'selected' : ''}>${n===100?'בהדרגה עד 100':n}</option>`).join('')}</select></label>
    <label class="setting-row"><span>מספרים באנגלית עד</span><select name="englishMax">${[10, 20, 100].map(n => `<option value="${n}" ${settings.englishMax === n ? 'selected' : ''}>${n===100?'בהדרגה עד 100':n}</option>`).join('')}</select></label>
    ${CLOCK_ACTIVITIES_ENABLED ? `<label class="setting-row"><span>קריאת שעון</span><select name="clockLevel">${Object.entries(CLOCK_LEVELS).map(([key, level]) => `<option value="${key}" ${settings.clockLevel === key ? 'selected' : ''}>${level.name}</option>`).join('')}</select></label>` : ''}
    <label class="setting-toggle"><span><b>קול והנחיות</b><small>הקלטות בעברית ובאנגלית</small></span><input name="sound" type="checkbox" ${settings.sound ? 'checked' : ''}></label>
    <label class="setting-toggle"><span><b>תנועה וחגיגות</b><small>כיבוי מצמצם אנימציות</small></span><input name="motion" type="checkbox" ${settings.motion ? 'checked' : ''}></label>
    <p class="parent-note">בהרפתקה הבאה יופעלו הגדרות התרגול שבחרתם. בחירה בהדרגה עד 100 פותחת שלבים נוספים רק אחרי הצלחות עצמאיות.</p>
    <button class="primary-button" type="submit">שמירת ההגדרות ${uiIcon('check')}</button></form>
    <section class="parent-progress" id="progress-panel"><h3>מה כבר גילינו?</h3><p id="parent-progress-summary">${progress.sessions} הרפתקאות שלמות · ${progress.stickers.length} מדבקות</p><table><thead><tr><th>תחום</th><th>צעדי משחק ללא עזרה</th><th>צעדים עם הדגמה, רמז או ניסיון נוסף</th></tr></thead><tbody>${availableMissionIds.map(id => MISSIONS[id]).map(m => `<tr><th>${m.id === 'hebrew' ? 'עברית · מילים ושמות' : m.subject}</th><td data-independent="${m.id}">${progress.skills[m.id].correct - progress.skills[m.id].assisted}</td><td data-assisted="${m.id}">${progress.skills[m.id].assisted}</td></tr>`).join('')}</tbody></table><p class="parent-note">מוצגות רק הרפתקאות שהושלמו. זהו תיעוד משחק, ולא מבחן או הערכת יכולת.</p></section>
    <div id="learning-parent">${parentLearning(learner, readPlay(gameStorage, verbPlay))}</div>
    <section id="family-panel"></section>
    <section class="offline-panel" id="offline-panel"><h3>משחק בלי אינטרנט</h3>
      <div class="voice-meter" hidden><bdi dir="ltr"></bdi><progress aria-label="הקלטות שנשמרו במכשיר"></progress></div>
      <p role="status">בודקים כמה הקלטות נשמרו במכשיר…</p>
      <button class="secondary-button" data-download type="button" disabled>הורדת ההקלטות</button>
      <div class="listen-check" role="group" aria-label="בדיקת קול">
        <h4>בדיקת קול</h4>
        <button type="button" data-sample="he-apple" aria-pressed="false">${uiIcon('sound')} תפוח</button>
        <button type="button" data-sample="en-dog" aria-pressed="false" lang="en" dir="ltr">${uiIcon('sound')} Dog</button>
        <p role="status">אפשר לשמוע דוגמה גם כשהקול במשחק כבוי.</p>
      </div></section>
    <p class="parent-note character-art-credit">איורי הדמויות: PAW Patrol / Rubble &amp; Crew © Spin Master Ltd. · <a href="https://dev.pawpatrol.com/character-guide" target="_blank" rel="noopener noreferrer">מדריך הדמויות הרשמי של מפרץ ההרפתקאות</a> · <a href="https://images.squarespace-cdn.com/content/v1/5595e2eee4b0b03840079b28/1685761053151-FY46DCUKCA43ODFF4MKK/image-asset.jpeg" target="_blank" rel="noopener noreferrer">McCown Design Agency</a>. משחק השמות נכלל בתחום עברית.</p>
    <p class="privacy-note">האלבום המשפחתי משתף מדבקות, התקדמות, היסטוריית למידה ופארק עם המכשירים שחוברו אליו בקוד. הרפתקאות פתוחות נשמרות בדפדפן שבו התחילו, וציורי הכתיבה נשארים במכשיר.</p>
    <p class="parent-note">הדמות סטיץ׳ שייכת לדיסני. האיור באדיבות <a href="https://www.disneyclips.com/images/lilostitch.html" target="_blank" rel="noopener noreferrer">Disneyclips.com</a>.</p>
    <p class="parent-note">איורים נוספים: <a href="assets/Twemoji-LICENSE.txt" target="_blank" rel="noopener">Twemoji · רישיון ושמות היוצרים</a>. כל התמונות שמורות בתוך המשחק.</p>
    <button class="text-button reset-button" data-dialog="reset">${album.linked ? 'ניתוק מהאלבום ואיפוס המכשיר הזה' : 'איפוס ההתקדמות במכשיר הזה'}</button>`);
  function refreshLearning(){void Promise.all([album.flush(),learner.flush()]).then(()=>{const panel=dialog.querySelector('#learning-parent');if(panel){panel.innerHTML=parentLearning(learner, readPlay(gameStorage, verbPlay));panel.querySelector('[data-learning-refresh]').onclick=refreshLearning;}});}
  updateParentProgress();
  refreshDashboard = mountDashboard(dialog.querySelector('#parent-dashboard'), {

    read: () => ({progress,items:learner.items,...recommendations(learner.items)}),
    launch: pick => {
      if (!checkpoint()) {
        dialog.querySelector('#backup-actions').open=true;
        dialog.querySelector('#backup-panel').scrollIntoView({block:'start'});
        return;
      }
      closeDialog();
      navigate(pick.activity.id);
    },
  });
  mountBackup(dialog.querySelector('#backup-panel'), {
    album, snapshot: backupSnapshot, restore: restoreBackup, retry: retrySave,
    storage: gameStorage, refresh: showSaveState,
    version: document.querySelector('meta[name="game-version"]').content,
    reload: async () => { if (await retrySave() && dialog.open) location.reload(); },
  });
  showSaveState();
  if (!saveWarning.hidden) dialog.querySelector('#backup-actions').open = true;
  dialog.querySelector('[data-learning-refresh]').onclick=refreshLearning;
  mountFamilyPanel(dialog.querySelector('#family-panel'), {
    album, getLocalProgress: () => { save(); return progress; }, pendingCode: pendingJoinCode,
    onPaired: () => { pendingJoinCode = null; },
  });
  closeOffline = mountOfflineAudio(dialog.querySelector('.offline-panel'), {
    listen(clip) {
      narrator.enabled = true;
      return narrator.say(clip, { quietFailure: true });
    },
    silence() { narrator.stop(); narrator.enabled = settings.sound; },
  });
  dialog.querySelector('.parent-shortcuts').onclick = event => {
    const link = event.target.closest('[data-target]');
    if (!link) return;
    const panel = document.getElementById(link.dataset.target);
    panel.tabIndex = -1;
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start' });
  };
  dialog.querySelector('#settings-form').onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.target);
    settings = sanitizeSettings({ ...settings, nikud: form.has('nikud'), sound: form.has('sound'), motion: form.has('motion'), reading: form.get('reading'), mathMax: Number(form.get('mathMax')), englishMax: Number(form.get('englishMax')), clockLevel: form.get('clockLevel') ?? settings.clockLevel, letterLanguage: settings.letterLanguage, letterWriting: settings.letterWriting });
    save(); narrator.stop(); applyPreferences(); closeDialog(true);
    renderSoundButton();
    lesson?.preferences();
  };
  dialog.querySelector('[data-dialog="reset"]').onclick = () => {
    openDialog(`<h2 id="parent-title">לאפס את המכשיר הזה?</h2><p>המדבקות וההתקדמות בדפדפן הזה יימחקו. הגדרות המשחק יישמרו.${album.linked ? ' החיבור לאלבום המשפחתי יוסר. האלבום שכבר סונכרן יישמר עבור המכשירים האחרים.' : ''}</p><div class="dialog-actions"><button class="secondary-button" data-dialog="cancel-reset">ביטול</button><button class="primary-button" data-dialog="confirm-reset">איפוס ההתקדמות</button></div>`);
    dialog.querySelector('[data-dialog="cancel-reset"]').onclick = renderSettings;
    dialog.querySelector('[data-dialog="confirm-reset"]').onclick = () => {
      try {
        if (!currentAlbumScope() || album.joining) throw Error('scope_changed');
        const next=crypto.randomUUID();
        gameStorage.setItem(RESET_KEY,next);albumEpoch=next;
        gameStorage.removeItem(FAMILY_KEY + '-joining');
        for(const key of gameStorage.receiptKeys(RECEIPT_PREFIX)) gameStorage.removeItem(key);
      } catch {
        dialog.querySelector('p').textContent = 'לא ניתן לאפס כרגע. בדקו את השמירה והחיבור לאלבום ונסו שוב.';
        return;
      }
      try { gameStorage.removeItem("puppy-pace-v3"); gameStorage.removeItem(SHELF_KEY); gameStorage.removeItem(STUDIO_KEY); } catch { /* Preferences are optional. */ }
      try { for(const kind of Object.keys(playGames))gameStorage.removeItem(playKey(kind)); } catch { /* Browser storage can be unavailable. */ }
      try { clearTrialSaves(gameStorage); } catch { /* A blocked browser store cannot be cleared. */ }
      try { gameStorage.removeItem(STITCH_KEY); gameStorage.removeItem(PIKACHU_KEY); } catch { /* Storage may be unavailable. */ }

      if (album.linked) album.disconnect();
      learner.reset();
      awardedRounds=[];
      progress=freshProgress();
      save(true);
      navigate('home',true);
      renderSettings();
    };
  };
}

function updateParentProgress() {
  refreshDashboard?.();
  const summary = dialog.querySelector('#parent-progress-summary');
  if (summary) summary.textContent = `${progress.sessions} הרפתקאות שלמות · ${progress.stickers.length} מדבקות`;
  for (const mission of availableMissionIds) {
    const independent = dialog.querySelector(`[data-independent="${mission}"]`);
    const assisted = dialog.querySelector(`[data-assisted="${mission}"]`);
    const { correct, assisted: helped } = progress.skills[mission];
    for (const [cell, count] of [[independent, correct - helped], [assisted, helped]]) {
      if (!cell) continue;
      cell.textContent = count;
      cell.style.setProperty('--share', correct ? `${100 * count / correct}%` : '0%');
    }
  }
}

function awardRound(mission,helped,letters,id,length){
  try {
    if (!currentAlbumScope()) { location.reload(); return {progress,sticker:null}; }
  } catch { /* A blocked store still permits in-memory local play. */ }
  if (album.linked) return album.complete(mission, helped, letters, id, length);
  try {
    const latest=latestGame(gameStorage.getItem(STORAGE_KEY));
    if (latest) {
      const recovered=mergeAwards(gameStorage,localScope(albumEpoch),progress,awardedRounds,latest.progress,latest.awardedRounds);
      progress=recovered.progress;awardedRounds=recovered.awarded;
    }
    const retained=retainLocalAlbum(gameStorage,albumEpoch,progress,awardedRounds);
    progress=retained.progress;awardedRounds=retained.awarded;
    if (!awardedRounds.includes(id)) rememberAward(gameStorage,localScope(albumEpoch),mission,helped,letters,id,length);
  } catch { /* A full or blocked store falls back to the existing in-memory award. */ }
  const result = awardLocalRound(progress, awardedRounds, mission, helped, letters, id, length);
  awardedRounds = result.awarded;progress=result.progress;save();
  return result;
}

function recommendations(items) {
  const pick = key=>({id:key, group:subjectOf(key), he:lessons[key]});
  const picks=Object.values(subjects).map(({items:keys})=>{
    const last=key=>Math.max(0,...Object.entries(items).filter(([id])=>id.startsWith('learn:'+key+':')).map(([,item])=>item.last));
    const key=[...keys].sort((a,b)=>last(a)-last(b))[0];
    return {activity:pick(key),kind:last(key)?'revisit':'explore',reason:lessons[key][1]};
  });
  return {picks,letters:{...pick(settings.letterLanguage==='english'?'case':'hand'),group:'letters'}};
}

function finishLesson(result) {
  const {key,id,outcomes}=result;
  const reward=awardRound(subjectOf(key), outcomes.filter(o=>!o.independent).length, null, id, 6);
  progress=reward.progress;
  save();
  for(const [index,o] of outcomes.entries()) {
    learner.record({item:`learn:${key}:${o.item}`,domain:subjectOf(key),eventId:`${id}:${index}`},
      o.independent?'independent':'helped',o.mode);
  }
  // Commit the award immediately. Let the sixth character deliver it,
  // without a second Check tap landing on an album or replay button.
  const completed=lesson;
  setTimeout(()=>{
    if (lesson!==completed) return;
    completed.destroy();
    lesson=null;
    showReward(key,reward);
  },motionEnabled()?820:350);
}

function showReward(key,reward) {
  app.innerHTML=header()+`<main id="main" class="lesson lesson-win">
    <h1 tabindex="-1">כָּל הַכָּבוֹד, אַרְיֵאל!</h1>
    <p>${reward.sticker?'מַדְבֵּקָה חֲדָשָׁה בָּאַלְבּוֹם שֶׁלָּךְ!':'סִיַּמְתְּ אֶת כָּל הַמְּשִׂימוֹת!'}</p>
    ${rewardSticker(reward.sticker,'star','lesson-reward reward-reveal')}
    <button class="primary-button" data-go="album">למדבקות שלי ${uiIcon('album')}</button>
    <button class="secondary-button" data-go="${key}">עוד סיבוב ${uiIcon('arrow')}</button>
    <button class="text-button" data-go="${subjectOf(key)}">בחירת משחק</button>
  </main>`;
  showSaveState();
  focusTitle();
  void narrator.say(completionClip(reward.sticker));
}

function render() {
  stopStickerPlayback();
  lesson?.destroy();
  lesson=null;
  applyPreferences();
  if (view==='album') renderAlbum();
  else if (subjectOf(view)) {
    app.innerHTML=header()+'<main id="main" class="lesson"></main>';
    lesson=mountLesson(app.querySelector('main'),view,{
      settings:()=>settings, storage:gameStorage, narrator, finish:finishLesson, focusTitle,
      react:travel.react, motion:motionEnabled
    });
    lesson.start();
  } else app.innerHTML=header()+(view==='home'?homeScreen(progress.stickers.length):subjectScreen(view));
  if (!lesson) applyHebrewText(app.querySelector('main'),settings.nikud);
  showSaveState();
}

function navigate(key,replace=false) {
  narrator.stop();
  if (key==='album') { albumFilter='all'; albumPageIndex=null; }
  const url=location.pathname+location.search+address(key);
  if (replace || key===view) history.replaceState(null,'',url);
  else history.pushState(null,'',url);
  view=key;
  render();
  focusTitle();
}

function followLocation() {
  if (dialog.open) closeDialog();
  openAlbumInvite();
  const key=destination(location.hash);
  navigate(key,true);
}
window.addEventListener('hashchange',followLocation);

app.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button || button.disabled || !app.contains(button)) return;
  if (button.dataset.go) return navigate(button.dataset.go);
  switch(button.dataset.action) {
    case 'appearance':
      switchTheme();
      refreshHeader();
      app.querySelector('.theme-button')?.focus({preventScroll:true});
      break;
    case 'parents': parentGate(); break;
    case 'sound':
      stopStickerPlayback();
      settings.sound=!settings.sound;
      narrator.stop();
      narrator.enabled=settings.sound;
      save();
      renderSoundButton();
      lesson?.preferences();
      break;
    case 'home': navigate('home'); break;
    case 'sticker-play':
      travel.clear();
      stickerStage.open(button,progress.stickers,settings);
      break;
    case 'album-page': turnAlbumPage(Number(button.dataset.page)); break;
    case 'album-latest': albumFilter='all'; turnAlbumPage(null); break;
    case 'shelf': selectShelf(button.dataset.filter); break;
  }
});
app.addEventListener('change', event => {
  if (event.target.matches('select[data-shelf-theme]')) selectShelf(event.target.value);
  if (event.target.matches('select[data-album-page]')) turnAlbumPage(Number(event.target.value));
});

dialog.addEventListener('click', event => { if (event.target === dialog && event.offsetX >= 0 && event.offsetX <= dialog.clientWidth && event.offsetY >= 0 && event.offsetY <= dialog.clientHeight) return; if (event.target === dialog) closeDialog(); });
dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });

document.addEventListener('visibilitychange',()=>{
  if (document.hidden) { stopStickerPlayback(); narrator.stop(); }
  else { void album.flush(); void learner.flush(); }
});
window.addEventListener('online',()=>{void album.flush(); void learner.flush();});
document.querySelector('.skip-link').addEventListener('click', event => {
  const main = app.querySelector('main');
  if (!main) return;
  event.preventDefault();
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: 'start', behavior: 'instant' });
});
window.addEventListener('focus', () => { void album.flush();void learner.flush(); });
setInterval(() => { if (!document.hidden && album.linked) {void album.flush();void learner.flush();} }, 15000);
window.addEventListener('pageshow',event=>{
  // Back/Forward cache can restore a live DOM after leaving the page.
  if (event.persisted && lesson) navigate(view,true);
});
window.addEventListener('pagehide', () => { stopStickerPlayback(); checkpoint(); narrator.stop(); });

openAlbumInvite();
navigate(destination(location.hash),true);
if (album.linked) void album.flush();
void learner.flush();

if (navigator.serviceWorker?.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () => { updateReady = true; showSaveState(); });
}
registerOffline();
