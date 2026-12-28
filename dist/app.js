import { hebrewText, applyHebrewText } from './hebrew-display.js';
import { isClassic, switchTheme, themeButton, icon, layoutPicker, setLayout } from './appearance.js';
import { LearningStore } from './learning-sync.js?v=2.2.2-six';
import { LEARNING_KEY, questionLearning, unlockedPark, PARK_TYPES } from './learning.js';
import { packRound, unpackRound, cleanDrafts, roundKey } from './session-state.js?v=2.7.1-pepper';
import { JOURNEYS, newJourney, cleanJourney, resumeJourney, englishPairsReady, journeyLength, journeyQuestions, ENGLISH_PICTURES } from './journey.js?v=2.2.5-practice';
import { CATALOG, GROUPS, inGroup, linkedActivity } from './activity-catalog.js';
import { mountJourney, learningPicture } from './journey-view.js?v=2.2.5-practice';
import { mountPark } from './park.js';
import { mountFreeWriting, WRITING_STEPS } from './free-writing.js?v=2.3.3-dictation';
import { mountDashboard } from './parent-dashboard.js';
import { parentLearning, learningStatus } from './learning-parent.js?v=2.3.3-dictation';
import { CLIPS, MISSIONS, MISSION_IDS, STICKERS, WORDS, READING_LEVELS } from './content.js?v=2.7.1-pepper';
import { DEFAULT_SETTINGS, SESSION_LENGTH, createSession, freshProgress, sanitizeSettings, sanitizeProgress } from './engine.js?v=2.7.1-pepper';
import { ADVENTURE_PHASES, adventurePhase } from './adventure.js?v=2.2.2-six';
import { art, pup, scene, uiIcon } from './art.js?v=2.7.0-science';
import { Narrator } from './audio.js?v=2.20.1';
import { GameAnnouncements } from './announcements.js';
import { SharedAlbum, normalizeCode } from './sync.js?v=2.2.6-album';
import { RESET_KEY, RECEIPT_PREFIX, higherProgress, localScope, mergeAwards, pairingDevice, retainLocalAlbum, rememberAward } from './progress-preservation.js';
import { FAMILY_KEY } from './profiles.js?v=2.2.3-ariel';
import { SYNC_CONFIG } from './sync-config.js';
import { mountFamilyPanel, updateFamilyStatus } from './family-ui.js?v=2.2.6-album';
import { restoreAlbum } from './album-backup.js';
import { albumStatus, mountBackup, updateBackup } from './backup-ui.js';
import { albumReminders } from './album-reminders.js';
import { analogClock, CLOCK_LEVELS } from './clock.js';
import { mountClockSchool } from './clock-school.js?v=2.2.4-practice';
import { sanitizeClockPosition, recordClockLesson } from './clock-learning.js?v=2.2.4-practice';
import { LETTERS, WRITING_FORMS, writingLetter, writingMode, writingPositionKey, letterGroup, letterShape, familiarGlyph, letterHeading } from './letters.js';
import { mountLetterPad } from './letter-pad.js?v=2.3.1-number-writing';
import { nextReadingStage, sanitizeReadingPractice, finishReadingPractice } from './reading.js?v=2.7.0-science';
import { readShelf, togglePick, SHELF_KEY, shelfPage, shelfControls, shelfStamps } from './sticker-shelf.js';
import { albumSticker, rewardSticker, createStickerPlayer } from './playable-stickers.js';
import { buddyButton, buddyFeedback } from './travel-buddy.js';
import { createStickerStage } from './sticker-stage.js';
import { suggestedLetters, practicedLetterCount, recordLetters, recognitionTargets } from './letter-progress.js';
import { CHARACTERS, CHARACTER_COLLECTIONS, CHARACTER_LEVELS, CHARACTER_MODES, characterCollection, selectCharacterLevel, sanitizeCharacterPractice, finishCharacterPractice, nextCharacterLevel } from './characters.js?v=2.2.2-six';
import { characterMenu, characterPictureQuestion, characterAnswer, characterAnswerLabel, characterMissionArt, characterName } from './characters-view.js?v=2.2.2-six';
import { classicReadingHeading } from './classic-reading-heading.js';
import { letterExampleCards } from './letter-examples.js';
import { WRITING_WORDS, mountWritingWord, savedWritingWord, wordPicker } from './letter-words.js';
import { wordFormMenuArt, wordFormOption, differingGlyph, markedWord, wordGlyphs } from './word-form-view.js';
import { ARIEL, openAriel, readArielInvitation, GAME_KEY, STITCH_KEY, PIKACHU_KEY } from './profiles.js?v=2.2.3-ariel';
import { profileSpeech } from './profile-speech.js?v=2.2.0-voices';
import { createGuide, GUIDE_ICON } from './guide.js';
import { NUMBER_PATHS, cleanNumberRound, newNumberRound, numberClip } from './number-workshop.js?v=2.3.0-numbers';
import { numberMenu, mountNumberRound, numberComplete, questionPicture } from './number-workshop-view.js?v=2.5.0-play';
import { numberWritingKey, mountNumberWriting } from './number-writing.js?v=2.3.3-dictation';
import { mountNumberDictation, numberDictationKey } from './number-dictation.js?v=2.3.3-dictation';
import { mountFruitCutting } from './fruit-cutting.js?v=2.5.0-play';
import { mountPictureMatch, PIKACHU_TITLE, STITCH_TITLE } from './pikachu-game.js';
import { companionStickers, createCompanionGreetings, pikachuImage, stitchImage } from './companion-stickers.js';
import { actOutDetails, actOutPrompt, actOutSteps } from './act-out.js?v=2.7.0-science';
import { mountActOut } from './act-out-view.js?v=2.7.1-pepper';
import { SCIENCE_TITLE, SCIENCE_EXPERIMENTS, cleanScienceRound, scienceClip } from './science-content.js?v=2.7.1-pepper';
import { mountScience, scienceArt, scienceMenu } from './science-view.js?v=2.7.1-pepper';
import { mountOfflineAudio, registerOffline } from './offline-audio.js';
import { AVAILABLE_PICNIC_MISSIONS, BOATYARD, BOATYARD_MISSIONS, DELIVERY, DELIVERY_MISSIONS, LITTLE_STORIES, PICNIC, PICNIC_MISSIONS, THEATER, THEATER_SHOWS, isPicnicReady } from './activities.js';
import { CLOCK_ACTIVITIES_ENABLED, isChapterAvailable, isPracticeAvailable } from './availability.js';
import { playedClassic, playedJourney, playedNumbers } from './draft-progress.js';
import { STUDIO_KEY, studioButton, mountStudio } from './sticker-studio.js';
import { explorerBar, openExplorer } from './explorer.js';
import { playedDrafts, readingActivity, personalizedAdventures } from './home-adventure.js';
import { pickLabel, practiceSample, showPracticeChoices } from './practice-choices.js';
import { addDirectorTurn, directStory, directorView, animateDirectorMove } from './story-director.js';
import { relationSkill, revisitCaption, firstStoryClue, pictureClue, storyClue, storyReviewQuestion } from './story-practice.js';
import { awardLocalRound, checkpointScoredRound, finishScoredRound, mergeDraftEdits } from './round-lifecycle.js';
import { cleanPicnic, cleanPicnicRound, createPicnicRound, packPicnicRound, picnicItem } from './picnic.js';
import { mountPicnicRound, picnicComplete, picnicMap, picnicPrompt } from './picnic-view.js';
import { chapterEntry, chapterMap } from './chapter-map.js';
import { cleanDelivery, cleanDeliveryRound, createDeliveryBonus, createDeliveryRound, deliveryEvidence, deliveryPairReady, packDeliveryRound } from './delivery.js';
import { deliveryComplete, deliveryMap, mountDeliveryRound, prepareDeliveryAudio } from './delivery-view.js';
import { boatyardRound, cleanBoatyard, cleanBoatyardRound, packBoatyardRound } from './boatyard.js';
import { boatyardComplete, boatyardMap, boatyardPrompt, mountBoatyardRound, prepareBoatyardAudio } from './boatyard-view.js';
import { availableDailyDraft, cleanDaily, cleanDailyRound, createDailyRound, DAILY_PATHS, dailyEvidence, dailySuggestion, finishDailyMemory } from './daily.js';
import { dailyComplete, dailyHome, mountDaily, prepareDailyAudio } from './daily-view.js';
import { cleanTheater, cleanTheaterRound, createTheaterRound, packTheaterRound, theaterEvidence } from './theater.js';
import { prepareTheaterAudio, theaterComplete, theaterMap } from './theater-ui.js';
import { mountTheaterRound } from './theater-round-view.js';
import { mountTheaterStudio } from './theater-studio.js';
import { clearTrialSaves, mountTrialPath } from './trial-path.js';

import { startPlay, mountPlay, playKey, readPlay } from './play-round.js';
import { playObservation } from './play-learning.js';
import { detectivePlay } from './detective-play.js';
import { bridgePlay } from './bridge-play.js';
import { verbPlay } from './verb-play.js';
import { postcardPlay } from './postcard-play.js';
import { closeCrew, openCrew } from './builder-crew.js';
import { anotherRide, trainGames, trainEntry } from './train-play.js';
import { conductor } from './train-art.js';
import { flightPlay, flightEntry, openFlightCrew, replayLanding } from './flight-play.js';
import { builderPlay } from './builder-play.js';
import { netaPlay, basketPlay, riverEntry, riverCompanion } from './river-adventures.js';

const playGames = {detective:detectivePlay,bridge:bridgePlay,verbs:verbPlay,postcard:postcardPlay,neta:netaPlay,basket:basketPlay,bob:builderPlay,flight:flightPlay,...trainGames};
const playDomains = {detective:'hebrew',bridge:'math',verbs:'english',postcard:'letters',neta:'math',basket:'hebrew',bob:'math'};
let activePlay, playRound, playController, playOrigin;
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
let round = null;
let audioStatus = 'idle';
let dialogOpener = null;
let clockSchool = null;
let clockSchoolPosition = sanitizeClockPosition(null);
let clockReturn = false;
let letterDemo = { language: 'hebrew', form: 'alternate', index: 0, recorded: false };
let recognitionChoice = null;
let recognitionPreview = null;
let letterPad = null;
let writingWord = null, wordPad = null;
let lastTraceHint = 0;
let readingPractice = sanitizeReadingPractice(null);
let albumPageIndex = null, albumFilter = 'all';
let characterPractice = sanitizeCharacterPractice(null);
let drafts = {}, journeyDrafts = {}, awardedRounds = [], writingPractice = { mode:'trace', drafts:{} };
let learner = null, journeyController = null, journeyPlan = null, parkController = null, studioController = null, freeWriting = null, hub = 'hebrew';
let numberRound = null, numberDrafts = {}, numberController = null, numberSticker = null;
let companionController = null;
let actOutController = null;
let sciencePath = null, scienceDrafts = {}, scienceController = null;
let picnic = cleanPicnic(null), picnicRound = null, picnicController = null, picnicSticker = null;
let delivery = cleanDelivery(null), deliveryRound = null, deliveryController = null, deliverySticker = null;
let boatyard = cleanBoatyard(null), boatRound = null, boatController = null, boatSticker = null;
let daily = cleanDaily(null), dailyRound = null, dailyController = null, dailySticker = null, homeDailyItems = null;
let dailyDraftKey = 'today';
let theater = cleanTheater(null), theaterRound = null, theaterController = null, theaterSticker = null;
let homeItems = null, homePicks = [];
let trialController = null;
const trialRoute = { area:null, game:null };
const progressScreens = ['home', 'album', 'letters-menu', 'letters-writing', 'letters-recognition', 'characters-menu'];
const availableMissionIds = MISSION_IDS.filter(isPracticeAvailable);
const preferenceScreens = [...progressScreens, 'learning-hub', 'reading-levels', 'science-menu', 'number-menu', 'theater-map', 'theater-round', 'theater-studio', 'theater-complete', 'trial', 'park'];

try {
  albumEpoch = gameStorage.getItem(RESET_KEY);
  lastGameRaw = gameStorage.getItem(STORAGE_KEY);
  const parsed = JSON.parse(lastGameRaw || 'null');
  const saved = (parsed?.albumEpoch || null) === albumEpoch ? parsed : null;
  if (saved) {
    // Restore the established album before any optional adventure draft.
    settings=sanitizeSettings(saved.settings);progress=sanitizeProgress(saved.progress);
    readingPractice=sanitizeReadingPractice(saved.readingPractice);clockSchoolPosition=sanitizeClockPosition(saved.clockSchoolPosition);characterPractice=sanitizeCharacterPractice(saved.characterPractice);
    drafts=cleanDrafts(saved.drafts);
    journeyDrafts=Object.fromEntries(Object.values(saved.journeyDrafts||{}).slice(0,40).map(cleanJourney).filter(Boolean).map(p=>[journeyKey(p),p]));
    numberDrafts = Object.fromEntries(Object.keys(NUMBER_PATHS).flatMap(path => {
      const savedRound = cleanNumberRound(saved.numberDrafts?.[path]);
      return savedRound?.path === path ? [[path, savedRound]] : [];
    }));
    for (const path of Object.keys(SCIENCE_EXPERIMENTS)) {
      const draft = cleanScienceRound(path, saved.scienceDrafts?.[path]);
      if (draft) scienceDrafts[path] = draft;
    }
    awardedRounds=(Array.isArray(saved.awardedRounds)?saved.awardedRounds:[]).filter(id=>/^[0-9a-f-]{36}$/i.test(id)).slice(-10000);
    if(Object.hasOwn(WRITING_STEPS,saved.writingPractice?.mode)){
      writingPractice={mode:saved.writingPractice.mode,drafts:saved.writingPractice.drafts&&typeof saved.writingPractice.drafts==='object'&&!Array.isArray(saved.writingPractice.drafts)?saved.writingPractice.drafts:{}};
      for (const language of Object.keys(LETTERS)) for (const form of WRITING_FORMS) {
        const draft = savedWritingWord(saved.writingPractice.words, language, form);
        if (draft) (writingPractice.words ??= {})[`${language}:${form}`] = { id: draft.word.id, index: draft.index };
      }
    }
    picnic = cleanPicnic(saved.picnic);
    delivery = cleanDelivery(saved.delivery);
    boatyard = cleanBoatyard(saved.boatyard);
    daily = cleanDaily(saved.daily);
    theater = cleanTheater(saved.theater);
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
  if (view === 'letters-lesson') updateWritingStatus();
  if (changed && view === 'park') parkController?.update();
  if (changed && view === 'clock-school') clockSchool?.updateProgress();
} });
if (album.linked) progress = album.progress;
learner = new LearningStore({ storage:gameStorage, config:SYNC_CONFIG, getCode:()=>album.code, onChange:()=>{
  showSaveState();
  refreshDashboard?.();
  const status=dialog.querySelector('.learning-sync-status');if(status)status.textContent=learningStatus(learner);
  if(view==='park')parkController?.update();
  if(view==='letters-lesson')updateWritingStatus();
  if (view === 'number-writing') numberController?.updateProgress();
  if (view === 'home' && homeItems && !dialog.open && learner.items !== homeItems) {
    const card = app.querySelector('#home-adventure');
    if (card && !card.contains(document.activeElement)) card.innerHTML = homeAdventureContent();
  }
  if (view === 'home' && !dialog.open && learner.items !== homeDailyItems) {
    const dailyCard = app.querySelector('#home-daily');
    if (dailyCard && !dailyCard.contains(document.activeElement)) dailyCard.innerHTML = homeDailyContent();
  }
} });

const narrator = new Narrator(status => {
  audioStatus = status;
  companions.narrationStatus(status);
  for (const replay of document.querySelectorAll('[data-action="replay"], [data-action="welcome"]')) replay.classList.toggle('is-speaking', status === 'speaking');
  let notice = document.querySelector('#audio-notice');
  if (!notice && status === 'unavailable') {
    notice = document.createElement('p');
    notice.id = 'audio-notice';
    notice.className = 'audio-notice audio-help';
    notice.setAttribute('role', 'status');
    app.querySelector('main')?.append(notice);
  }
  if (notice) { notice.hidden = status !== 'unavailable'; notice.textContent = 'הקול לא נשמע? לחצי שוב על הרמקול. אפשר גם להיעזר בהורה.'; }
});
const companions = createCompanionGreetings(narrator.audio, () => settings.sound);
const stickerPlayer = createStickerPlayer({
  audio: narrator.audio,
  interrupt: () => { companions.stop(); narrator.stop(); },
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
      const passenger = app.querySelector('[data-river-buddy]');
      if (passenger) passenger.innerHTML = riverCompanion(shelf.read().buddy);
      const driver=app.querySelector('[data-conductor]');
      if(driver)driver.innerHTML=conductor(shelf.read().buddy);
    }
    if (!opener.isConnected) {
      const target = fromGrid ? app.querySelector(`.sticker-grid [data-sticker="${opener.dataset.sticker}"]`)
        : app.querySelector(opener.matches('.album-spotlight') ? '.album-spotlight' : '[data-buddy]');
      (target || app.querySelector('[data-action=shelf][aria-pressed=true]') || app.querySelector('header [data-action=album]'))?.focus({preventScroll:true});
    }
  },
};
const stickerStage = createStickerStage({ player:stickerPlayer, motion:motionEnabled, shelf });
function stopStickerPlayback() {
  closeCrew();
  travel.clear();
  trialController?.pause();
  companions.stop();
  stickerStage.close();
  stickerPlayer.stop();
}
narrator.enabled = settings.sound;
narrator.resolveKey = profileSpeech(ARIEL);
const travel = buddyFeedback(app, () => settings.nikud, motionEnabled);
const announcements = new GameAnnouncements(narrator, travel.react);
let welcomeAttempted = false;

function startOpeningWelcome() {
  if (welcomeAttempted || document.hidden || dialog.open || view !== 'home') return;
  welcomeAttempted = true;
  void announcements.start();
}

function welcome() {
  if (!settings.sound) { settings.sound = true; narrator.enabled = true; save(); renderSoundButton(); }
  void announcements.say(['welcome', 'meet-friends']);
}

function gameFields() {
    const picnicSave = picnic.finished.length || Object.keys(picnic.drafts).length ? { picnic } : {};
    const deliverySave = delivery.finished.length || Object.keys(delivery.drafts).length ? { delivery } : {};
    const boatyardSave = boatyard.finished.length || Object.keys(boatyard.drafts).length ? { boatyard } : {};
    const dailySave = Object.keys(daily.drafts).length || daily.finished.clock || daily.finished.english ? { daily } : {};
    const studio = theater.studio;
    const theaterSave = theater.finished.length || Object.keys(theater.drafts).length || studio.shows.length || studio.draft.script.length
      || studio.draft.actor !== 'bobi' || studio.draft.set !== 'room' ? { theater } : {};
    return { settings, readingPractice, clockSchoolPosition, characterPractice, drafts, journeyDrafts, writingPractice, ...(Object.keys(numberDrafts).length ? { numberDrafts } : {}), ...(Object.keys(scienceDrafts).length ? { scienceDrafts } : {}), ...picnicSave, ...deliverySave, ...boatyardSave, ...dailySave, ...theaterSave };
}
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
      for (const key of ['drafts','journeyDrafts','numberDrafts']) {
        if (versions[key] === savedLocalFields[key]) continue;
        const merged = mergeDraftEdits(savedLocalFields[key], fields[key], latest[key]);
        if (Object.keys(merged).length || key !== 'numberDrafts') fields[key] = merged;
        else delete fields[key];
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
    : 'השינויים בפארק או בלמידה טרם נשמרו. השאירו את המשחק פתוח ונסו שוב.';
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

function header() {
  const buddy = buddyButton(shelf.read().buddy);
  const current = target => view === target ? 'aria-current="page"' : '';
  const sound = `<button class="circle-button sound-toggle" data-action="sound" aria-label="${settings.sound ? 'כיבוי הקול' : 'הפעלת הקול'}" aria-pressed="${settings.sound}">${uiIcon(settings.sound ? 'sound' : 'muted')}</button>`;
  const parents = `<button class="parent-button" data-action="parents" aria-label="להורים">${uiIcon('settings')}<span>להורים</span></button>`;
  if (!isClassic()) return `<header class="orbit-bar">
    <div class="travel-brand">${buddy}<button class="orbit-brand" data-action="home" aria-label="חבורת ההרפתקאות — הביתה">${buddy?'':`<span>${art('paw')}</span>`}<b>חבורת<br>ההרפתקאות</b></button></div>
    <nav aria-label="ניווט ראשי">
      <button data-action="home" ${current('home')}>${uiIcon('home')}הבית</button>
      <button data-action="chapters" ${current('chapters')}>${icon('map')}המסע שלי</button>
      <button data-action="album" ${current('album')}>${uiIcon('album')}המדבקות שלי${progress.stickers.length ? `<b class="nav-count">${progress.stickers.length}</b>` : ''}</button>
      <button data-action="guide" aria-label="מדריך המשחק בעברית ובאנגלית">${GUIDE_ICON}מדריך</button>
    </nav>
    <div class="orbit-tools">${companionStickers()}${sound}${themeButton()}${parents}</div>
  </header>`;
  return `<header class="topbar">
    <div class="travel-brand">${buddy}<button class="brand" data-action="home" aria-label="חבורת ההרפתקאות — הביתה">${buddy?'':`<span class="brand-mark">${art('paw')}</span>`}<span>חבורת<br><strong>ההרפתקאות</strong></span></button></div>
    <nav class="top-actions" aria-label="ניווט ראשי">
      <button class="nav-button guide-nav" data-action="guide" aria-label="מדריך המשחק בעברית ובאנגלית">${GUIDE_ICON}<span>מדריך</span></button>
      <button class="nav-button album-nav" data-action="album" aria-label="המדבקות שלי · ${progress.stickers.length}">${uiIcon('album')}<span>המדבקות שלי</span>${progress.stickers.length ? `<b class="nav-count">${progress.stickers.length}</b>` : ''}</button>
      ${sound}${themeButton()}${parents}
    </nav>
  </header>${companionStickers()}`;
}

function heroImage() {
  return isClassic() ? scene() : '<picture><source media="(max-width: 560px)" srcset="./assets/orbit-puppies-mobile.webp"><img class="orbit-scene" src="./assets/orbit-puppies.webp" width="1672" height="941" fetchpriority="high" alt="לולי, בובי וטופי מגלים ספר קסום בין הכוכבים"></picture>';
}

// Update companion choices, the counter and appearance without remounting a lesson.
function refreshHeader() {
  const bar = app.querySelector('header.orbit-bar, header.topbar');
  if (!bar) return;
  app.querySelector(':scope > .companion-stickers')?.remove();
  bar.outerHTML = header();
}

function changeAppearance(trigger) {
  switchTheme();
  refreshHeader();
  const image = app.querySelector('.hero-world > picture, .hero-world > img');
  if (image) image.outerHTML = heroImage();
  arrangeHome();
  if (!trigger.isConnected) app.querySelector('.theme-button').focus({ preventScroll: true });
}

function arrangeHome() {
  // Tab and screen-reader order should follow the visible card layout.
  const missions = app.querySelector('.missions');
  if (!missions) return;
  const shortcuts = app.querySelector('.home-shortcuts');
  if (isClassic()) missions.before(shortcuts);
  else missions.after(shortcuts);
}

function footer() {
  const appearance = view === 'home' ? `<button class="theme-link" data-action="appearance">${icon('palette')}
    <span class="orbit-only">חזרה לעיצוב הקלאסי</span><span class="classic-only">מעבר לעיצוב החדש</span></button>` : '';
  return `<footer class="footer"><span>${art('paw')} הרפתקה קטנה. גילוי גדול.</span>${appearance}<span>משחקות בקצב שלך ♡</span></footer>`;
}

function demoLetter() { return writingLetter(letterDemo.language, letterDemo.index, letterDemo.form); }
function letterNarration() {
  const letter = demoLetter();
  return [`letters-intro-${letterDemo.language}${letterDemo.form === 'main' ? '-main' : ''}`, letter.clip, ...(letter.final ? ['letters-final'] : [])];
}

function letterFormName(language, form) { return language === 'hebrew' ? form === 'main' ? 'דפוס' : 'כתב יד' : form === 'main' ? 'אותיות גדולות' : 'אותיות קטנות'; }

function letterFormTabs() {
  return `<div class="letter-language-tabs letter-form-tabs" role="group" aria-label="צורת האותיות לכתיבה">${WRITING_FORMS.map(form => `<button data-action="letter-form" data-form="${form}" aria-pressed="${letterDemo.form === form}">${letterFormName(letterDemo.language, form)}${letterDemo.language === 'english' ? `<span class="form-example"> · <bdi dir="ltr">${form === 'main' ? 'ABC' : 'abc'}</bdi></span>` : ''}</button>`).join('')}</div>`;
}

function recognitionGroup(language = settings.letterLanguage) {
  if (recognitionChoice) return recognitionChoice.map(id => LETTERS[language].find(letter => letter.id === id));
  if (recognitionPreview?.[0].language !== language) {
    recognitionPreview = recognitionTargets(progress.letterPractice, language, learner.items);
  }
  return recognitionPreview;
}

function letterGroupPreview(group, language) {
  return `<bdi class="letter-group-preview" dir="${language === 'hebrew' ? 'rtl' : 'ltr'}">${group.map(item => `<span>${item.familiar}</span>`).join('<span class="letter-group-dot" aria-hidden="true">·</span>')}</bdi>`;
}

function letterModeTabs(mode) {
  return `<div class="letter-language-tabs letter-mode-tabs" role="group" aria-label="דרך הלמידה"><button data-action="letter-mode" data-mode="recognition" aria-pressed="${mode === 'recognition'}">מזהות אותיות</button><button data-action="letter-mode" data-mode="writing" aria-pressed="${mode === 'writing'}">כותבות אותיות</button><button data-action="word-form-start">מתאימות מילים</button></div>`;
}

function letterNavigation(mode = null, showModes = true) {
  const language = settings.letterLanguage;
  return `<div class="letter-lesson-topline"><button class="text-button" data-action="${mode ? 'letters-menu' : 'home'}">${uiIcon('home')} ${mode ? 'למסלולי האותיות' : 'לבית החברים'}</button><div class="letter-language-tabs" role="group" aria-label="שפת האותיות"><button data-action="letter-language" data-language="hebrew" aria-pressed="${language === 'hebrew'}">עברית · א</button><button data-action="letter-language" data-language="english" aria-pressed="${language === 'english'}"><bdi>English · A a</bdi></button></div></div>${mode && showModes ? letterModeTabs(mode) : ''}`;
}

function letterLibrary(language, mode) {
  let visits = progress.letterPractice[language][mode];
  const writing = mode !== 'recognition';
  if(writing)visits=writingVisits(language,mode==='writingMain'?'main':'alternate');
  return `<details class="letter-library"><summary>כל האותיות · בוחרות מה לתרגל</summary><div class="letter-library-grid" dir="${language === 'hebrew' ? 'rtl' : 'ltr'}">${LETTERS[language].map((item, index) => `<button data-action="letter-select" data-index="${index}" data-mode="${mode}" class="${visits[index] ? 'practiced' : ''}" aria-pressed="${writing ? index === letterDemo.index : recognitionChoice?.[0] === item.id}" aria-label="תרגול ${writing ? 'כתיבת' : 'זיהוי'} האות ${item.name}${visits[index] ? ' · כבר תרגלת' : ''}">${item.familiar}${visits[index] ? '<span class="letter-practiced" aria-hidden="true">✓</span>' : ''}${item.final ? '<small>סופית</small>' : ''}</button>`).join('')}</div></details>`;
}

function openLetterMenu() {
  narrator.stop(); round = null; recognitionChoice = null; view = 'letters-menu'; render(); focusTitle(); announcements.say('letters-paths-words');
}

function openLetterMode(mode) {
  narrator.stop(); round = null; recognitionChoice = null;
  recognitionPreview = null;
  if (mode === 'writing') { view = 'letters-writing'; render(); focusTitle(); announcements.say(`letters-writing-forms-${settings.letterLanguage}`); return; }
  view = 'letters-recognition'; render(); focusTitle(); announcements.say('letters-recognition');
}

function renderLetterMenu() {
  const language = settings.letterLanguage, letters = LETTERS[language];
  const wordDraft = drafts[roundKey('letters', { letterLanguage: language, letterMode: 'words' })];
  const matchWords = `<button class="letter-path-card word-form-path" data-action="word-form-start">${wordFormMenuArt(language, settings.nikud)}
    <h2>${settings.nikud ? 'מַתְאִימוֹת מִלִּים' : 'מתאימות מילים'}</h2><p>${language === 'hebrew' ? 'מוצאות את אותה מילה בכתב יד' : 'מוצאות את אותה מילה באותיות קטנות'}</p>
    <span class="letter-path-go">${playedClassic(wordDraft) ? `ממשיכות מצעד ${wordDraft.index + 1}` : 'בואי נשחק'} ${uiIcon('arrow')}</span></button>`;
  const next = suggestedLetters(progress.letterPractice, language);
  const writing = suggestedLetters(progress.letterPractice, language, 'writing', 1, settings.letterWriting[language])[0];
  const mainWriting = writingLetter(language, LETTERS[language].indexOf(suggestedLetters(progress.letterPractice, language, 'writingMain', 1, settings.letterMainWriting[language])[0]), 'main');
  app.innerHTML = `${header()}<main id="main" class="letter-lesson-page letter-menu-page" dir="rtl" lang="he">${letterNavigation()}
    <section class="letter-path-heading"><span class="section-kicker">סטודיו האותיות · לולי לומדת איתך</span><h1 tabindex="-1">מה נרצה לגלות?</h1><p>${language === 'hebrew' ? 'דפוס וכתב יד · מזהות וגם כותבות' : 'אותיות גדולות וקטנות · מזהות וגם כותבות'}</p></section>
    ${language === 'hebrew' ? playEntry('postcard') : ''}
    <div class="letter-path-grid word-form-menu-grid"><button class="letter-path-card recognition-path" data-action="letter-mode" data-mode="recognition"><div class="letter-path-picture" dir="${language === 'hebrew' ? 'rtl' : 'ltr'}"><bdi>${next[0].familiar}</bdi><span aria-hidden="true">${language === 'hebrew' ? '←' : '→'}</span>${letterShape(next[0])}</div><h2>מזהות אותיות</h2><p>מוצאות את הצורה שמתאימה לאות המוכרת</p><small>תרגלת ${practicedLetterCount(progress.letterPractice, language, 'recognition')} מתוך ${letters.length} אותיות</small><span class="letter-path-go">בואי נשחק ${uiIcon('arrow')}</span></button>
    ${matchWords}<button class="letter-path-card writing-path" data-action="letter-mode" data-mode="writing"><div class="letter-path-picture letter-writing-preview">${letterShape(mainWriting)}${letterShape(writing)}${uiIcon('pencil')}</div><h2>כותבות אותיות</h2><p>${language === 'hebrew' ? 'בוחרות דפוס או כתב יד, ורואות איך כותבים' : 'בוחרות אותיות גדולות או קטנות, ורואות איך כותבים'}</p><small>כתבת ${writingCount(language,'alternate','all') + writingCount(language,'main','all')} מתוך ${letters.length * 2} צורות של אותיות</small><span class="letter-path-go">בואי נכתוב ${uiIcon('arrow')}</span></button></div>
    <p class="letter-path-note">כל מסלול זוכר את ההתקדמות שלך ♡</p></main>${footer()}`;
}

function renderLetterWriting() {
  const language = settings.letterLanguage, letters = LETTERS[language];
  app.innerHTML = `${header()}<main id="main" class="letter-lesson-page letter-writing-menu" dir="rtl" lang="he">${letterNavigation('writing')}
    <section class="letter-path-heading"><span class="section-kicker">העיפרון של לולי מחכה לך</span><h1 tabindex="-1">מה נרצה לכתוב?</h1><p>${language === 'hebrew' ? 'גם את אותיות הדפוס שאת מכירה אפשר ללמוד לכתוב!' : 'גם את האותיות הגדולות שאת מכירה אפשר ללמוד לכתוב!'}</p></section>
    <div class="letter-path-grid">${WRITING_FORMS.map(form => {
      const mode = writingMode(form), position = settings[writingPositionKey(form)][language];
      const next = nextWriting(language,form,position);
      const model = writingLetter(language, letters.indexOf(next), form);
      return `<button class="letter-path-card writing-form-card ${form === 'main' ? 'writing-path' : ''}" data-action="letter-form" data-form="${form}"><div class="letter-path-picture">${letterShape(model)}${uiIcon('pencil')}</div><h2>${letterFormName(language, form)}</h2><p>${language === 'english' ? `<bdi class="letter-form-example" dir="ltr" lang="en">${form === 'main' ? 'A B C' : 'a b c'}</bdi>` : form === 'main' ? 'האותיות המוכרות מהספרים' : 'אותן אותיות בצורה של כתב יד'}</p><small>תרגלנו ${writingCount(language,form,'all')} מתוך ${letters.length} אותיות</small><span class="letter-path-go">בואי נכתוב ${uiIcon('arrow')}</span></button>`;
    }).join('')}</div><p class="letter-path-note">לכל צורה יש התקדמות משלה ♡</p><p id="audio-notice" class="audio-notice" role="status" hidden></p></main>${footer()}`;
}

function renderLetterRecognition() {
  const language = settings.letterLanguage, letters = LETTERS[language], group = recognitionGroup();
  app.innerHTML = `${header()}<main id="main" class="letter-lesson-page letter-recognition-page" dir="rtl" lang="he">${letterNavigation('recognition')}
    <section class="letter-lesson-card"><div class="question-heading"><div><span class="section-kicker">משחק הזיהוי שלך</span><h1 tabindex="-1">מזהות אותיות</h1></div><button class="circle-button" data-action="replay" aria-label="שמיעת ההסבר שוב">${uiIcon('sound')}</button></div>
    <p class="letter-route-description">${language === 'hebrew' ? 'מתאימות אות דפוס לאות בכתב יד. אחר כך מחפשות את אות הדפוס.' : 'מתאימות אות גדולה לאות קטנה. אחר כך מחפשות את האות הגדולה.'}</p>
    <p class="letter-route-progress">תרגלת ${practicedLetterCount(progress.letterPractice, language, 'recognition')} מתוך ${letters.length} אותיות</p>
    <div class="letter-recognition-preview" dir="${language === 'hebrew' ? 'rtl' : 'ltr'}">${group.map(letter => `<div><bdi class="letter-familiar">${letter.familiar}</bdi>${letterShape(letter)}</div>`).join('')}</div>
    <div class="letter-recognition-start"><span class="section-kicker">${recognitionChoice ? 'האותיות שבחרת' : 'ממשיכות עם האותיות הבאות'}</span><small>${SESSION_LENGTH} צעדים קטנים · מדוגמה מוכרת לאתגר חדש</small><button class="primary-button" data-action="letter-practice">בואי נשחק ${uiIcon('arrow')}</button>${recognitionChoice ? '<button class="text-button" data-action="letter-recognition-auto">ממשיכות במסלול שלי</button>' : ''}</div>
    ${letterLibrary(language, 'recognition')}<p id="audio-notice" class="audio-notice" role="status" hidden></p></section></main>${footer()}`;
}

function openLetterLesson(form = settings.letterWritingForm[settings.letterLanguage]) {
  narrator.stop(); round = null;
  const language = settings.letterLanguage;
  if (!WRITING_FORMS.includes(form)) form = 'alternate';
  const positionKey = writingPositionKey(form);
  const next = nextWriting(language,form,settings[positionKey][language]);
  letterDemo = { language, form, index: LETTERS[language].indexOf(next), recorded: false };
  settings.letterWritingForm[language] = form;
  settings[positionKey][language] = letterDemo.index; save();
  view = 'letters-lesson'; render(); focusTitle(); announcements.say(letterNarration());
}

function openWritingWord(id) {
  const { language, form } = letterDemo;
  const word = WRITING_WORDS[language].find(entry => entry.id === id);
  if (!word) return;
  const key = `${language}:${form}`;
  const draft = savedWritingWord(writingPractice.words, language, form);
  writingWord = { language, form, word, index: draft?.word === word ? draft.index : 0 };
  (writingPractice.words ??= {})[key] = { id, index: writingWord.index };
  save(); view = 'letters-word'; render(); focusTitle();
  wordPad.replay();
}

function renderWritingWord() {
  const { language, form, word } = writingWord;
  app.innerHTML = `${header()}<main id="main" class="letter-lesson-page letter-word-page" dir="rtl" lang="he"></main>${footer()}`;
  wordPad = mountWritingWord(document.querySelector('#main'), { ...writingWord, nikud: settings.nikud, motion: motionEnabled,
    speak: (clips, manual) => manual ? clockSpeak(clips) : announcements.say(clips),
    onTraced(letter, index) {
      const key = `${language}:${form}`;
      writingWord.index = index;
      if (index === word.indices.length) delete writingPractice.words[key];
      else writingPractice.words[key] = { id: word.id, index };
      const mode = writingMode(form);
      learner.record({item:`letter:${language}:${letter.id}:${form}:trace`,domain:'letters'},'practice','trace');
      if (album.linked) progress = album.recordWriting(language, letter.id, mode);
      else progress.letterPractice = recordLetters(progress.letterPractice, language, mode, [letter.id]);
      save();
    },
    onBack() {
      narrator.stop(); view = 'letters-lesson'; render();
      const picker = document.querySelector('.letter-word-picker');
      picker.open = true; picker.querySelector('summary').focus();
    },
  });
}

function renderLetterLesson() {
  const letter = demoLetter(), language = letterDemo.language, letters = LETTERS[language];
  const mode = writingMode(letterDemo.form), main = letterDemo.form === 'main';
  const direction = language === 'hebrew' ? 'rtl' : 'ltr';
  const draft = writingPractice.drafts[writingKey()];
  const covered = writingPractice.mode === 'memory' && draft?.hidden === true;
  const shortSteps = {trace:'עִם הַקַּו',copy:'הַעְתָּקָה',memory:'מֵהַזִּכָּרוֹן',paper:'עַל דַּף'};
  const title = hiddenModel => letterHeading(letter, { id: 'writing-letter-title', hiddenModel });
  app.innerHTML = `${header()}<main id="main" class="letter-lesson-page" dir="rtl" lang="he" data-letter-language="${language}" data-writing-form="${letterDemo.form}">${letterNavigation('writing', false)}
    <section class="letter-lesson-card${covered ? ' memory-model-hidden' : ''}"><div class="question-heading"><div><span class="section-kicker">${language === 'hebrew' ? `כותבות ${main ? 'בדפוס' : 'בכתב יד'}` : `כותבות אותיות ${main ? 'גדולות' : 'קטנות'}`}</span>${title(covered)}</div><button class="circle-button" data-action="letter-sound" aria-label="שמיעת שם האות">${uiIcon('sound')}</button></div>
      ${letterFormTabs()}<div class="writing-steps" role="group" aria-label="דרך תרגול הכתיבה">${Object.entries(WRITING_STEPS).map(([id,label])=>`<button data-action="writing-step" data-step="${id}" aria-label="${hebrewText(label, settings.nikud)}" aria-pressed="${writingPractice.mode===id}">${shortSteps[id]}</button>`).join('')}</div>
      <p class="letter-route-progress" id="letter-writing-progress">כתבת ${writingCount(language,letterDemo.form)} מתוך ${letters.length} אותיות</p>
      <div class="letter-lesson-layout" dir="rtl"><div><div class="letter-pair" dir="${direction}"><div class="letter-form-card"><small dir="rtl">${language === 'hebrew' ? 'האות שאת מכירה · דפוס' : 'האות שאת מכירה · גדולה'}</small>${familiarGlyph(letter)}</div><span class="letter-pair-arrow" dir="ltr" aria-hidden="true">${language === 'hebrew' ? '←' : '→'}</span><div class="letter-form-card new-form"><small dir="rtl">${main ? language === 'hebrew' ? 'כך כותבות · דפוס' : 'כך כותבות · גדולה' : language === 'hebrew' ? 'אותה אות · כתב יד' : 'אותה אות · קטנה'}</small>${letterShape(letter)}</div></div>
      ${language === 'hebrew' ? `<div class="letter-name-row"><span>${letter.name}</span></div>` : ''}
      ${!main && language === 'english' && ['a', 'g'].includes(letter.small) ? `<p class="letter-book-note">בספרים אפשר לראות גם כך: <bdi class="letter-book-form">${letter.small}</bdi></p>` : ''}
      ${letter.final ? '<p class="letter-final-note">אות סופית · מופיעה בסוף מילה</p>' : ''}
      <p class="letter-copy">${writingPractice.mode==='trace'?'לחצי על העיפרון כדי לראות איך כותבים, ואז נסי בעצמך.':'נכתוב בקצב שלנו. בסיום נבחר סיימנו לתרגל.'}<br>לכל דרך תרגול יש התקדמות משלה.</p>
      <button class="text-button" data-action="replay" aria-label="שמיעת ההסבר שוב">${uiIcon('sound')} שמיעת ההסבר</button>
      <div class="letter-navigate" dir="${direction}"><button data-action="letter-previous" aria-label="האות הקודמת"><span aria-hidden="true">${language === 'hebrew' ? '→' : '←'}</span><span dir="rtl">הקודמת</span></button><span dir="ltr">${letterDemo.index + 1} / ${letters.length}</span><button data-action="letter-next" aria-label="האות הבאה"><span dir="rtl">הבאה</span><span aria-hidden="true">${language === 'hebrew' ? '←' : '→'}</span></button></div>
      </div><section class="letter-pad-card"><h2>מגלות איך כותבים</h2><div id="letter-writing-pad">${letterShape(letter, { guide: true, pad: true })}<p class="letter-pad-caption" role="status" aria-live="polite"></p></div><div class="letter-pad-controls"><button data-action="letter-demo">${uiIcon('pencil')} הראי לי איך</button><button data-action="letter-step">קו־קו</button><button data-action="letter-reset">${uiIcon('again')} מהתחלה</button></div></section></div>
      <div class="letter-writing-continue"><button class="primary-button" data-action="letter-writing-continue" ${letterDemo.recorded ? '' : 'disabled'}>ממשיכות לאות הבאה ${uiIcon('arrow')}</button><small>אפשר גם לבחור כל אות מהאלפבית</small></div>
      <div class="name-writing"><span>אוֹתִיּוֹת הַשֵּׁם שֶׁלִּי:</span>${nameLetterButtons(language)}</div>${wordPicker(letter, letterDemo.form, settings.nikud, writingPractice.words)}
      ${letterExampleCards(letter,settings.nikud)}${letterLibrary(language, mode)}<p id="audio-notice" class="audio-notice" role="status" hidden></p>
    </section>${letterModeTabs('writing')}</main>${footer()}`;
  applyHebrewText(app.querySelector('main'), settings.nikud);
  if (writingPractice.mode !== 'trace') {
    const host=document.querySelector('#letter-writing-pad'), key=writingKey();
    if(writingPractice.drafts[key]?.done)letterDemo.recorded=true;
    document.querySelector('.letter-pad-controls').hidden=true;
    freeWriting=mountFreeWriting(host,{letter,nikud:settings.nikud,mode:writingPractice.mode,saved:draft,speak:keys=>announcements.say(keys),
      onCoverChange:hidden=>{
        document.getElementById('writing-letter-title').outerHTML = title(hidden);
        host.closest('.letter-lesson-card').classList.toggle('memory-model-hidden', hidden);
      },
      onSave:draft=>{writingPractice.drafts[key]={...draft,at:Date.now()};const inks=Object.entries(writingPractice.drafts).filter(([,v])=>v.lines?.length).sort((a,b)=>(b[1].at||0)-(a[1].at||0));for(const [oldKey]of inks.slice(8))writingPractice.drafts[oldKey].lines=[];save();},
      onComplete:method=>{letterDemo.recorded=true;learner.record({item:`letter:${language}:${letter.id}:${letterDemo.form}:${method}`,domain:'letters',eventId:`write:${key}:${Date.now()}`},'practice',method);save();updateWritingStatus();}
    });
    updateWritingStatus();return;
  }
  const traceKey = writingKey();
  letterPad = mountLetterPad(document.querySelector('#letter-writing-pad'), {
    motion: motionEnabled, saved: draft,
    onSave: position => {
      if (position) writingPractice.drafts[traceKey] = { ...position, at:Date.now() };
      else delete writingPractice.drafts[traceKey];
      save();
    },
    onComplete: () => {
      if (!letterDemo.recorded) {
        letterDemo.recorded = true;
        learner.record({item:`letter:${language}:${letter.id}:${letterDemo.form}:trace`,domain:'letters'},'practice','trace');
        if (album.linked) progress = album.recordWriting(language, letter.id, mode);
        else progress.letterPractice = recordLetters(progress.letterPractice, language, mode, [letter.id]);
        save(); updateWritingStatus();
      }
      announcements.say('letters-trace-done'); narrator.chime(); revealWin('.letter-pad-caption');
    },
    onStartNeeded: () => { if (Date.now() - lastTraceHint > 5000) { lastTraceHint = Date.now(); announcements.say('letters-trace-start'); } },
  });
}

function writingVisits(language,form,step=writingPractice.mode){
 const legacy=progress.letterPractice[language][writingMode(form)];
 const items=learner.items;
 return LETTERS[language].map((letter,i)=>step==='trace'?legacy[i]:step==='all'?legacy[i]+['copy','memory','paper'].reduce((sum,method)=>sum+(items[`letter:${language}:${letter.id}:${form}:${method}`]?.practice||0),0):items[`letter:${language}:${letter.id}:${form}:${step}`]?.practice||0);
}
function writingCount(language,form,step=writingPractice.mode){return writingVisits(language,form,step).filter(n=>n>0).length;}
function nextWriting(language, form, start = 0, skip = -1) {
  const visits = writingVisits(language, form), letters = LETTERS[language];
  return letters.map((letter, index) => ({ letter, index, count: visits[index], order: (index - start + letters.length) % letters.length }))
    .filter(item => item.index !== skip).sort((a, b) => a.count - b.count || a.order - b.order)[0].letter;
}

function writingKey(){return `${letterDemo.language}:${letterDemo.form}:${letterDemo.index}:${writingPractice.mode}`;}
function nameLetterButtons(language) {
  const name = language === 'english' ? 'ARIEL' : ARIEL.name;
  return [...new Set(name)].map(char => {
    const index = LETTERS[language].findIndex(letter => letter.familiar === char);
    return `<button data-action="name-letter" data-index="${index}">${char}</button>`;
  }).join('');
}
function updateWritingStatus() {
  const language = letterDemo.language, mode = writingMode(letterDemo.form);
  const status = document.querySelector('#letter-writing-progress');
  if (status) status.textContent = `${hebrewText(WRITING_STEPS[writingPractice.mode], settings.nikud)} · תרגלנו ${writingCount(language,letterDemo.form)} מתוך ${LETTERS[language].length} אותיות`;
  const next = document.querySelector('[data-action="letter-writing-continue"]');
  if (next) next.disabled = !letterDemo.recorded;
  for (const button of document.querySelectorAll(`[data-action="letter-select"][data-mode="${mode}"]`)) {
    const practiced = writingVisits(language,letterDemo.form)[Number(button.dataset.index)] > 0;
    button.classList.toggle('practiced', practiced);
    if (practiced && !button.querySelector('.letter-practiced')) button.insertAdjacentHTML('beforeend', '<span class="letter-practiced" aria-hidden="true">✓</span>');
  }
}

function selectLetter(index) {
  const language = settings.letterLanguage, length = LETTERS[language].length;
  if (view === 'letters-recognition') {
    recognitionChoice = letterGroup(language, index).map(letter => letter.id); render(); focusTitle(); return;
  }
  letterDemo = { language, form: letterDemo.form, index: (index + length) % length, recorded: false };
  settings[writingPositionKey(letterDemo.form)][language] = letterDemo.index; save(); render();
  focusTitle();
  announcements.say([demoLetter().clip, ...(demoLetter().final ? ['letters-final'] : [])]);
}


function renderClockSchool() {
  app.innerHTML = `${header()}<main id="main" class="clock-school-page"><div id="clock-school-root"></div></main>${footer()}`;
  clockSchool = mountClockSchool(document.querySelector('#clock-school-root'), {
    getProgress: () => progress.clockLessons,
    position: clockSchoolPosition,
    onPosition: position => { clockSchoolPosition = position; save(); },
    onRecord: index => {
      if (album.linked) progress = album.recordClockLesson(index);
      else progress.clockLessons = recordClockLesson(progress.clockLessons, index);
      save();
    },
    speak: (keys, explicit = false) => explicit ? clockSpeak(keys) : announcements.say(keys),
    onPractice: () => {
      if (clockReturn && round) { view = 'game'; render(); focusTitle(); const q = current(); announcements.say([q.prompt, ...(q.targetClip ? [q.targetClip] : [])]); }
      else startMission('clock', true);
    },
    returnToGame: clockReturn, practiceName: () => CLOCK_LEVELS[settings.clockLevel].name, motion: motionEnabled,
  });
}

function openClockLesson(returnToGame = false) {
  if (!CLOCK_ACTIVITIES_ENABLED) return;
  narrator.stop(); clockReturn = returnToGame;
  if (returnToGame) { round.helped.add(round.index);checkpoint(true); }
  else round = null;
  view = 'clock-school'; render(); focusTitle(); clockSchool.replay();
}

function clockSpeak(keys) {
  if (!settings.sound) { settings.sound = true; narrator.enabled = true; save(); renderSoundButton(); }
  return announcements.say(keys);
}

function openCharacters() {
  narrator.stop(); round = null; view = 'characters-menu'; render(); focusTitle(); announcements.say(characterMenuClip());
}
function characterMenuClip() { return CHARACTER_COLLECTIONS[characterCollection(settings.characterLevel)].menuClip; }

function activityCount(id) { return id === 'characters' ? Object.values(characterPractice.completed).reduce((sum, count) => sum + count, 0) : progress.missions[id]; }

function activityButton({ action, level, mode, path, kind, mission, challenge }) {
  return `data-action="${action}"${level ? ` data-level="${level}"` : ''}${mode ? ` data-journey="${mode}"` : ''}${path ? ` data-path="${path}"` : ''}${kind ? ` data-kind="${kind}"` : ''}${mission ? ` data-mission="${mission}"` : ''}${challenge ? ' data-challenge="true"' : ''}`;
}

function homeChoices(current = currentDraft()) {
  const saved = ({ action, path, ...route }) => {
    if (action === 'number-start') return numberDrafts[path];
    if (action === 'journey-start') return journeyDrafts[journeyKey(route)];
    return drafts[roundKey('hebrew', { reading: route.level })];
  };
  const choices = personalizedAdventures({
    items: learner.items, reading: settings.reading, mathMax: settings.mathMax, readingPractice,
    available: ({ route }) => !current || saved(route) !== current.value,
  });
  // An already saved activity will reopen its exact question, even if it was
  // only previewed. Never promise a new target or difficulty for that slot.
  return choices.map(pick => {
    const { activity } = pick;
    const draft = saved(activity.route);
    if (!draft) return pick;
    const played = { math: playedNumbers, hebrew: playedClassic, english: playedJourney }[activity.group](draft);
    const length = activity.group === 'english' ? journeyLength(draft) : draft.questions.length;
    return { activity, kind: played ? 'resume' : 'explore', focus: [],
      reason: played ? `צַעַד ${draft.index + 1} מִתּוֹךְ ${length}` : activity.he[1] };
  });
}

function homeSuggestion() {
  return homeChoices()[0];
}

function launchPick(pick) {
  if (view === 'home' && pick) followRoute(pick.activity.route, pick);
}

async function listenToPick(button) {
  if (button.getAttribute('aria-pressed') === 'true') { narrator.stop(); return; }
  stopStickerPlayback();
  button.setAttribute('aria-pressed','true');
  narrator.enabled = true;
  try { await narrator.say(practiceSample(homePicks[0])); }
  finally {
    button.setAttribute('aria-pressed','false');
    narrator.enabled = settings.sound;
  }
}

function openPicks(trigger) {
  stopStickerPlayback();
  narrator.stop();
  showPracticeChoices({
    picks: homePicks, trigger, nikud: settings.nikud, launch: launchPick,
    listen(clips) {
      narrator.enabled = true;
      return narrator.say(clips, { quietFailure: true });
    },
    silence() { narrator.stop(); narrator.enabled = settings.sound; companions.stop(); },
  });
}

function homeAdventureContent() {
  const draft = currentDraft();
  homeItems = learner.items;
  homePicks = homeChoices(draft);
  const top = homePicks[0];
  const { activity, reason } = draft ? describeDraft(draft) : top;
  const text = value => hebrewText(value, settings.nikud);
  const label = draft ? 'הַהַרְפַּתְקָה שֶׁלָּךְ' : pickLabel(top);
  const start = draft ? 'data-action="resume"' : 'data-action="practice-start"';
  const more = top && (draft || homePicks.length > 1);
  return `<div class="home-adventure-copy">
    <p class="home-adventure-label"><span class="orbit-only">${icon('stars')}</span>${text(label)}</p>
    <h2 id="home-adventure-title">${text(activity.he[0])}</h2><p id="home-adventure-detail">${text(reason)}</p>
    <div class="idea-actions${draft ? ' has-draft' : ''}">
      <button class="primary-button hero-start" ${start} aria-describedby="home-adventure-title home-adventure-detail"><span class="orbit-only">${icon('play')}</span>${text(draft ? 'מַמְשִׁיכוֹת' : 'נְשַׂחֵק')} ${uiIcon('arrow')}</button>
      ${!draft ? `<button class="idea-sample" data-action="home-sample" aria-pressed="false" aria-label="${text('לִשְׁמֹעַ דֻּגְמָה')}">${uiIcon('sound')}</button>` : ''}
      ${more ? `<button class="more-ideas" aria-haspopup="dialog" data-action="practice-choices">
        ${icon('stars')}<span>${draft ? text('גַּם בִּשְׁבִילֵךְ · ' + top.activity.he[0]) : text('עוֹד רַעְיוֹנוֹת')}</span>
      </button>` : ''}
    </div>
  </div>`;
}

function homeDailyContent() {
  homeDailyItems = learner.items;
  const saved = availableDailyDraft(daily.drafts)?.draft;
  const path = saved?.path || dailySuggestion(homeDailyItems, daily.finished, progress);
  return dailyHome(path, saved, settings.nikud);
}

function trainCard() {
  return trainEntry(settings.nikud, shelf.read().buddy, game=>readPlay(gameStorage,game));
}

function renderHome() {
  const subjects = Object.values(MISSIONS).filter(m => m.id === 'clock' ? CLOCK_ACTIVITIES_ENABLED : GROUPS.some(group => group.id === m.id));
  const cards = subjects.map(m => `<button class="mission-card ${m.color}" data-action="mission" data-mission="${m.id}">
    <div class="mission-art" aria-hidden="true">${m.id === 'characters' ? characterMissionArt() : ['hebrew', 'english', 'letters', 'math'].includes(m.id) ? '<span class="location-picture"></span>' : art(m.icon, 'mission-object') + pup(m.pup, 'mission-pup')}</div>
    <div class="mission-body"><span class="subject-tag" ${m.id === 'english' ? 'lang="en" dir="ltr"' : ''}>${m.subject}</span><h3>${m.name}</h3><p>${m.subtitle}</p><span class="mission-go" aria-hidden="true">${uiIcon('arrow')}</span></div>
    ${activityCount(m.id) ? `<span class="mission-done" aria-label="כבר סיימת ${activityCount(m.id)} הרפתקאות">${uiIcon('check')}</span>` : ''}
  </button>`);
  const science = isPracticeAvailable('science') ? `<button class="mission-card science-card" data-action="science-menu">
    <div class="mission-art" aria-hidden="true"><span class="art-orbit"></span><span class="lab-picture mission-object">${scienceArt('pepper')}</span>${pup('tofi', 'mission-pup')}</div>
    <div class="mission-body"><span class="subject-tag">מדע</span><h3>${SCIENCE_TITLE}</h3><p>מְנַסּוֹת וּמְגַלּוֹת מָה קוֹרֶה</p><span class="mission-go" aria-hidden="true">${uiIcon('arrow')}</span></div>
  </button>` : '';
  app.innerHTML = `${header()}<main id="main" class="home-page">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <div class="hero-greeting">
          <h1 id="hero-title" tabindex="-1">שלום <bdi>${ARIEL.name}</bdi>!</h1>
        </div>
        <section class="home-adventure" id="home-adventure" aria-labelledby="home-adventure-title">${homeAdventureContent()}</section>
        <p id="audio-notice" class="audio-notice" role="status" hidden></p>
      </div>
      <div class="hero-world">${heroImage()}<button class="text-button welcome-listen" data-action="welcome">${uiIcon('sound')} לחצי ונכיר את החברים</button></div>
    </section>
    ${explorerBar(unfinished().length,settings.nikud,studioButton())}
    ${flightEntry(settings.nikud)}
    ${riverEntry(settings.nikud)}
    ${trainCard()}
    <div class="home-shortcuts">
      <div class="home-companions">
        <button type="button" class="home-pika-link home-pika-start companion-entry" data-action="pikachu">${pikachuImage('home-pikachu')}<span>${settings.nikud ? PIKACHU_TITLE : 'מחפשות עם פיקאצ׳ו'}</span>${uiIcon('arrow')}</button>
        <button type="button" class="home-stitch-link companion-entry" data-action="stitch">${stitchImage('home-stitch')}<span>${settings.nikud ? STITCH_TITLE : 'מחפשות עם סטיץ׳'}</span>${uiIcon('arrow')}</button>
      </div>
      <section class="daily-home" id="home-daily" aria-labelledby="daily-home-title">${homeDailyContent()}</section>
    </div>
    <section class="missions" aria-labelledby="missions-title"><div class="section-heading"><h2 id="missions-title"><span class="orbit-only">${icon('stars')}</span>לאן נצא היום?</h2>${layoutPicker()}</div>
      <div class="mission-grid">${[...cards.slice(0, 2), science, ...cards.slice(2)].join('')}</div>
    </section>
    ${chapterEntry(settings.nikud)}
    <div class="home-collection">
    <section class="home-feature-card park-feature"><div>${pup('tofi')}</div><span><h3>הַפָּארְק שֶׁלִּי</h3><p>קִשּׁוּטִים, חֲבֵרִים וּמָקוֹם לַדִּמְיוֹן</p></span><button class="primary-button" data-action="park">בּוֹנִים וּמְשַׂחֲקִים ${uiIcon('arrow')}</button></section>
    <section class="home-feature-card album-feature"><div>${rewardSticker(progress.stickers.at(-1), 'star', 'home-album-sticker')}</div><span><h3>הָאַלְבּוֹם שֶׁלִּי</h3><p>${progress.stickers.length ? `${progress.stickers.length} מדבקות מחכות לך באלבום` : 'בכל הרפתקה שלמה מגלות מדבקה חדשה'}</p></span><button class="primary-button" data-action="album">לאלבום שלי ${uiIcon('arrow')}</button></section>
    </div>
    <div class="trial-entry"><button type="button" data-action="trial"><span class="trial-entry-art" aria-hidden="true">${art('boat')}</span><span><strong>ניסיון</strong><small>${settings.nikud?'מִשְׂחָקִים חֲדָשִׁים לְנַסּוֹת':'משחקים חדשים לנסות'}</small></span>${uiIcon('arrow')}</button></div>
  </main>${footer()}`;
  arrangeHome();
}

function current() { return round?.questions[round.index]; }
function lastQuestion() { return round.index === round.questions.length - 1; }
function wordText(word) { return settings.nikud ? word.pointed : word.he; }
function tallyGroup(n, offset, item) {
  return `<div class="object-group ${n > 10 ? 'many' : ''}" role="group" aria-label="קבוצה לספירה">${Array.from({ length: n }, (_, i) => `<button class="count-object" data-action="tally" data-token="${offset + i}" aria-label="ספירת פריט ${offset + i + 1}">${art(item)}<span class="count-bubble" aria-hidden="true"></span></button>`).join('')}</div>`;
}

function letterRecognitionModel(q) {
  const model = q.direction === 'to-main' ? familiarGlyph(q.letter) : letterShape(q.letter);
  return `<div id="letter-recognition-model" class="letter-recognition-model" ${q.showModel || q.visualHintShown ? '' : 'hidden'}>${model}<span>זו אותה אות · נסתכל על הצורה</span></div>`;
}

function questionVisual(q) {
  if (q.type === 'character') return characterPictureQuestion(q);
  if (q.type === 'clock') return `<div class="clock-question-clock">${analogClock(q.time.hour, q.time.minute)}</div><button class="text-button clock-learn-link" data-action="clock-learn">${uiIcon('hint')} נזכרות איך קוראים שעון</button>`;
  if (q.direction === 'picture-sentence') return `<div class="caption-picture" role="img" aria-label="${q.word.he}">${art(q.word.id)}</div>`;
  if (q.type === 'listen') return `<button class="listen-orb" data-action="listen-word" aria-label="שמיעת המילה באנגלית">${uiIcon('sound')}<span class="sound-waves"><i></i><i></i><i></i><i></i><i></i></span><span>לחצי ושמעי את המילה</span></button>`;
  if (q.type === 'count') return `<div class="counting-stage">${tallyGroup(q.a, 0, q.item)}<p class="tally-instruction">אפשר לגעת בכל פריט ולספור ביחד</p></div>`;
  return `<div class="addition-stage ${Math.max(q.a, q.b) > 10 ? 'large-add' : ''}" dir="ltr"><div class="add-group">${tallyGroup(q.a, 0, q.item)}<span class="group-number">${q.a}</span></div><span class="plus-sign" aria-label="ועוד">+</span><div class="add-group">${tallyGroup(q.b, q.a, q.item)}<span class="group-number">${q.b}</span></div></div><div class="equation" dir="ltr" aria-label="${q.a} ועוד ${q.b}">${q.a} <span>+</span> ${q.b} <span>=</span> <b>?</b></div>`;
}

function answerVisual(q, option) {
  if (q.type === 'word-form') return wordFormOption(option, q.word.language);
  if (q.type === 'character') return characterAnswer(q, option, settings.nikud);
  if (q.type === 'letter') return q.direction === 'to-main' ? familiarGlyph(option) : letterShape(option);
  if (q.type === 'clock') return `<span class="clock-answer-time" dir="ltr">${option.digital}</span><span class="clock-answer-name">${option.he}</span>`;
  if (q.direction === 'picture-sentence') return `<span class="caption-text" lang="he" dir="rtl">${wordText(option)}</span>`;
  if (q.type === 'read') return art(option.id);
  if (q.kind === 'color') return `<span class="color-balloon" style="--balloon:${option.hex}"><i></i></span>`;
  if (q.type === 'count' || q.type === 'add' || q.kind === 'number') return `<span class="answer-number" dir="ltr">${option.number}</span>`;
  return art(option.id);
}

function answerLabel(q, option) {
  if (q.type === 'word-form') return q.word.language === 'english' ? option.plain.toLowerCase() : option.plain;
  if (q.type === 'character') return q.direction === 'picture-name' ? characterName(option, settings.nikud) : characterAnswerLabel(q, option);
  if (q.type === 'letter') return `${option.name} ${letterFormName(option.language, q.direction === 'to-main' ? 'main' : 'alternate')}`;
  if (q.type === 'clock') return `השעה ${option.he}, ${option.digital}`;
  if (q.type === 'read') return wordText(option);
  if (typeof option.number === 'number') return String(option.number);
  return option.he;
}

function renderGame() {
  const mission = MISSIONS[round.mission];
  const q = current();
  const length = round.questions.length;
  learner.record({...questionLearning(q),eventId:`${round.id}:seen:${round.index}`},'seen');
  const readingHeading = classicReadingHeading(q, settings.nikud);
  const headingAction = q.type === 'listen' ? 'listen-word' : 'read-prompt';
  const wordMatch = q.type === 'word-form';
  const wordQuestion = q.word?.language === 'english'
    ? (settings.nikud ? 'אֵיפֹה אוֹתָהּ מִלָּה בְּאוֹתִיּוֹת קְטַנּוֹת?' : 'איפה אותה מילה באותיות קטנות?')
    : (settings.nikud ? 'אֵיפֹה אוֹתָהּ מִלָּה בִּכְתַב יָד?' : 'איפה אותה מילה בכתב יד?');
  const kicker = q.director ? (settings.nikud ? 'אַתְּ בּוֹחֶרֶת אֵיפֹה!' : 'את בוחרת איפה!') : wordMatch ? wordQuestion : readingHeading?.instruction ?? ADVENTURE_PHASES[q.phase];
  const title = q.direction === 'picture-sentence' ? (settings.nikud ? CLIPS[q.prompt].text : 'איזה משפט מתאים לתמונה?') : q.type === 'character' ? 'מה השם של הדמות?' : q.type === 'clock' ? 'מה השעה בשעון?' : q.type === 'listen' ? 'מה שמעת באנגלית?' : q.type === 'add' ? 'כמה יש ביחד?' : 'כמה יש בסל?';
  const stage = q.type === 'read' ? round.reading === 'all' ? Object.values(READING_LEVELS).find(level => level.level === q.word.level) : READING_LEVELS[round.reading] : null;
  app.innerHTML = `${header()}<main id="main" class="game-page ${mission.color} ${wordMatch ? 'word-form-game' : q.type === 'character' ? 'character-game' : q.type === 'clock' ? 'clock-game' : q.type === 'letter' ? 'letter-game' : q.type === 'read' ? 'reading-game' : ''}${q.actOut ? ' act-out-game' : ''}">
    <div class="game-topline"><button class="text-button back-button" data-action="${q.type === 'character' ? 'characters-menu' : q.type === 'read' ? 'reading-levels' : (q.type === 'letter' || wordMatch) ? 'letters-menu' : 'home'}">${uiIcon('home')} ${q.type === 'character' ? 'לבחירת חברים' : q.type === 'read' ? 'לבחירת שלב' : (q.type === 'letter' || wordMatch) ? 'למסלולי האותיות' : 'למפת ההרפתקאות'}</button><span class="mission-label">${mission.name}${q.type === 'character' ? ` · שלב ${CHARACTER_LEVELS[round.characterLevel].number}` : ''}${wordMatch ? ' · מתאימות מילים' : q.type === 'letter' ? ' · משחק זיהוי' : ''}${stage ? ` · ${stage.number ? `שלב ${stage.number}` : stage.name}` : ''}</span><span class="step-label">צעד ${round.index + 1} מתוך ${length}</span></div>
    <div class="step-track" aria-label="התקדמות: ${round.index} מתוך ${length}">${round.questions.map((_, i) => `<span class="step-dot ${i < round.index ? 'done' : i === round.index ? 'current' : ''}">${i < round.index ? uiIcon('check') : i + 1}</span>`).join('')}</div>
    <section class="game-board${readingHeading ? ' reading-prompt' : ''}"><div class="question-heading"><div><span class="section-kicker">${kicker}</span>
      ${readingHeading?.html ?? `<h1 id="question-title" tabindex="-1">${title}</h1>`}</div>
      <button class="circle-button replay-button" ${readingHeading ? `data-action="${headingAction}" data-clip="${readingHeading.clip}" aria-label="${readingHeading.speakerLabel}"` : 'data-action="replay" aria-label="שמיעת ההוראות שוב"'}>${uiIcon('sound')}</button></div>
      ${q.type === 'letter' ? letterRecognitionModel(q) : readingHeading ? '' : `<div class="question-visual">${questionVisual(q)}</div>`}
      ${q.director ? directorView(q, settings.nikud) : q.actOut ? '<div id="act-out-root"></div>' : `<div class="answer-grid ${q.options.length === 2 ? 'two-options' : ''} ${q.type === 'character' ? q.direction === 'picture-name' ? 'character-names' : 'character-pictures' : ''} ${q.direction === 'picture-sentence' ? 'caption-options' : q.type === 'read' && q.word.scene ? 'scene-options' : ''} ${q.type === 'count' || q.type === 'add' || q.kind === 'number' ? 'numeric-options' : ''}" ${wordMatch ? `dir="${q.word.language === 'hebrew' ? 'rtl' : 'ltr'}"` : q.type === 'letter' ? `dir="${q.letter.language === 'hebrew' ? 'rtl' : 'ltr'}"` : ''} role="group" aria-label="בחירת תשובה">${q.options.map(option => `${q.type === 'clock' ? '<div class="clock-choice">' : ''}<button class="answer-button ${round.attempted.has(option.id) ? 'try-again' : ''}" data-action="answer" data-answer="${option.id}" ${wordMatch ? `lang="${q.word.language === 'english' ? 'en' : 'he'}"` : ''} aria-label="${answerLabel(q, option)}" ${round.attempted.has(option.id) ? 'disabled' : ''}>${answerVisual(q, option)}<span class="answer-check">${uiIcon('check')}</span></button>${q.type === 'clock' ? `<button class="clock-option-sound" data-action="clock-option-audio" data-clips="${option.clips.join(' ')}" aria-label="שמיעת האפשרות ${option.he}">${uiIcon('sound')}</button></div>` : ''}`).join('')}</div>`}
      <div class="feedback-row"><div class="feedback" id="feedback" role="status" aria-live="polite">קחי את הזמן. החברים כאן איתך ♡</div><button class="hint-button" data-action="hint">${uiIcon('hint')} רמז קטן</button><button class="primary-button next-button" data-action="next" hidden>ממשיכות ${uiIcon('arrow')}</button></div>
      <div id="letter-success-examples">${round.resolved && q.type==='letter' ? letterExampleCards(q.letter,settings.nikud) : ''}</div><p id="audio-notice" class="audio-notice" role="status" hidden></p>
    </section>${round.mission === 'hebrew' && round.reading === 'sentences' ? playEntry('detective') : ''}<div class="buddy-bar">${pup(mission.pup)}<span id="buddy-message">${{ luli: 'לולי', bobi: 'בובי', tofi: 'טופי' }[mission.pup]} כאן לעזור לך!</span><span class="buddy-hearts">♡ ♡ ♡</span></div>
  </main>${footer()}`;
  if (q.actOut) actOutController = mountActOut(document.querySelector('#act-out-root'), {
    word: q.word, roundId: round.id, moves: round.actOutMoves || [], resolved: round.resolved,
    nikud: settings.nikud, motion: () => settings.motion,
    onMove: (moves, complete) => {
      round.actOutMoves = moves;
      if (complete) resolveAnswer(q);
      else {
        checkpoint(true);
        document.querySelector('#feedback').textContent = settings.nikud ? `הֻנְּחוּ ${moves.length}. הַמְשִׁיכִי לְפִי הַמִּשְׁפָּט.` : `הונחו ${moves.length}. המשיכי לפי המשפט.`;
      }
    },
    onFinish: () => {
      const next = document.querySelector('.next-button');
      next.hidden = false;
      next.focus({ preventScroll: true });
    },
    onRetry: wrongPlace => {
      const [place, piece] = actOutDetails(q.word);
      if (guideStory(wrongPlace ? place : piece)) return;
      round.helped.add(round.index);
      document.querySelector('#feedback').textContent = settings.nikud ? 'נַסִּי שׁוּב. אֶפְשָׁר לִקְרֹא עוֹד פַּעַם.' : 'נסי שוב. אפשר לקרוא עוד פעם.';
      checkpoint(true);
      announcements.say('try-again');
    },
  });
}

function renderComplete() {
  const mission = MISSIONS[round.mission];
  const reading = round.mission === 'hebrew';
  const wordMatch = round.questions[0].type === 'word-form';
  const letters = round.mission === 'letters' && !wordMatch;
  const characters = round.mission === 'characters';
  const nextCharacters = characters ? nextCharacterLevel(round.characterLevel, round.helped.size) : null;
  const nextLetters = letters ? recognitionGroup(round.letterLanguage) : [];
  const nextKey = reading ? nextReadingStage(round.reading, round.helped.size) : null;
  const nextStage = nextKey ? READING_LEVELS[nextKey] : null;
  app.innerHTML = `${header()}<main id="main" class="completion-page">
    <div class="completion-stars">✦ <span>✧</span> ✦</div>${rewardSticker(round.sticker, mission.sticker, 'reward-art')}
    <div class="eyebrow">החברים שמחים כל כך!</div><h1 tabindex="-1">יש! עשית את זה!</h1>
    <p>סיימת את ${mission.name}${wordMatch ? ` · התאמת מילים ב${round.letterLanguage === 'english' ? 'אנגלית' : 'עברית'}` : ''}${characters ? ` · שלב ${CHARACTER_LEVELS[round.characterLevel].number}` : ''}${reading && READING_LEVELS[round.reading]?.number ? ` · שלב ${READING_LEVELS[round.reading].number}` : ''}.</p>
    <p class="reward-caption">${round.sticker ? 'מדבקה חדשה הצטרפה לאלבום שלך' : 'עוד הרפתקה נפלאה עם החברים'}</p>
    ${reading ? `<section class="reading-next-offer"><span class="section-kicker">יש עוד דברים חדשים לגלות!</span>${nextStage ? `<button class="primary-button" data-action="reading-level" data-level="${nextKey}">ממשיכות לשלב ${nextStage.number} ${uiIcon('arrow')}</button><small>${nextStage.name}</small>` : `<button class="primary-button" data-action="reading-level" data-level="${round.reading}">קוראות עוד ביחד ${uiIcon('arrow')}</button>`}</section>` : ''}
    ${wordMatch ? `<button class="primary-button" data-action="word-form-start">עוד שש מילים ${uiIcon('arrow')}</button>` : ''}
    ${letters ? `<section class="letter-next-offer"><span class="section-kicker">תרגלת ${practicedLetterCount(progress.letterPractice, round.letterLanguage, 'recognition')} מתוך ${LETTERS[round.letterLanguage].length} אותיות</span>${letterGroupPreview(nextLetters, round.letterLanguage)}<button class="primary-button" data-action="letter-recognition-next">ממשיכות לאותיות הבאות ${uiIcon('arrow')}</button></section>` : ''}
    ${characters ? `<section class="character-next-offer"><span class="section-kicker">החברים שמחים לפגוש אותך!</span>${nextCharacters ? `<button class="primary-button" data-action="character-advance" data-level="${nextCharacters}">ממשיכות לשלב ${CHARACTER_LEVELS[nextCharacters].number} ${uiIcon('arrow')}</button><small>${CHARACTER_LEVELS[nextCharacters].name}</small>` : `<button class="primary-button" data-action="character-repeat">עוד הרפתקה עם החברים ${uiIcon('arrow')}</button>`}</section>` : ''}
    <div class="completion-pups">${pup('luli')}${pup('bobi')}${pup('tofi')}</div>
    <div class="completion-actions"><button class="${reading || letters || wordMatch || characters ? 'secondary-button' : 'primary-button'}" data-action="album">למדבקות שלי ${uiIcon('album')}</button>
    ${reading ? `${nextStage ? `<button class="secondary-button" data-action="reading-level" data-level="${round.reading}">עוד בשלב הזה</button>` : ''}<button class="text-button" data-action="reading-levels">לכל שלבי הקריאה</button>` : ''}
    ${wordMatch ? '<button class="text-button" data-action="letters-menu">למסלולי האותיות</button>' : ''}
    ${letters ? '<button class="secondary-button" data-action="letter-recognition-repeat">עוד עם האותיות האלה</button><button class="text-button" data-action="letters-menu">למסלולי האותיות</button>' : ''}
    ${characters ? `${nextCharacters ? '<button class="secondary-button" data-action="character-repeat">עוד בשלב הזה</button>' : ''}<button class="text-button" data-action="characters-menu">לבחירת החברים והמשחק</button>` : ''}
    <button class="secondary-button" data-action="home">עוד הרפתקה ${uiIcon('arrow')}</button><button class="text-button" data-action="break">עכשיו הפסקה קטנה ♡</button></div>
  </main>${footer()}`;
}

function renderReadingLevels() {
  const stages = Object.entries(READING_LEVELS).filter(([, stage]) => stage.number);
  const selected = READING_LEVELS[settings.reading];
  app.innerHTML = `${header()}<main id="main" class="reading-levels-page" dir="rtl" lang="he">
    <div class="reading-levels-topline"><button class="text-button" data-action="home">${uiIcon('home')} לבית החברים</button><span>גינת המילים · כל פעם מגלות עוד</span></div>
    <section class="reading-levels-heading"><div><span class="section-kicker">לולי קוראת איתך</span><h1 tabindex="-1">מה נקרא היום?</h1><p>${WORDS.filter(word => !word.scene).length} מילים ו־${WORDS.filter(word => word.scene).length} צירופים ומשפטים · בכל פעם מגלות עוד ♡</p></div><button class="circle-button" data-action="replay" aria-label="שמיעת ההסבר שוב">${uiIcon('sound')}</button></section>
    <section class="reading-continue"><div class="reading-continue-art">${art(selected.art || 'flower')}</div><div><span class="section-kicker">נמשיך מאיפה שעצרנו?</span><h2>${selected.number ? `שלב ${selected.number} · ` : ''}${selected.name}</h2></div><button class="primary-button" data-action="reading-level" data-level="${settings.reading}">בואי נקרא ${uiIcon('arrow')}</button></section>
    <button class="secondary-button reading-caption-entry" data-action="reading-level" data-level="captions">${settings.nikud ? 'מִתְּמוּנָה לְמִשְׁפָּט' : 'מתמונה למשפט'} ${uiIcon('arrow')}</button>
    ${playEntry('detective')}
    <nav class="reading-path" aria-label="קפיצה לשלבי הקריאה">${stages.map(([key, stage]) => `<a href="#reading-stage-${key}" aria-label="מעבר לשלב ${stage.number}: ${stage.name}" ${settings.reading === key ? 'aria-current="step"' : ''}><bdi dir="ltr">${stage.number}</bdi></a>`).join('')}</nav>
    <div class="reading-stage-grid">${stages.map(([key, stage]) => `<article id="reading-stage-${key}" class="reading-stage ${stage.color} ${stage.number >= 6 ? 'long-samples' : ''} ${settings.reading === key ? 'last-chosen' : ''}">
      <button class="reading-stage-start" data-action="reading-level" data-level="${key}" aria-label="שלב ${stage.number}: ${stage.name}"><span class="reading-stage-number" aria-hidden="true"><bdi dir="ltr">${stage.number}</bdi></span>${stage.fresh ? '<span class="reading-new">חדש בגינה ✦</span>' : ''}
      <div class="reading-stage-art">${art(stage.art)}</div><span class="reading-stage-range">${stage.range}</span><h2>${stage.name}</h2><p>${stage.description}</p>
      <div class="reading-stage-samples">${stage.samples.slice(0, stage.number >= 6 ? 1 : 3).map(id => `<span>${wordText(WORDS.find(word => word.id === id))}</span>`).join('<span aria-hidden="true">·</span>')}</div>
      <span class="reading-stage-count">${WORDS.filter(word => word.level === stage.level).length} ${stage.number <= 5 ? 'מילים לגלות' : 'צירופים ומשפטים'}</span>
      <span class="reading-stage-go">בואי נקרא ${uiIcon('arrow')}</span>${settings.reading === key ? '<span class="reading-last-choice">השלב שבחרת לאחרונה</span>' : ''}</button>
      <button class="circle-button reading-stage-sound" data-action="reading-stage-sound" data-level="${key}" aria-label="שמיעת הסבר על שלב ${stage.number}">${uiIcon('sound')}</button></article>`).join('')}</div>
    <div class="reading-mixed-row"><button class="secondary-button" data-action="reading-level" data-level="all">מכל הגינה · משחק מכל השלבים ${uiIcon('arrow')}</button><button class="circle-button" data-action="reading-stage-sound" data-level="all" aria-label="שמיעת הסבר על משחק מכל השלבים">${uiIcon('sound')}</button></div><p id="audio-notice" class="audio-notice" role="status" hidden></p>
  </main>${footer()}`;
}


function playEntry(kind) {
  const game=playGames[kind];
  const icon=kind==='detective'?'<img src="./assets/home-stitch.webp" alt="" width="45" height="42">':uiIcon('pencil');
  return `<button type="button" class="play-entry" data-action="play-lab" data-kind="${kind}">${icon} ${hebrewText(game.title,settings.nikud)} ${uiIcon('arrow')}</button>`;
}
function openPlayRound(kind, again=false) {
  if(!Object.hasOwn(playGames,kind))return;
  if(view!=='play-lab'){checkpoint();playOrigin=view;}
  else if (linkedView===view && kind!==linkedId) {
    history.replaceState({puppyPlay:kind}, '', pageUrl()+'#play/'+kind);
    linkedId=kind;
  }
  narrator.stop();activePlay=playGames[kind];playRound=startPlay(gameStorage,activePlay,again,settings.mathMax);
  view='play-lab';render();focusTitle();
  if(!playRound.done)void playController.replay();
}
function renderPlayRound() {
  app.innerHTML=header()+'<main id="main" class="play-page" lang="he" dir="rtl"></main>'+footer();
  playController=mountPlay(app.querySelector('main'),activePlay,playRound,{
    storage:gameStorage,nikud:settings.nikud,stickers:()=>progress.stickers.slice(),enableSound,backHome:playOrigin==='home',
    buddy:()=>shelf.read().buddy,
    say:keys=>announcements.say(keys),again:()=>openPlayRound(activePlay.id,true),
    back:()=>{narrator.stop();view=playOrigin||'home';render();focusTitle();},
    observe:state=>{
      if (['verbs','postcard'].includes(activePlay.id) || (activePlay.id==='basket' && state.index===5)) travel.react('correct-1');
      const observation=playObservation(activePlay.id,state);
      if(observation)learner.record(observation.info,observation.kind,observation.mode);
    },
    award:state=>{
      const result=awardRound(activePlay.domain || playDomains[activePlay.id],state.helped.length,null,state.id,SESSION_LENGTH);
      progress=result.progress;save();refreshHeader();return result.sticker;
    }
  });
}

function openReadingLevels() {
  narrator.stop(); round = null; view = 'reading-levels'; render(); focusTitle(); announcements.say('reading-levels');
}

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
    ${studioButton(true)}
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
    <button class="primary-button" ${activityButton(homeSuggestion().activity.route)}>יוצאות להרפתקה ${uiIcon('arrow')}</button>
    <div class="album-activities">
      <button class="album-park" data-action="park">${art('tree')}<span><strong>מְקַשְּׁטוֹת אֶת הַפָּארְק</strong><small>${unlockedPark(page.collected).length} מתוך ${PARK_TYPES.length} קישוטים פתוחים</small></span>${uiIcon('arrow')}</button>
      ${playEntry('postcard')}
    </div>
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

function render() {
  if (linkedView && view !== linkedView) {
    linkedView = linkedId = null;
    if (history.state?.puppyPlay) history.replaceState(null, '', pageUrl());
  }
  stopStickerPlayback();
  playController?.destroy(); playController=null;
  trialController?.destroy(); trialController=null;
  freeWriting?.destroy(); freeWriting=null;
  journeyController?.destroy(); journeyController=null;
  numberController?.destroy(); numberController=null;
  parkController?.destroy(); parkController=null;
  studioController?.destroy(); studioController=null;
  companionController?.destroy(); companionController=null;
  actOutController?.destroy(); actOutController=null;
  scienceController?.destroy(); scienceController=null;
  picnicController?.destroy(); picnicController=null;
  deliveryController?.destroy(); deliveryController=null;
  boatController?.destroy(); boatController=null;
  dailyController?.destroy(); dailyController=null;
  theaterController?.destroy(); theaterController=null;
  letterPad?.destroy(); letterPad = null;
  wordPad?.destroy(); wordPad = null;
  clockSchool?.destroy(); clockSchool = null;
  applyPreferences();
  document.body.classList.toggle('playing', view === 'game');
  if (view === 'play-lab') renderPlayRound();
  else if (view === 'journey') renderJourney();
  else if (view === 'trial') {
    app.innerHTML = header() + '<main id="main" class="trial-page" dir="rtl"></main>' + footer();
    trialController = mountTrialPath(app.querySelector('main'), {
      playInstrument:id=>narrator.playInstrument(id),
      storage:gameStorage, route:trialRoute, nikud:settings.nikud, motion:motionEnabled(), sound:()=>settings.sound, enableSound,
      say:key=>key ? announcements.say(key) : Promise.resolve(false), stop:()=>narrator.stop(), home:()=>leaveTo('home'),
    });
  }
  else if (view === 'learning-hub') renderLearningHub();
  else if (view === 'number-menu') {
    app.innerHTML = header() + numberMenu(numberDrafts) + footer();
    applyHebrewText(app.querySelector('main'), settings.nikud);
  }
  else if (view === 'number-round') renderNumberRound();
  else if (view === 'number-writing') renderNumberWriting();
  else if (view === 'number-dictation') renderNumberDictation();
  else if (view === 'fruit-cutting') renderFruitCutting();
  else if (view === 'number-complete') {
    app.innerHTML = header() + numberComplete(numberRound, numberSticker) + footer();
    applyHebrewText(app.querySelector('main'), settings.nikud);
  }
  else if (view === 'pikachu' || view === 'stitch') renderCompanion();
  else if (view === 'science-menu') app.innerHTML = header() + scienceMenu(scienceDrafts, settings.nikud) + footer();
  else if (view === 'science-round') renderScience();
  else if (view === 'chapters') app.innerHTML = header() + chapterMap({ picnic, delivery, boatyard, theater }, settings.nikud, trainCard()) + footer();
  else if (view === 'picnic-map') app.innerHTML = header() + picnicMap(picnic, settings.nikud) + footer();
  else if (view === 'picnic-round') renderPicnicRound();
  else if (view === 'picnic-complete') app.innerHTML = header() + picnicComplete(picnicRound, picnicSticker, picnic.finished, settings.nikud) + footer();
  else if (view === 'delivery-map') app.innerHTML = header() + deliveryMap(delivery, deliveryPairReady(learner.items), settings.nikud) + footer();
  else if (view === 'delivery-round') renderDeliveryRound();
  else if (view === 'delivery-complete') app.innerHTML = header() + deliveryComplete(deliveryRound, deliverySticker, delivery.finished, settings.nikud) + footer();
  else if (view === 'boatyard-map') app.innerHTML = header() + boatyardMap(boatyard, settings.nikud) + footer();
  else if (view === 'boatyard-round') renderBoatyardRound();
  else if (view === 'boatyard-complete') app.innerHTML = header() + boatyardComplete(boatRound, boatSticker, boatyard.finished, settings.nikud) + footer();
  else if (view === 'daily-round') renderDailyRound();
  else if (view === 'daily-complete') app.innerHTML = header() + dailyComplete(dailyRound, dailySticker, settings.nikud) + footer();
  else if (view === 'theater-map') app.innerHTML = header() + theaterMap(theater, settings.nikud) + footer();
  else if (view === 'theater-round' || view === 'theater-studio') renderTheater();
  else if (view === 'theater-complete') app.innerHTML = header() + theaterComplete(theaterRound, theaterSticker, settings.nikud) + footer();
  else if (view === 'studio') {
    app.innerHTML=`${header()}<main id="main" class="sticker-studio"></main>${footer()}`;
    studioController=mountStudio(document.querySelector('.sticker-studio'),{
      storage:gameStorage,earned:progress.stickers,shelf:shelf.read(),nikud:settings.nikud,
      chime:()=>{ if(settings.sound)narrator.chime(); },
    });
  }
  else if (view === 'park') renderPark();
  else if (view === 'journey-complete') renderJourneyComplete();
  else if (view === 'game') { renderGame(); restoreQuestionState(); }
  else if (view === 'clock-school') renderClockSchool();
  else if (view === 'letters-lesson') renderLetterLesson();
  else if (view === 'letters-word') renderWritingWord();
  else if (view === 'letters-menu') renderLetterMenu();
  else if (view === 'letters-writing') renderLetterWriting();
  else if (view === 'letters-recognition') renderLetterRecognition();
  else if (view === 'reading-levels') renderReadingLevels();
  else if (view === 'characters-menu') app.innerHTML = header() + characterMenu(settings, characterPractice) + footer();
  else if (view === 'complete') renderComplete();
  else if (view === 'album') renderAlbum();
  else renderHome();
  if (['home','learning-hub','characters-menu','letters-menu','letters-writing','letters-recognition','album','journey-complete'].includes(view)) {
    applyHebrewText(app.querySelector('main'), settings.nikud);
  }
  showSaveState();
}

function focusTitle() {
  window.scrollTo({ top: 0, behavior: 'auto' });
  document.querySelector('main h1')?.focus({ preventScroll: true });
}

function startMission(mission, skipLesson = false, letterMode = 'recognition', practiceWord) {
  if (!isPracticeAvailable(mission)) return;
  if (mission === 'characters' && !skipLesson) { openCharacters(); return; }
  if (mission === 'math') { openNumberMenu(); return; }
  if (['hebrew','english'].includes(mission) && !skipLesson) { openLearningHub(mission); return; }
  if (mission === 'clock' && !skipLesson) { openClockLesson(); return; }
  if (mission === 'letters' && !skipLesson) { openLetterMenu(); return; }
  narrator.stop();
  checkpoint();
  const key=roundKey(mission,{ ...settings, letterMode }), restored=unpackRound(drafts[key]);
  if(restored){
    round=restored;view='game';render();focusTitle();
    if (current().type === 'word-form' && !round.resolved) announcements.say(current().prompt);
    return;
  }
  const letterIds = mission === 'letters' && letterMode !== 'words' ? recognitionGroup().map(letter => letter.id) : null;
  if (letterIds) recognitionPreview = null;
  const questions = createSession(mission, { ...settings, letterMode, practiceWord, learning:learner.items, readingRecent: readingPractice.recent[settings.reading], letterPractice: progress.letterPractice, letterIds, characterPractice });
  if (mission === 'hebrew' && settings.reading === LITTLE_STORIES.route.level) {
    for (const index of actOutSteps(questions)) {
      const question = questions[index];
      Object.assign(question, { actOut: true, prompt: actOutPrompt(question.word) });
    }
    addDirectorTurn(questions, readingPractice.recent[settings.reading]);
  } else if (mission === 'hebrew' && settings.reading === 'captions') {
    revisitCaption(questions, readingPractice.recent.captions || [], learner.items);
  }
  round = { id:crypto.randomUUID(), key, observed:new Set(), mission, questions, letterIds, letterLanguage: settings.letterLanguage, reading: settings.reading, clockLevel: settings.clockLevel, characterLevel: settings.characterLevel, characterMode: settings.characterMode, index: 0, resolved: false, attempted: new Set(), counted: new Set(), helped: new Set(questions.flatMap((q, i) => q.showModel ? [i] : [])), sticker: null, awarded: false };
  view = 'game'; checkpoint();
  render();
  focusTitle();
  const q = current();
  announcements.say(['good-luck', ...(mission === 'characters' ? round.characterMode === 'mixed' ? ['characters-intro', q.prompt] : [q.prompt] : mission === 'hebrew' ? [...new Set([READING_LEVELS[round.reading].clip, q.prompt])] : [mission === 'letters' ? q.prompt : MISSIONS[mission].intro]), ...(q.showModel ? ['letters-recognition-hint'] : []), ...(q.targetClip ? [q.targetClip] : [])]);
}

function startReadingLevel(level, pick) {
  if (!Object.hasOwn(READING_LEVELS, level)) return;
  settings.reading = level;
  startMission('hebrew', true, 'recognition', pick?.focus[0]);
}

function leaveTo(destination) {
  narrator.stop();
  checkpoint();
  const leave = () => { journeyPlan=null; round = null; recognitionChoice = null; view = destination; render(); focusTitle(); announcements.say(destination === 'characters-menu' ? characterMenuClip() : destination === 'letters-menu' ? 'letters-paths-words' : destination === 'reading-levels' ? 'reading-levels' : destination === 'home' ? 'choose-activity' : 'stickers'); };
  if (view !== 'game') { leave(); return; }
  openDialog(`<h2 id="parent-title">${destination === 'characters-menu' ? 'נחזור לבחירת החברים?' : destination === 'letters-menu' ? 'נחזור למסלולי האותיות?' : destination === 'reading-levels' ? 'נבחר שלב אחר?' : 'נחזור לבית החברים?'}</h2><p>ההרפתקה נשמרת. אפשר להמשיך מאותו צעד כשחוזרים, או לבחור משחק אחר.</p><div class="dialog-actions"><button class="primary-button" data-dialog="stay">ממשיכות לשחק</button><button class="secondary-button" data-dialog="leave">${destination === 'characters-menu' ? 'לבחירת החברים' : destination === 'letters-menu' ? 'למסלולי האותיות' : destination === 'reading-levels' ? 'בוחרות שלב' : 'חוזרות הביתה'}</button></div>`);
  dialog.querySelector('[data-dialog="stay"]').onclick = closeDialog;
  dialog.querySelector('[data-dialog="leave"]').onclick = () => { closeDialog(); leave(); };
}

function enableSound() {
  if (!settings.sound) { settings.sound = true; save(); narrator.enabled = true; renderSoundButton(); }
}
function replay() {
  if (view === 'letters-word') { wordPad.replay(); return; }
  enableSound();
  if (view === 'park') { parkController?.replay(); return; }
  if(view==='trial'){void trialController?.replay();return;}
  if(view==='journey'){journeyController?.replay();return;}
  if (['number-round', 'number-writing', 'number-dictation', 'fruit-cutting'].includes(view)) { numberController?.replay(); return; }
  if (view === 'number-menu') { announcements.say(numberClip('menu')); return; }
  if (view === 'science-menu') { announcements.say(scienceClip('menu')); return; }
  if (view === 'science-round') { scienceController.replay(); return; }
  if (view === 'picnic-map') { announcements.say(PICNIC.intro); return; }
  if (view === 'picnic-round') { picnicController?.replay(); return; }
  if (view === 'picnic-complete') { announcements.say(completionClip(picnicSticker)); return; }
  if (view === 'delivery-map') { announcements.say(DELIVERY.intro); return; }
  if (view === 'delivery-round') { deliveryController?.replay(); return; }
  if (view === 'delivery-complete') { announcements.say(completionClip(deliverySticker)); return; }
  if (view === 'boatyard-map') { announcements.say(BOATYARD.intro); return; }
  if (view === 'boatyard-round') { boatController?.replay(); return; }
  if (view === 'boatyard-complete') { announcements.say(completionClip(boatSticker)); return; }
  if (view === 'daily-round') { dailyController?.replay(); return; }
  if (view === 'daily-complete') { announcements.say(completionClip(dailySticker)); return; }
  if (view === 'theater-map') { clockSpeak(THEATER.intro); return; }
  if (view === 'theater-round' || view === 'theater-studio') { theaterController?.replay(); return; }
  if (view === 'theater-complete') { announcements.say(completionClip(theaterSticker)); return; }
  if(view==='park'){clockSpeak('journey-park-intro');return;}
  if (view === 'clock-school') { clockSchool.replay(true); return; }
  if (view === 'game') {
    const q = current();
    announcements.say([q.prompt, ...(q.targetClip ? [q.targetClip] : [])]);
  } else announcements.say(view === 'characters-menu' ? characterMenuClip() : view === 'reading-levels' ? 'reading-levels' : view === 'letters-menu' ? 'letters-paths-words' : view === 'letters-writing' ? `letters-writing-forms-${settings.letterLanguage}` : view === 'letters-recognition' ? 'letters-recognition' : view === 'letters-lesson' ? letterNarration() : view === 'clock-lesson' ? 'intro-clock' : view === 'album' ? 'stickers' : 'welcome');
}

function renderSoundButton() {
  const button = document.querySelector('.sound-toggle');
  if (button) { button.innerHTML = uiIcon(settings.sound ? 'sound' : 'muted'); button.setAttribute('aria-pressed', String(settings.sound)); button.setAttribute('aria-label', settings.sound ? 'כיבוי הקול' : 'הפעלת הקול'); }
}

function inLittleStories() {
  return round?.mission === 'hebrew' && round.reading === LITTLE_STORIES.route.level;
}

function storyHintRound() { return inLittleStories() || current()?.direction === 'picture-sentence'; }
function storyHintClip(field, original) {
  if (current().direction !== 'picture-sentence') return original;
  return ({color:'story-clue-look-color',count:'story-clue-look-count',action:'story-clue-look-action'})[field] || original;
}
function paintStoryClue() {
  const clue = storyClue(current().word, round.storyClue);
  if (!clue) return;
  document.querySelectorAll('#question-title .reading-token').forEach((token, index) => {
    token.classList.toggle('story-clue-token', index >= clue.start && index < clue.end);
  });
  if (current().direction === 'picture-sentence') {
    const picture = document.querySelector('.caption-picture');
    picture?.classList.add('inspect-scene');
    for (const button of document.querySelectorAll('.caption-options [data-answer]')) {
      const option = current().options.find(w => w.id === button.dataset.answer);
      const range = storyClue(option, round.storyClue);
      if (range) button.querySelector('.caption-text').innerHTML = wordText(option).split(' ').map((token,i) => i >= range.start && i < range.end ? '<u>'+token+'</u>' : token).join(' ');
    }
  }
  const { text, plain } = CLIPS[storyHintClip(round.storyClue,clue.clip)];
  const feedback = document.querySelector('#feedback');
  feedback.textContent = settings.nikud ? text : plain;
  feedback.classList.add('story-clue-feedback');
  document.querySelector('.hint-button').innerHTML = `${uiIcon('sound')} שמיעת המשפט`;
}

function guideStory(field) {
  if (!storyHintRound() || current().director) return false;
  const clue = storyClue(current().word, field);
  if (!clue) return false;
  round.storyClue = field;
  const skill = relationSkill(current());
  if (field === 'position' && skill) learner.record({item:skill,domain:'hebrew',eventId:`${round.id}:place:${round.index}`},'helped');
  round.helped.add(round.index);
  if (round.storyReview === undefined) {
    const review = storyReviewQuestion(round.questions, round.index, field);
    if (review) {
      round.questions[review.slot] = review.question;
      round.storyReview = review.slot;
    }
  }
  checkpoint(true);
  paintStoryClue();
  document.querySelector('.story-clue-token')?.scrollIntoView({ block: 'nearest' });
  announcements.say(storyHintClip(field,clue.clip));
  return true;
}

function paintLetterClue(compare = false) {
  const q = current(), names = q.type === 'character';
  if (!names && q.type !== 'word-form') return false;
  const label = word => names ? characterName(word, settings.nikud) : word.plain;
  const target = label(names ? q.character : q.word);
  const other = q.options.find(o => o.id === round.letterClue);
  if (!other) return false;
  const at = differingGlyph(target,label(other));
  for (const option of q.options) {
    const button = document.querySelector('[data-answer="'+option.id+'"]');
    if (!button) continue;
    const mark = option.id === other.id ? differingGlyph(label(other),target) : Math.min(at,wordGlyphs(label(option)).length-1);
    if (!names) {
      button.firstElementChild.outerHTML = wordFormOption(option,q.word.language,mark);
    } else {
      let name = button.querySelector('.character-answer-name');
      if (!name) {
        name = document.createElement('bdi'); name.className='character-answer-name'; name.dir='rtl';
        button.append(name);
      }
      name.innerHTML = markedWord(label(option),mark);
    }
  }
  const heading = document.querySelector('#question-title');
  if (q.type === 'word-form' || q.direction === 'name-picture') {
    const source = names ? target : q.word.language === 'english' ? target.toUpperCase() : wordText({pointed:q.word.pointed,he:target});
    // Pointed Hebrew may omit a mater lectionis used in the plain spelling.
    const glyph = wordGlyphs(target)[at].normalize('NFD').replace(/\p{M}/gu,'');
    const glyphs = wordGlyphs(source);
    const positions = glyphs.map((g,i) => g.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase() === glyph.toLowerCase() ? i : -1).filter(i=>i>=0);
    const nearest = positions.sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))[0];
    heading.innerHTML = markedWord(source,nearest);
  }
  const feedback = document.querySelector('#feedback');
  feedback.textContent = settings.nikud ? CLIPS['story-clue-letters'].text : CLIPS['story-clue-letters'].plain;
  document.querySelector('.hint-button').innerHTML = uiIcon('hint')+' עוֹד רֶמֶז';
  if (compare && names) feedback.textContent = characterName(q.character,settings.nikud);
  if (compare && !names) {
    const letter = wordGlyphs(q.word.plain)[at];
    const dir = q.word.language === 'english' ? 'ltr' : 'rtl';
    feedback.innerHTML = '<span class="letter-clue-model" dir="'+dir+'"><bdi>'+letter.toUpperCase()+'</bdi>'+wordFormOption({plain:letter},q.word.language)+'</span>';
  }
  return true;
}
function letterClue(other) {
  if (!other) return false;
  round.letterClue = other.id; delete round.letterModelShown; round.helped.add(round.index);
  paintLetterClue(); checkpoint(true); announcements.say('story-clue-letters');
  return true;
}

function hint() {
  if (round.resolved) return;
  const q = current();
  if (q.director) { announcements.say(q.prompt); return; }
  if (storyHintRound()) {
    if (round.storyClue) {
      announcements.say(`he-${q.word.id}`, { slow: true });
      return;
    }
    if (guideStory(firstStoryClue(q))) return;
  }
  if (q.type === 'word-form' || q.type === 'character') {
    if (!round.letterClue) {
      const target = q.word?.plain || characterName(q.character,settings.nikud);
      const alternate = q.options.filter(o=>o.id!==q.answer).sort((a,b)=>differingGlyph(target,b.plain || characterName(b,settings.nikud))-differingGlyph(target,a.plain || characterName(a,settings.nikud)))[0];
      if (letterClue(alternate)) return;
    } else {
      round.letterModelShown = true;
      paintLetterClue(true); checkpoint(true); announcements.say(q.word?.clip || q.character.clip,{slow:true}); return;
    }
  }
  if (q.type === 'letter') q.visualHintShown = true;
  round.helped.add(round.index); checkpoint(true);
  if (q.direction === 'picture-sentence') {
    document.querySelector('#feedback').textContent = settings.nikud ? CLIPS[q.hint].text : 'בואי נשמע מה רואים בתמונה.';
    announcements.say([q.hint, `he-${q.word.id}`], { slow: true });
    return;
  }
  if (q.type === 'letter') {
    document.querySelector('#letter-recognition-model').hidden = false;
    document.querySelector('#feedback').textContent = 'זו אותה אות. נסתכל על הצורה שלה ונמצא אותה למטה.';
    announcements.say(['letters-recognition-hint', q.letter.clip]); return;
  }
  if (q.type === 'clock') {
    document.querySelector('#feedback').textContent = q.time.minute === 0 ? 'נתחיל מהמחוג הקצר והסגול. על איזה מספר הוא מצביע?' : 'נבדוק את המחוג הארוך, ואז נסתכל על המחוג הקצר.';
    const face = document.querySelector('.clock-question-clock .analog-clock');
    face.classList.remove('highlight-hour', 'highlight-minute'); face.classList.add(q.time.minute === 0 ? 'highlight-hour' : 'highlight-minute');
    announcements.say(q.hint); return;
  }
  document.querySelector('#feedback').textContent = q.actOut ? 'נקשיב למשפט ונשחק את מה שקורה בו.' : q.type === 'read' ? 'נשמע מה כתוב, ואז נחפש את התמונה.' : q.type === 'listen' ? 'נקשיב שוב לאט. איזו תמונה מתאימה?' : 'געי בפריטים אחד־אחד. נמשיך לספור יחד.';
  announcements.say([q.hint, ...(q.type === 'read' ? [`he-${q.word.id}`] : q.targetClip ? [q.targetClip] : [])], { slow: true });
}

function tally(button) {
  if (round.resolved || round.counted.has(button.dataset.token)) return;
  round.counted.add(button.dataset.token);
  button.classList.add('counted');
  button.querySelector('.count-bubble').textContent = round.counted.size;
  button.setAttribute('aria-label', `נספר: ${round.counted.size}`);
  button.setAttribute('aria-disabled', 'true');
  checkpoint(true);
  announcements.say(`number-${round.counted.size}`);
}

function answer(button) {
  if (round.resolved || round.attempted.has(button.dataset.answer)) return;
  const q = current();
  if (button.dataset.answer !== q.answer) {
    round.attempted.add(button.dataset.answer);
    round.helped.add(round.index);
    button.classList.add('try-again');
    button.disabled = true;
    if ((q.type === 'word-form' || q.type === 'character') && letterClue(q.options.find(o => o.id === button.dataset.answer))) return;
    if (storyHintRound() && guideStory(pictureClue(q.word, q.options.find(option => option.id === button.dataset.answer)))) return;
    document.querySelector('#feedback').textContent = 'נסי שוב, אריאל. אני כאן איתך ♡';
    checkpoint(true); announcements.say('try-again');
    return;
  }
  resolveAnswer(q, button);
}

function resolveAnswer(q, button = null) {
  const feedback = document.querySelector('#feedback');
  round.resolved = true;
  const skill = relationSkill(q);
  if (skill && !round.helped.has(round.index) && q.options.some(o=>o.id !== q.answer && pictureClue(q.word,o) === 'position')) {
    learner.record({item:skill,domain:'hebrew',eventId:`${round.id}:place:${round.index}`},'independent');
  }
  if (!round.observed.has(round.index)) { learner.record({...questionLearning(q),eventId:`${round.id}:${round.index}`},round.helped.has(round.index)?'helped':'independent'); round.observed.add(round.index); }
  checkpoint(true);
  button?.classList.add('correct');
  for (const option of document.querySelectorAll('.answer-button')) option.disabled = true;
  document.querySelector('.hint-button').hidden = true;
  const lessonLink = document.querySelector('[data-action="clock-learn"]');
  if (lessonLink) lessonLink.disabled = true;
  const next = document.querySelector('.next-button');
  next.hidden = false;
  if (lastQuestion()) next.innerHTML = `למדבקה שלי ${uiIcon('arrow')}`;
  const answerText = q.type === 'word-form' ? answerLabel(q, q.word) : q.type === 'character' ? characterName(q.character, settings.nikud) : q.type === 'letter' ? q.letter.familiar : q.type === 'clock' ? `השעה ${q.time.he}` : q.type === 'read' ? wordText(q.word) : q.type === 'listen' ? q.target.en : `${q.total}`;
  feedback.innerHTML = `${uiIcon('check')} <span>כל הכבוד! <b ${q.type === 'listen' || (q.type === 'word-form' && q.word.language === 'english') ? 'lang="en" dir="ltr"' : ''}>${answerText}</b></span>`;
  feedback.classList.remove('story-clue-feedback');
  feedback.classList.add('success');
  if(q.type==='letter')document.querySelector('#letter-success-examples').innerHTML=letterExampleCards(q.letter,settings.nikud);
  document.querySelector('.buddy-bar').classList.add('celebrating');
  document.querySelector('#buddy-message').textContent = 'יש! הצלחת!';
  announcements.say([`correct-${1 + round.index % 3}`, ...(q.type === 'word-form' ? [q.word.clip] : q.type === 'character' ? [q.character.clip] : q.type === 'clock' ? q.time.clips : q.type === 'read' ? [`he-${q.word.id}`] : q.targetClip ? [q.targetClip] : [])]);
  narrator.chime();
  feedback.classList.add('feedback-reveal');
  if (!q.actOut) next.focus({ preventScroll: q.type !== 'character' && q.type !== 'clock' && !(q.type === 'read' && q.word.scene) });
}

function nextQuestion() {
  if (!round?.resolved) return;
  if (lastQuestion()) {
    finishClassicRound();
    return;
  }
  round.index++;
  round.resolved = false;
  round.attempted = new Set();
  round.counted = new Set();
  delete round.actOutMoves;
  delete round.storyClue;
  delete round.letterClue;
  delete round.letterModelShown;
  checkpoint(true); render(); focusTitle();
  document.querySelector('.game-board')?.classList.add('step-enter');
  const q = current();
  announcements.say([q.prompt, ...(q.showModel ? ['letters-recognition-hint'] : []), ...(q.targetClip ? [q.targetClip] : [])]);
}

function finishClassicRound() {
  const mission = round.mission;
  const letters = mission === 'letters' && round.questions[0].type === 'letter' ? { language: round.letterLanguage, ids: round.letterIds } : null;
  const reward = finishScoredRound(round, drafts, round.key,
    (id, length) => awardRound(mission, round.helped.size, letters, id, length));
  if (!reward) return;
  progress = reward.progress;
  round.sticker = reward.sticker;
  if (mission === 'hebrew') readingPractice = finishReadingPractice(readingPractice, round.reading, round.questions.map(q => q.word));
  if (mission === 'characters') characterPractice = finishCharacterPractice(characterPractice, round.characterLevel, round.questions);
  if (letters) { recognitionChoice = null; recognitionPreview = null; }
  view = 'complete'; save(); render(); focusTitle(); revealWin('.reward-art');
  const nextReading = mission === 'hebrew' && nextReadingStage(round.reading, round.helped.size);
  const nextCharacter = mission === 'characters' && nextCharacterLevel(round.characterLevel, round.helped.size);
  announcements.say([completionClip(round.sticker), ...(nextReading || nextCharacter ? ['reading-next']
    : mission === 'hebrew' ? ['reading-more'] : [])]);
}

function completionClip(sticker) {
  return sticker ? 'complete' : progress.stickers.length === STICKERS.length ? 'complete-all' : 'correct-1';
}

function revealWin(selector) {
  document.querySelector(selector)?.classList.add('reward-reveal');
}

function openDialog(content) {
  refreshDashboard = null;
  closeOffline?.();
  closeOffline = null;
  stopStickerPlayback();
  if (!dialog.open) dialogOpener = document.activeElement;
  dialog.innerHTML = `<button class="dialog-close circle-button" aria-label="סגירה" data-dialog="close">${uiIcon('close')}</button>${companionStickers()}${content}`;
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
    <p class="parent-note">בהרפתקה הבאה יופעלו הגדרות התרגול שבחרתם. באנגלית מתחילים בהקשבה. תרגול קריאה וכתיבה מופיע במסלולים משלו.</p>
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
    read: () => ({progress,items:learner.items,picks:homeChoices(null),letters:CATALOG[settings.letterLanguage+'-letters']}),
    launch: pick => {
      if (!leaveForGuide()) {
        dialog.querySelector('#backup-actions').open = true;
        dialog.querySelector('#backup-panel').scrollIntoView({block:'start'});
        return;
      }
      closeDialog();
      startGuideActivity(pick.activity,true,pick);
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
    clockSchool?.updateProgress();
    numberController?.updateMotion?.();
    companionController?.update();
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
      try { gameStorage.removeItem(SHELF_KEY); gameStorage.removeItem(STUDIO_KEY); } catch { /* Preferences are optional. */ }
      try { for(const kind of Object.keys(playGames))gameStorage.removeItem(playKey(kind)); } catch { /* Browser storage can be unavailable. */ }
      try { clearTrialSaves(gameStorage); } catch { /* A blocked browser store cannot be cleared. */ }
      try { gameStorage.removeItem(STITCH_KEY); gameStorage.removeItem(PIKACHU_KEY); } catch { /* Storage may be unavailable. */ }
      if (album.linked) album.disconnect(); learner.reset(); drafts={};journeyDrafts={};numberDrafts={};numberRound=null;scienceDrafts={};picnicController?.destroy({discard:true});picnicController=null;picnic=cleanPicnic(null);picnicRound=null;delivery=cleanDelivery(null);deliveryRound=null;boatyard=cleanBoatyard(null);boatRound=null;dailyController?.destroy({discard:true});dailyController=null;daily=cleanDaily(null);dailyRound=null;theater=cleanTheater(null);theaterRound=null;awardedRounds=[];writingPractice={mode:'trace',drafts:{}}; progress = freshProgress(); readingPractice = sanitizeReadingPractice(null); characterPractice = sanitizeCharacterPractice(null); save(true); round = null; view = 'home'; render(); renderSettings(); };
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

function checkpoint(interacted = false){
  if (view === 'letters-lesson') letterPad?.flush();
  if (view === 'game' && round) {
    if (interacted) round.started = true;
    checkpointScoredRound(round, drafts, round.key, packRound, interacted);
  }
  if(view==='journey'&&journeyPlan)checkpointScoredRound(journeyPlan,journeyDrafts,journeyKey(journeyPlan),undefined,false);
  picnicController?.flush();
  dailyController?.flush();
  return save();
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
function describeDraft({ kind, path, value }) {
  if (kind === 'writing') {
    const subject = value.language === 'hebrew' ? 'עברית' : 'אנגלית';
    return { activity: { icon:'pencil', intro:'letters-writing-forms-'+value.language, he:[`כתיבה · ${subject} · ${letterFormName(value.language, value.form)}`] },
      reason: WRITING_STEPS[value.mode] };
  }
  let title, icon, length, intro;
  if (kind === 'classic') {
    const mission = MISSIONS[value.mission];
    const reading = value.mission === 'hebrew' && readingActivity(value.reading);
    title = value.questions[0].type === 'word-form' ? `מתאימות מילים · ${value.letterLanguage === 'english' ? 'אנגלית' : 'עברית'}` : reading ? reading.he[0] : mission.name;
    icon = reading ? reading.icon : mission.icon;
    intro = reading?.intro || CATALOG[value.mission+'-classic']?.intro;
    length = value.questions.length;
  } else if (kind === 'journey') {
    const journey = JOURNEYS[value.mode];
    const activity = Object.values(CATALOG).find(item => item.route.action === 'journey-start' && journeyKey(item.route) === journeyKey(value));
    title = activity?.he[0] || journey.title;
    intro = activity?.intro;
    icon = journey.icon;
    length = journeyLength(value);
  } else if (kind === 'play') {
    ({ title, icon } = playGames[path]);
    intro = CATALOG[path]?.intro;
    length = SESSION_LENGTH;
  } else if (kind === 'daily') {
    ({title,icon}=DAILY_PATHS[path]);
    intro=CATALOG.daily.intro;
    length = value.questions.length;
  } else if (kind === 'numbers') {
    ({ title, icon } = NUMBER_PATHS[value.path]);
    intro=CATALOG['numbers-'+value.path]?.intro;
    length = value.questions.length;
  } else if (kind === 'picnic') {
    ({ title, icon } = PICNIC_MISSIONS[path]);
    length = PICNIC.steps;
  } else if (kind === 'delivery') {
    ({ title, icon } = DELIVERY_MISSIONS[path]);
    length = DELIVERY.steps;
  } else if (kind === 'boatyard') {
    ({ title, icon } = BOATYARD_MISSIONS[path]);
    length = BOATYARD.steps;
  } else if (kind === 'theater') {
    ({ title, icon } = THEATER_SHOWS[path]);
    length = THEATER.steps;
  } else {
    const experiment = SCIENCE_EXPERIMENTS[path];
    title = experiment.title;
    icon = 'clock';
    length = experiment.steps.length;
  }
  return { length, step:value.index, activity: { he: [title], icon, intro:intro||CATALOG[kind+'-'+path]?.intro }, reason: `צַעַד ${value.index + 1} מִתּוֹךְ ${length}` };
}
function unfinished() {
  const playDrafts = Object.fromEntries(Object.entries(playGames).map(([id, game]) => [id, readPlay(gameStorage, game)]));
  const list = playedDrafts({ drafts, journeyDrafts, numberDrafts, scienceDrafts,
    picnicDrafts: picnic.drafts, deliveryDrafts: delivery.drafts, boatyardDrafts: boatyard.drafts, theaterDrafts: theater.drafts, writingDrafts: writingPractice.drafts, playDrafts });
  const task=availableDailyDraft(daily.drafts)?.draft;
  if(task && (task.index || task.resolved || task.state?.attempted?.length || task.state?.example || task.helped?.length)) {
    list.push({kind:'daily',path:task.path,value:task});
    list.sort((a,b)=>b.value.at-a.value.at);
  }
  return list;
}
function currentDraft() { return unfinished()[0]; }

function showExplorer(trigger) {
  stopStickerPlayback();
  narrator.stop();
  const entries=unfinished().map(draft=>({draft,...describeDraft(draft)}));
  openExplorer({
    trigger,entries,nikud:settings.nikud,
    launch:activity=>startGuideActivity(activity,true),resume:resumeDraft,
    listen(clip){narrator.enabled=true;return narrator.say(clip,{quietFailure:true});},
    silence(){narrator.stop();narrator.enabled=settings.sound;},
  });
}

function resumeDraft(draft){
  if (!draft) return;
  if (draft.kind === 'daily') { startDaily(draft.path);return; }
  if (draft.kind === 'writing') {
    const { language, form, mode, index } = draft.value;
    settings.letterLanguage = language;
    settings.letterWritingForm[language] = form;
    settings[writingPositionKey(form)][language] = index;
    writingPractice.mode = mode;
    letterDemo = { language, form, index, recorded: false };
    view = 'letters-lesson';
    narrator.stop(); save(); render(); focusTitle();
    return;
  }
  if (draft.kind === 'play') { openPlayRound(draft.path); return; }
  if (draft.kind === 'numbers') { startNumberRound(draft.value.path); return; }
  if (draft.kind === 'science') { startScience(draft.path); return; }
  if (draft.kind === 'picnic') { startPicnicRound(draft.path); return; }
  if (draft.kind === 'delivery') { startDeliveryRound(draft.path); return; }
  if (draft.kind === 'boatyard') { startBoatyard(draft.path); return; }
  if (draft.kind === 'theater') { startTheater(draft.path); return; }
  narrator.stop();
  if(draft.kind==='classic'){const restored=unpackRound(draft.value);if(!restored)return;round=restored;view='game';}
  else {journeyPlan=resumeJourney(draft.value);if(!journeyPlan)return;round=null;view='journey';}
  render();focusTitle();
  if (view === 'game' && current().type === 'word-form') {
    settings.letterLanguage = round.letterLanguage;
    if (!round.resolved) announcements.say(current().prompt);
  }
}
function restoreQuestionState(){
  if(!round)return;
  const q=current();
  for(const b of document.querySelectorAll('[data-action="tally"]')){
    if(round.counted.has(b.dataset.token)){b.classList.add('counted');b.setAttribute('aria-disabled','true');b.querySelector('.count-bubble').textContent=[...round.counted].indexOf(b.dataset.token)+1;}
  }
  if (q.director) {
    document.querySelector('.hint-button').hidden=true;
    document.querySelector('.next-button').hidden=!round.resolved;
    document.querySelector('#feedback').textContent = settings.nikud ? CLIPS[q.prompt].text : CLIPS[q.prompt].plain;
    return;
  }
  if (!round.resolved) {
    if (storyHintRound() && round.storyClue) paintStoryClue();
    if (round.letterClue) paintLetterClue(round.letterModelShown);
    return;
  }
  for(const b of document.querySelectorAll('.answer-button')){b.disabled=true;if(b.dataset.answer===q.answer)b.classList.add('correct');}
  document.querySelector('.hint-button').hidden=true;
  const next=document.querySelector('.next-button');next.hidden=false;if(lastQuestion())next.innerHTML=`למדבקה שלי ${uiIcon('arrow')}`;
  const feedback=document.querySelector('#feedback');feedback.classList.add('success');feedback.textContent='כָּל הַכָּבוֹד! הַצַּעַד הַזֶּה כְּבָר הֻשְׁלַם.';
  const clockLink=document.querySelector('[data-action="clock-learn"]');if(clockLink)clockLink.disabled=true;
}
function openNumberMenu() {
  checkpoint(); narrator.stop(); round = null; journeyPlan = null; numberRound = null;
  view = 'number-menu'; render(); focusTitle();
  announcements.say(numberClip('menu'));
}

function startNumberRound(path, pick) {
  if (!Object.hasOwn(NUMBER_PATHS, path)) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  const cap = Math.min(pick?.cap ?? settings.mathMax, settings.mathMax);
  numberRound = numberDrafts[path] || newNumberRound(path, cap, learner.items, Math.random, pick?.focus[0]);
  view = 'number-round'; render(); focusTitle();
  numberController.replay();
}

function openNumberWriting() {
  narrator.stop();
  view = 'number-writing'; render(); focusTitle();
  numberController.replay();
}

function renderNumberWriting() {
  app.innerHTML = `${header()}<main id="main" class="number-workshop"><div id="number-writing-root"></div></main>${footer()}`;
  numberController = mountNumberWriting(document.querySelector('#number-writing-root'), {
    nikud: settings.nikud,
    getItems: () => learner.items, motion: motionEnabled, speak: clips => announcements.say(clips),
    onPractice: number => {
      learner.record({ item: numberWritingKey(number), domain: 'math' }, 'practice', 'trace');
      revealWin('.number-writing-count');
    },
  });
}

function openNumberDictation() {
  narrator.stop();
  view = 'number-dictation'; render(); focusTitle();
  void numberController.start();
}

function renderNumberDictation() {
  app.innerHTML = `${header()}<main id="main" class="number-workshop"><div id="number-dictation-root"></div></main>${footer()}`;
  numberController = mountNumberDictation(document.querySelector('#number-dictation-root'), {
    nikud: settings.nikud,
    getItems: () => learner.items, speak: clips => announcements.say(clips),
    questionPicture,
    onPractice: number => learner.record({ item: numberDictationKey(number), domain: 'math' }, 'practice', 'dictation'),
  });
}

function openFruitCutting() {
  narrator.stop();
  view = 'fruit-cutting'; render(); focusTitle();
  numberController.replay();
}

function renderFruitCutting() {
  app.innerHTML = `${header()}<main id="main" class="number-workshop"><div id="fruit-root"></div></main>${footer()}`;
  numberController = mountFruitCutting(document.querySelector('#fruit-root'), {
    nikud: settings.nikud, speak: clips => announcements.say(clips),
  });
}

function openCompanion(id) {
  narrator.stop();
  view = id; render(); focusTitle();
  companionController.hop();
}

function renderCompanion() {
  app.innerHTML = `${header()}<main id="main" class="pikachu-page ${view}-match"><div id="${view}-root"></div></main>${footer()}`;
  companionController = mountPictureMatch(document.getElementById(`${view}-root`), {
    companion: view, storage: gameStorage,
    greet: companions.greet,
    nikud: () => settings.nikud, motion: () => settings.motion,
    sound: () => settings.sound,
  });
}

function openScienceMenu() {
  if (!isPracticeAvailable('science')) return;
  narrator.stop();
  checkpoint();
  round = null;
  view = 'science-menu'; render(); focusTitle();
  announcements.say(scienceClip('menu'));
}

function startScience(path, restart = false) {
  if (!isPracticeAvailable('science') || !Object.hasOwn(SCIENCE_EXPERIMENTS, path)) return;
  narrator.stop();
  sciencePath = path;
  if (restart || !scienceDrafts[path]) scienceDrafts[path] = { index: 0, actions: [], complete: false, at: Date.now() };
  save();
  view = 'science-round'; render(); focusTitle();
  scienceController.replay();
}

function renderScience() {
  app.innerHTML = `${header()}<main id="main" class="lab-page"><div id="science-root"></div></main>${footer()}`;
  scienceController = mountScience(document.querySelector('#science-root'), {
    path: sciencePath, saved: scienceDrafts[sciencePath], nikud: settings.nikud, motion: motionEnabled,
    speak: key => announcements.say(key),
    onSave: draft => { scienceDrafts[sciencePath] = draft; save(); },
    onFinish: () => revealWin('.lab-prompt'),
    onRestart: () => startScience(sciencePath, true),
  });
}

function openChapters() {
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  view = 'chapters'; render(); focusTitle();
}

function openPicnic() {
  checkpoint(); narrator.stop(); round = null; journeyPlan = null; picnicRound = null;
  view = 'picnic-map'; render(); focusTitle();
  if (!picnic.finished.length) announcements.say(PICNIC.intro);
}

function openDelivery() {
  checkpoint(); narrator.stop(); round = null; journeyPlan = null; deliveryRound = null;
  view = 'delivery-map'; render(); focusTitle();
  if (!delivery.finished.length) announcements.say(DELIVERY.intro);
  prepareDeliveryAudio();
}

function startDeliveryRound(path) {
  const bonus = path === 'pair';
  if (bonus ? !deliveryPairReady(learner.items) : !Object.hasOwn(DELIVERY_MISSIONS, path)) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  deliveryRound = bonus ? createDeliveryBonus(Math.random, learner.items) : cleanDeliveryRound(path, delivery.drafts[path]) || createDeliveryRound(path, learner.items);
  view = 'delivery-round'; render(); focusTitle();
  prepareDeliveryAudio();
}

function renderDeliveryRound() {
  app.innerHTML = header() + '<main id="main" class="picnic-page picnic-play delivery-page delivery-play"></main>' + footer();
  deliveryController = mountDeliveryRound(app.querySelector('#main'), {
    round: deliveryRound, nikud: settings.nikud, motion: motionEnabled,
    play: (keys, manual) => manual ? clockSpeak(keys) : announcements.say(keys), focusTitle,
    onSave: draft => {
      if (draft.path === 'pair') return;
      checkpointScoredRound(draft, delivery.drafts, draft.path, packDeliveryRound); save();
    },
    onSuccess: draft => {
      const { mode, ...evidence } = deliveryEvidence(draft);
      learner.record(evidence, draft.helped.includes(draft.index) ? 'helped' : 'independent', mode);
      narrator.chime();
    },
    onComplete: draft => {
      if (draft.path === 'pair') { openDelivery(); return; }
      const result = finishScoredRound(draft, delivery.drafts, draft.path,
        (id, length) => awardRound('english', draft.helped.length, null, id, length));
      if (!result) return;
      const newlyFinished = !delivery.finished.includes(draft.path);
      if (newlyFinished) delivery.finished.push(draft.path);
      progress = result.progress; deliverySticker = result.sticker;
      view = 'delivery-complete'; save(); render(); focusTitle();
      revealWin('.picnic-sticker');
      const chapterReady = newlyFinished && delivery.finished.length === Object.keys(DELIVERY_MISSIONS).length;
      announcements.say([completionClip(deliverySticker), ...(chapterReady ? ['delivery-finish'] : [])]);
    },
  });
  deliveryController.start();
}

function openBoatyard() {
  if (!isChapterAvailable('boatyard')) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null; boatRound = null;
  view = 'boatyard-map'; render(); focusTitle();
  if (!boatyard.finished.length) announcements.say(BOATYARD.intro);
  prepareBoatyardAudio();
}

function startBoatyard(path) {
  if (!isChapterAvailable('boatyard') || !Object.hasOwn(BOATYARD_MISSIONS, path)) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  boatRound = cleanBoatyardRound(path, boatyard.drafts[path]) || boatyardRound(path);
  view = 'boatyard-round'; render(); focusTitle();
  announcements.say(boatyardPrompt(boatRound));
  prepareBoatyardAudio();
}

function renderBoatyardRound() {
  app.innerHTML = header() + '<main id="main" class="picnic-page picnic-play yard-page"></main>' + footer();
  boatController = mountBoatyardRound(app.querySelector('#main'), {
    round: boatRound, nikud: settings.nikud, motion: motionEnabled, focusTitle,
    play: (keys, manual) => manual ? clockSpeak(keys) : announcements.say(keys),
    onSave: draft => { checkpointScoredRound(draft, boatyard.drafts, draft.path, packBoatyardRound); save(); },
    onComplete: draft => {
      const result = finishScoredRound(draft, boatyard.drafts, draft.path,
        // The album uses its existing measurement category for these experiments.
        (id, length) => awardRound('math', 0, null, id, length));
      if (!result) return;
      if (!boatyard.finished.includes(draft.path)) boatyard.finished.push(draft.path);
      progress = result.progress; boatSticker = result.sticker;
      view = 'boatyard-complete'; save(); render(); focusTitle();
      revealWin('.picnic-sticker');
      announcements.say(completionClip(boatSticker));
    },
  });
}

function openTheater() {
  if (!isChapterAvailable('theater')) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null; theaterRound = null;
  view = 'theater-map'; render(); focusTitle();
  prepareTheaterAudio('map');
  if (!theater.finished.length) announcements.say(THEATER.intro);
}

function startTheater(path) {
  if (!isChapterAvailable('theater') || !Object.hasOwn(THEATER_SHOWS, path)) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  theaterRound = cleanTheaterRound(path, theater.drafts[path]);
  if (!theaterRound) {
    theaterRound = createTheaterRound(path);
    checkpointScoredRound(theaterRound, theater.drafts, path, packTheaterRound);
    save();
  }
  view = 'theater-round'; prepareTheaterAudio(path); render(); focusTitle();
}

function openTheaterStudio() {
  if (!isChapterAvailable('theater')) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  view = 'theater-studio'; prepareTheaterAudio('studio'); render(); focusTitle();
}

function renderTheater() {
  app.innerHTML = header() + '<main id="main" class="picnic-page picnic-play theater-page"></main>' + footer();
  const root = app.querySelector('#main');
  const options = { nikud: settings.nikud, motion: motionEnabled, focusTitle,
    play: (keys, manual) => manual ? clockSpeak(keys) : announcements.say(keys) };
  if (view === 'theater-studio') {
    theaterController = mountTheaterStudio(root, { ...options, studio: theater.studio, items: learner.items, onSave: save });
  } else {
    theaterController = mountTheaterRound(root, {
      ...options, round: theaterRound,
      onSave: draft => { checkpointScoredRound(draft, theater.drafts, draft.path, packTheaterRound); save(); },
      onSuccess: draft => {
        const evidence = theaterEvidence(draft);
        if (evidence) learner.record(evidence, draft.helped.includes(draft.index) ? 'helped' : 'independent');
        narrator.chime();
      },
      onFinish: draft => {
        const result = finishScoredRound(draft, theater.drafts, draft.path,
          (id, length) => awardRound(THEATER_SHOWS[draft.path].domain, draft.helped.length, null, id, length));
        if (!result) return;
        if (!theater.finished.includes(draft.path)) theater.finished.push(draft.path);
        progress = result.progress; theaterSticker = result.sticker;
        view = 'theater-complete'; save(); render(); focusTitle();
        revealWin('.picnic-sticker'); announcements.say(completionClip(theaterSticker));
      },
    });
  }
  theaterController.start();
}

function startDaily(path) {
  if (!Object.hasOwn(DAILY_PATHS, path) || !isPracticeAvailable(path)) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  const saved = availableDailyDraft(daily.drafts);
  // Leave an existing hidden round in the original slot for a future release.
  dailyDraftKey = saved?.key ?? (daily.drafts.today ? path : 'today');
  dailyRound = cleanDailyRound(saved?.draft);
  if (!dailyRound) {
    dailyRound = createDailyRound(path, learner.items, daily.recent);
    checkpointScoredRound(dailyRound, daily.drafts, dailyDraftKey);
    save();
  }
  view = 'daily-round'; render(); focusTitle();
  prepareDailyAudio(dailyRound);
}

function renderDailyRound() {
  const key = dailyDraftKey;
  app.innerHTML = header() + '<main id="main" class="picnic-page picnic-play daily-page"></main>' + footer();
  dailyController = mountDaily(app.querySelector('#main'), {
    round: dailyRound, nikud: settings.nikud, motion: motionEnabled, focusTitle,
    play: (keys, manual) => manual ? clockSpeak(keys) : announcements.say(keys),
    onSave: draft => { checkpointScoredRound(draft, daily.drafts, key); save(); },
    onSuccess: draft => {
      learner.record(dailyEvidence(draft), draft.helped.includes(draft.index) ? 'helped' : 'independent');
      narrator.chime();
    },
    onFinish: draft => {
      const result = finishScoredRound(draft, daily.drafts, key,
        (id, length) => awardRound(draft.path, draft.helped.length, null, id, length));
      if (!result) return;
      finishDailyMemory(daily, draft);
      progress = result.progress; dailySticker = result.sticker;
      view = 'daily-complete'; save(); render(); focusTitle();
      revealWin('.picnic-sticker');
      announcements.say(completionClip(dailySticker));
    },
  });
  dailyController.start();
}

function startPicnicRound(path) {
  if (!Object.hasOwn(AVAILABLE_PICNIC_MISSIONS, path)) return;
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  picnicRound = cleanPicnicRound(path, picnic.drafts[path]) || createPicnicRound(path, settings.mathMax);
  view = 'picnic-round'; render(); focusTitle();
  if (!picnicRound.resolved) announcements.say(picnicPrompt(picnicRound));
}

function renderPicnicRound() {
  app.innerHTML = header() + '<main id="main" class="picnic-page picnic-play"></main>' + footer();
  const { domain } = PICNIC_MISSIONS[picnicRound.path];
  picnicController = mountPicnicRound(app.querySelector('#main'), {
    round: picnicRound, nikud: settings.nikud, motion: motionEnabled,
    speak: keys => announcements.say(keys), replay: clockSpeak, focusTitle,
    onSave: draft => { checkpointScoredRound(draft, picnic.drafts, draft.path, packPicnicRound); save(); },
    onSuccess: draft => {
      learner.record({ item: picnicItem(draft), domain, eventId: `picnic:${draft.id}:${draft.index}` },
        draft.helped.includes(draft.index) ? 'helped' : 'independent');
      narrator.chime();
    },
    onComplete: draft => {
      const result = finishScoredRound(draft, picnic.drafts, draft.path,
        (id, length) => awardRound(domain, draft.helped.length, null, id, length));
      if (!result) return;
      const newlyFinished = !picnic.finished.includes(draft.path);
      if (newlyFinished) picnic.finished.push(draft.path);
      progress = result.progress; picnicSticker = result.sticker;
      view = 'picnic-complete'; save(); render(); focusTitle();
      revealWin('.picnic-sticker');
      const picnicReady = newlyFinished && isPicnicReady(picnic.finished);
      announcements.say([completionClip(picnicSticker), ...(picnicReady ? ['picnic-finish'] : [])]);
    },
  });
}

function renderNumberRound() {
  app.innerHTML = `${header()}<main id="main" class="number-workshop"><div id="number-root"></div></main>${footer()}`;
  const active = numberRound;
  numberController = mountNumberRound(document.querySelector('#number-root'), {
    round: active, nikud: settings.nikud, motion: motionEnabled, speak: clips => announcements.say(clips),
    audioEnabled: () => settings.sound, stopSpeaking: () => narrator.stop(),
    onSave: (draft, interacted) => { checkpointScoredRound(draft, numberDrafts, draft.path, undefined, interacted); save(); },
    onObservation: (item, kind, index) => learner.record({ item, domain: 'math', eventId: `${active.id}:${kind === 'seen' ? 'seen:' : ''}${index}` }, kind),
    onSuccess: () => narrator.chime(),
    onComplete: draft => {
      const result = finishScoredRound(draft, numberDrafts, draft.path,
        (id, length) => awardRound('math', draft.helped.length, null, id, length));
      if (!result) return;
      progress = result.progress; numberSticker = result.sticker;
      view = 'number-complete'; save(); render(); focusTitle();
      revealWin('.journey-complete-art'); announcements.say(completionClip(numberSticker));
    },
  });
}

function openLearningHub(subject) {
  checkpoint(); narrator.stop(); round = null; journeyPlan = null;
  hub = subject === 'english' ? 'english' : 'hebrew';
  view = 'learning-hub'; render(); focusTitle();
  announcements.say('choose-activity');
}
function journeyKey({mode,level,challenge}) { return `${mode}:${level}${challenge ? ':challenge' : ''}`; }
function journeyChoice(item, tag = '') {
  const { route, he: [label, description], icon } = item;
  const { mode, level } = route;
  const saved = journeyDrafts[journeyKey(route)];
  return `<button class="learning-path-card" ${activityButton(route)}><span class="learning-path-art" aria-hidden="true" ${mode === 'workshop' ? `data-stage="${level}"` : ''}>${art(icon)}</span>${tag?`<small class="learning-path-tag">${tag}</small>`:''}<h3>${label}</h3><p>${description}</p>${playedJourney(saved) ? `<strong>מַמְשִׁיכוֹת מִצַּעַד ${saved.index+1} ${uiIcon('arrow')}</strong><progress class="orbit-only resume-progress" aria-label="התקדמות" value="${saved.index}" max="${journeyLength(saved)}"></progress>` : ''}</button>`;
}
function renderLearningHub(){
  const filters = [['all', 'הַכֹּל']];
  function group(id, label, title, cards, extra = '') {
    filters.push([id, label]);
    return `<section class="learning-group" data-group="${id}"><h2 class="learning-group-title">${title}</h2><div class="learning-paths">${cards}</div>${extra}</section>`;
  }
  const card = ({route, he: [title, description], icon}) => `<button class="learning-path-card" ${activityButton(route)}><span class="learning-path-art">${art(icon)}</span><h3>${title}</h3><p>${description}</p></button>`;
  const shelf = id => inGroup(id).map(item => journeyChoice(item)).join('');
  const hebrew = hub === 'hebrew';
  let sections;
  if (hebrew) {
    const reading = card({ route: { action: 'garden' }, he: ['כָּל שְׁלָבֵי הַקְּרִיאָה', 'מִמִּלִּים קְצָרוֹת וְעַד מִשְׁפָּטִים.'], icon: 'flower' })
      + card(LITTLE_STORIES) + card(readingActivity('captions')) + card(CATALOG.detective);
    sections = group('reading', 'קְרִיאָה', 'קוֹרְאוֹת וּמְשַׂחֲקוֹת', reading)
      + group('workshop', 'סַדְנָה', 'סַדְנַת הַמִּלִּים', shelf('workshop'))
      + group('stories', 'סִפּוּרִים', 'סִפּוּרִים שֶׁמְּשַׂחֲקִים', shelf('stories'));
  } else {
    const listening = journeyChoice(CATALOG['english-listening']) + card(CATALOG['english-classic']) + card(CATALOG.verbs);
    const pair = (id, noun) => journeyChoice(CATALOG[id], englishPairsReady(learner.items, noun) ? 'מוּכָנָה לַצַּעַד הַבָּא' : '');
    const pairs = pair('english-pairs', 'ball') + pair('english-cars', 'car');
    const sounds = journeyChoice(CATALOG['english-sounds']) + journeyChoice(CATALOG['english-blend']);
    const matches = suffix => ['word-pictures', 'picture-words'].map(level => journeyChoice(CATALOG['english-' + level + suffix])).join('');
    const matching = matches('');
    const harder = '<details class="english-challenge"><summary>אֶתְגָּר · מִלִּים וּמִשְׁפָּטִים</summary><div class="learning-paths">' + matches('-challenge') + '</div></details>';
    sections = group('listening', 'הַקְשָׁבָה', 'מַתְחִילוֹת בְּהַקְשָׁבָה', listening) + group('matching', 'תְּמוּנוֹת', 'מִלִּים וּתְמוּנוֹת', matching, harder)
      + group('pairs', 'זוּגוֹת', 'שְׁתֵּי מִלִּים בְּיַחַד', pairs) + group('sounds', 'צְלִילִים', 'צְלִילִים וּקְרִיאָה', sounds);
  }
  const picker = `<div class="hub-filters orbit-only" role="group" aria-label="סינון לפי נושא">
    ${filters.map(([id, label]) => `<button type="button" data-action="filter-hub" data-filter="${id}" aria-pressed="${id === 'all'}">${label}</button>`).join('')}
  </div>`;
  app.innerHTML = `${header()}<main id="main" class="learning-hub" data-hub="${hub}"><button class="text-button back-button" data-action="home">${uiIcon('home')} לְבֵית הַחֲבֵרִים</button><section class="learning-hub-heading"><h1 tabindex="-1">${hebrew ? 'עִבְרִית' : 'מִפְרַץ הָאַנְגְּלִית'}</h1>${pup(hebrew ? 'luli' : 'bobi')}</section>${picker}${sections}</main>${footer()}`;
}
function startJourney(mode,level,challenge=false,pick){
  if(!JOURNEYS[mode])return;checkpoint();narrator.stop();round=null;
  const key = journeyKey({mode,level,challenge});
  journeyPlan = resumeJourney(journeyDrafts[key]) || newJourney(mode, level, learner.items, {
    mathMax: settings.mathMax, challenge, focus: pick?.focus, color: pick?.color,
  });
  view='journey';checkpoint();render();focusTitle();
  if(mode!=='stories'||adventurePhase(journeyPlan.index, journeyLength(journeyPlan))==='warmup')journeyController.replay(false, journeyPlan.index === 0);
}
function renderJourney(){
  app.innerHTML=`${header()}<main id="main" class="journey-page"><div id="journey-root"></div></main>${footer()}`;
  journeyController=mountJourney(document.querySelector('#journey-root'),{plan:journeyPlan,nikud:settings.nikud,speak:(keys,explicit=false)=>explicit?clockSpeak(keys):announcements.say(keys),
    playInstrument:id=>narrator.playInstrument(id),
    onSave:plan=>{checkpointScoredRound(plan,journeyDrafts,journeyKey(plan),undefined,false);save();},
    onObservation:(info,kind)=>learner.record({...info,eventId:`${journeyPlan.id}:${info.exposure?'seen:':''}${journeyPlan.index}`},kind),
    onHome:()=>{checkpoint();view='home';journeyPlan=null;render();focusTitle();},
    onComplete:plan=>{
      const result=finishScoredRound(plan,journeyDrafts,journeyKey(plan),
        (id,length)=>awardRound(JOURNEYS[plan.mode].domain,plan.helped.length,null,id,length),
        journeyLength(plan),plan.state.resolved);
      if(!result)return;
      progress=result.progress;plan.sticker=result.sticker;view='journey-complete';save();render();focusTitle();revealWin('.journey-complete-art');announcements.say(plan.sticker ? 'complete' : 'complete-all');
    }
  });
}
function heardWords(plan) {
  if (plan?.mode !== 'english' || plan.level !== 'single') return [];
  return [...new Set(journeyQuestions(plan).filter(q=>q.kind==='single' && ENGLISH_PICTURES.byId.get(q.target.id)?.kind==='word').map(q=>q.target.id))].slice(0,2);
}

function readingInvitation(plan) {
  const ids = heardWords(plan);
  if (!ids.length) return '';
  const resume = journeyDrafts['english:picture-words'];
  return hebrewText(`<button class="reading-invitation" data-action="read-heard">
    <span aria-hidden="true">${resume ? art('book') : ids.map(learningPicture).join('')}</span>
    ${resume ? 'נַמְשִׁיךְ לִקְרֹא בְּאַנְגְּלִית?' : 'נִקְרָא גַּם אֶת הַמִּלִּים שֶׁשָּׁמַעְנוּ?'}
    ${uiIcon('arrow')}</button>`,settings.nikud);
}

function renderJourneyComplete(){
  const plan=journeyPlan;
  app.innerHTML=`${header()}<main id="main" class="journey-complete"><div class="journey-complete-art">${pup('luli')}${rewardSticker(plan?.sticker, 'star', 'reward-inline')}</div><h1 tabindex="-1">כָּל הַכָּבוֹד! עוֹד הַרְפַּתְקָה שְׁלֵמָה!</h1><p>${plan?.sticker ? 'מַדְבֵּקָה חֲדָשָׁה הִצְטָרְפָה לָאַלְבּוֹם.' : 'הַהַרְפַּתְקָה נִשְׁמְרָה.'}</p>${readingInvitation(plan)}<div class="journey-controls"><button class="primary-button" data-action="park">לַפָּארְק שֶׁלִּי ${uiIcon('arrow')}</button><button class="secondary-button" data-action="learning-hub" data-hub="${plan?JOURNEYS[plan.mode].domain:'hebrew'}">עוֹד גִּלּוּי קָטָן</button><button class="text-button" data-action="home">לְבֵית הַחֲבֵרִים</button></div></main>${footer()}`;
}
function renderPark(){
  app.innerHTML=`${header()}<main id="main" class="park-page"><div id="park-root"></div></main>${footer()}`;
  parkController=mountPark(document.querySelector('#park-root'),{learner,nikud:settings.nikud,stickers:()=>progress.stickers,name:ARIEL.name,speak:(keys,options)=>announcements.say(keys,options),onHome:()=>{view='home';render();focusTitle();}});
}


// Menu taps and public guide links use the same actions. A URL only supplies
// a catalog ID. Its route and every parameter come from local game content.
function followRoute({ action, kind, mission, level, mode, path, challenge, form, area, game }, pick) {
  switch (action) {
    case 'mission': startMission(mission); break;
    case 'mission-direct': startMission(mission, true); break;
    case 'reading-level': startReadingLevel(level, pick); break;
    case 'journey-start': startJourney(mode, level, challenge, pick); break;
    case 'daily-start': startDaily(path ?? availableDailyDraft(daily.drafts)?.draft.path ?? dailySuggestion(learner.items, daily.finished, progress)); break;
    case 'picnic-start': startPicnicRound(path); break;
    case 'delivery-start': startDeliveryRound(path); break;
    case 'play-lab': openPlayRound(kind); break;
    case 'number-start': startNumberRound(path, pick); break;
    case 'number-write': openNumberWriting(); break;
    case 'number-dictation': openNumberDictation(); break;
    case 'fruit-cutting': openFruitCutting(); break;
    case 'letter-practice': startMission('letters', true); break;
    case 'word-form-start': startMission('letters', true, 'words'); break;
    case 'letter-form': if (WRITING_FORMS.includes(form)) openLetterLesson(form); break;
    case 'pikachu':
    case 'stitch': openCompanion(action); break;
    case 'studio':
      checkpoint(); narrator.stop(); round=null; journeyPlan=null;
      view='studio'; render(); focusTitle(); break;
    case 'park': checkpoint(); round = null; journeyPlan = null; view = 'park'; render(); focusTitle(); break;
    case 'album':
      albumFilter = 'all';
      albumPageIndex = null;
      if (view === 'game') leaveTo('album');
      else { narrator.stop(); view = 'album'; render(); focusTitle(); announcements.say('stickers'); }
      break;
    case 'trial':
      narrator.stop();
      Object.assign(trialRoute, { area: area || null, game: game || null });
      view = 'trial'; render(); focusTitle();
      void trialController.replay();
      break;
    default: return false;
  }
  return true;
}

let gameGuide, linkedView, linkedId;
const pageUrl = () => location.pathname + location.search;

function openGuide(trigger, restore = false) {
  stopStickerPlayback();
  narrator.stop();
  gameGuide ??= createGuide({
    launch: (item, pick) => launchGuideActivity(item, true, pick),
    dismiss() {
      if (history.state?.puppyGuide) history.back();
      else gameGuide.close();
    },
    listen(clip) {
      // An explicit preview can play once on a muted device.
      narrator.enabled = true;
      return narrator.say(clip, { quietFailure: true });
    },
    silence() {
      narrator.stop();
      narrator.enabled = settings.sound;
      companions.stop();
    },
  });
  if (!restore) {
    const from = history.state?.puppyPlay || null;
    history.pushState({ puppyGuide: true, from }, '', pageUrl() + '#guide');
  }
  const recommendation = homeSuggestion();
  gameGuide.open(trigger, {
    pick: recommendation.activity, recommendation,
    full: progress.stickers.length >= STICKERS.length,
    nikud: settings.nikud,
    confirm: !['home', 'album', 'chapters', 'picnic-map', 'delivery-map', 'learning-hub', 'reading-levels',
      'letters-menu', 'letters-writing', 'letters-recognition', 'characters-menu', 'number-menu'].includes(view),
  }, restore);
}

function leaveForGuide() {
  stopStickerPlayback();
  narrator.stop();
  if (view !== 'home' && !checkpoint()) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    return false;
  }
  journeyPlan = round = recognitionChoice = recognitionPreview = null;
  view = 'home';
  return true;
}

function launchGuideActivity(item, push, pick) {
  if (!leaveForGuide()) return;
  startGuideActivity(item,push,pick);
}

function startGuideActivity(item,push,pick) {
  if (push) history.pushState({ puppyPlay: item.id }, '', pageUrl() + '#play/' + item.id);
  linkedView = null;
  if (item.route.language) settings.letterLanguage = item.route.language;
  followRoute(item.route, pick);
  linkedView = view;
  linkedId = item.id;
}

// Back from a guide launch restores its filters and scroll position. Back
// from a peek at the guide simply uncovers the original, still-mounted game.
// Keep search text, draft IDs, progress and invitation credentials out of history.
function openPublicLink() {
  const target = linkedActivity(location.hash);
  if (location.hash !== '#guide' && !target) return;
  // Reloading a link should not append an extra history entry each time.
  if (target && history.state?.puppyPlay === target.id) return launchGuideActivity(target, false);
  if (location.hash === '#guide' && history.state?.puppyGuide) return openGuide(app.querySelector('[data-action="guide"]'), true);
  history.replaceState(null, '', pageUrl());
  if (target) launchGuideActivity(target, true);
  else openGuide(app.querySelector('[data-action="guide"]'));
}
window.addEventListener('popstate', event => {
  if (dialog.open) closeDialog();
  if (gameGuide?.visible) {
    gameGuide.close();
    if (!event.state?.puppyPlay || event.state.puppyPlay === linkedId) return;
  }
  if (event.state?.puppyGuide && location.hash === '#guide') {
    if (linkedId && linkedId !== event.state.from) {
      if (!leaveForGuide()) return;
      linkedView = linkedId = null;
      render();
      focusTitle();
    }
    openGuide(app.querySelector('[data-action="guide"]'), true);
  } else if (event.state?.puppyPlay && linkedActivity(location.hash)?.id === event.state.puppyPlay) {
    launchGuideActivity(CATALOG[event.state.puppyPlay], false);
  } else if (linkedView && !location.hash && leaveForGuide()) {
    linkedView = linkedId = null;
    render();
    focusTitle();
  }
});

app.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    if (view === 'home' && !dialog.open && announcements.welcomePending && audioStatus !== 'speaking') void announcements.say('welcome');
    return;
  }
  if (button.disabled) return;
  const { journey, challenge } = button.dataset;
  if (followRoute({ ...button.dataset, mode: journey, challenge: challenge === 'true' })) return;
  switch (button.dataset.action) {
    case 'appearance': changeAppearance(button); break;
    case 'layout': setLayout(button); break;
    case 'home': leaveTo('home'); break;
    case 'guide': openGuide(button); break;
    case 'filter-hub': {
      const filter = button.dataset.filter;
      for (const option of app.querySelectorAll('[data-filter]')) option.setAttribute('aria-pressed', String(option === button));
      for (const group of app.querySelectorAll('.learning-group')) {
        group.classList.toggle('filtered-out', filter !== 'all' && group.dataset.group !== filter);
      }
      break;
    }
    case 'learning-hub': openLearningHub(button.dataset.hub); break;
    case 'number-menu': openNumberMenu(); break;
    case 'science-menu': openScienceMenu(); break;
    case 'science-start': startScience(button.dataset.path, scienceDrafts[button.dataset.path]?.complete); break;
    case 'chapters': openChapters(); break;
    case 'picnic': openPicnic(); break;
    case 'delivery': openDelivery(); break;
    case 'delivery-bonus': startDeliveryRound('pair'); break;
    case 'boatyard': openBoatyard(); break;
    case 'boatyard-start': startBoatyard(button.dataset.path); break;
    case 'theater': openTheater(); break;
    case 'theater-start': startTheater(button.dataset.path); break;
    case 'theater-studio': openTheaterStudio(); break;
    case 'garden': openReadingLevels(); break;
    case 'direct-story': {
      const old = document.querySelector('.director-scene .scene-movable');
      if (!round || !directStory(round.questions,round.index,button.dataset.word)) break;
      if (!round.resolved) learner.record({...questionLearning(current()),eventId:`${round.id}:${round.index}`},'practice');
      round.resolved = true;
      narrator.stop(); checkpoint(); render();
      if (motionEnabled()) animateDirectorMove(old,document.querySelector('.director-scene .scene-movable'));
      document.querySelector('[data-word="'+button.dataset.word+'"]')?.focus({preventScroll:true});
      break;
    }
    case 'backpack':
    case 'surprise': showExplorer(button); break;
    case 'resume': resumeDraft(currentDraft()); break;
    case 'home-sample': void listenToPick(button); break;
    case 'read-heard':
      if (view === 'journey-complete' && heardWords(journeyPlan).length) {
        startJourney('english','picture-words',false,{ focus:heardWords(journeyPlan) });
      }
      break;
    case 'practice-start': launchPick(homePicks[0]); break;
    case 'practice-choices': openPicks(button); break;
    case 'writing-step': if(Object.hasOwn(WRITING_STEPS,button.dataset.step)){writingPractice.mode=button.dataset.step;letterDemo.recorded=false;save();render();if(writingPractice.mode!=='trace')announcements.say(writingPractice.mode==='paper'?'journey-paper':writingPractice.mode==='copy'?'journey-copy-letters':'journey-memory-letters');}break;
    case 'name-letter': selectLetter(Number(button.dataset.index));break;
    case 'train-ride':
      travel.clear();
      anotherRide(button,narrator);
      break;
    case 'flight-crew':
      travel.clear();
      openFlightCrew(button, settings.nikud, narrator);
      break;
    case 'flight-replay':
      travel.clear();
      replayLanding(button, narrator);
      break;
    case 'builder-crew':
      travel.clear();
      openCrew(button, settings.nikud, narrator);
      break;
    case 'sticker-play':
      travel.clear();
      stickerStage.open(button, progress.stickers, settings);
      break;
    case 'album-page': turnAlbumPage(Number(button.dataset.page)); break;
    case 'album-latest': albumFilter = 'all'; turnAlbumPage(null); break;
    case 'shelf': selectShelf(button.dataset.filter); break;
    case 'reading-levels': if (view === 'game') leaveTo('reading-levels'); else openReadingLevels(); break;
    case 'reading-stage-sound': if (Object.hasOwn(READING_LEVELS, button.dataset.level)) clockSpeak(READING_LEVELS[button.dataset.level].clip); break;
    case 'characters-menu': if (view === 'game') leaveTo('characters-menu'); else openCharacters(); break;
    case 'character-collection': if (Object.hasOwn(CHARACTER_COLLECTIONS, button.dataset.collection)) { Object.assign(settings, selectCharacterLevel(settings, settings.characterCollectionLevels[button.dataset.collection])); save(); render(); document.querySelector(`[data-action="character-collection"][data-collection="${button.dataset.collection}"]`)?.focus({ preventScroll: true }); announcements.say(characterMenuClip()); } break;
    case 'character-mode': if (Object.hasOwn(CHARACTER_MODES, button.dataset.mode)) { settings.characterMode = button.dataset.mode; save(); render(); document.querySelector(`[data-action="character-mode"][data-mode="${settings.characterMode}"]`)?.focus({ preventScroll: true }); announcements.say(settings.characterMode === 'mixed' ? 'characters-intro' : `characters-${settings.characterMode}`); } break;
    case 'character-level': if (Object.hasOwn(CHARACTER_LEVELS, button.dataset.level)) { Object.assign(settings, selectCharacterLevel(settings, button.dataset.level)); save(); render(); document.querySelector(`[data-action="character-level"][data-level="${settings.characterLevel}"]`)?.focus({ preventScroll: true }); announcements.say(CHARACTER_LEVELS[settings.characterLevel].clip); } break;
    case 'character-start': startMission('characters', true); break;
    case 'character-sound': { const character = CHARACTERS.find(c => c.id === button.dataset.character); if (character) clockSpeak(character.clip); break; }
    case 'character-advance': if (Object.hasOwn(CHARACTER_LEVELS, button.dataset.level)) { Object.assign(settings, selectCharacterLevel(settings, button.dataset.level)); settings.characterMode = round.characterMode; save(); startMission('characters', true); } break;
    case 'character-repeat': Object.assign(settings, selectCharacterLevel(settings, round.characterLevel)); settings.characterMode = round.characterMode; save(); startMission('characters', true); break;
    case 'welcome': welcome(); break;
    case 'replay': replay(); break;
    case 'read-prompt':
      if (!round.resolved) { round.helped.add(round.index); checkpoint(true); }
      clockSpeak(button.dataset.clip);
      break;
    case 'listen-word': if (!settings.sound) { settings.sound = true; narrator.enabled = true; save(); renderSoundButton(); } announcements.say(current().targetClip); break;
    case 'clock-practice':
      if (CLOCK_ACTIVITIES_ENABLED) {
        if (clockReturn && round) { view = 'game'; render(); focusTitle(); replay(); }
        else startMission('clock', true);
      }
      break;
    case 'clock-learn': if (round && !round.resolved) openClockLesson(true); break;
    case 'clock-option-audio': if (CLOCK_ACTIVITIES_ENABLED) clockSpeak(button.dataset.clips.split(' ')); break;
    case 'letters-menu': if (view === 'game') leaveTo('letters-menu'); else openLetterMenu(); break;
    case 'letter-mode': openLetterMode(button.dataset.mode); break;
    case 'letter-language': if (Object.hasOwn(LETTERS, button.dataset.language)) { settings.letterLanguage = button.dataset.language; recognitionChoice = null; save(); if (view === 'letters-lesson') openLetterLesson(); else { render(); announcements.say(view === 'letters-writing' ? `letters-writing-forms-${settings.letterLanguage}` : view === 'letters-recognition' ? 'letters-recognition' : 'letters-paths-words'); } } break;
    case 'letter-select': selectLetter(Number(button.dataset.index)); break;
    case 'letter-previous': selectLetter(letterDemo.index - 1); break;
    case 'letter-next': selectLetter(letterDemo.index + 1); break;
    case 'letter-example': if(CLIPS[button.dataset.clip]) clockSpeak(button.dataset.clip); break;
    case 'write-word': if (view === 'letters-lesson') openWritingWord(button.dataset.word); break;
    case 'letter-sound': clockSpeak(demoLetter().clip); break;
    case 'letter-demo': letterPad.demo(); announcements.say('letters-demo'); break;
    case 'letter-step': letterPad.step(); break;
    case 'letter-reset': letterPad.reset(); announcements.say('letters-trace'); break;
    case 'letter-recognition-auto': recognitionChoice = null; render(); focusTitle(); break;
    case 'letter-recognition-next': settings.letterLanguage = round.letterLanguage; recognitionChoice = null; startMission('letters', true); break;
    case 'letter-recognition-repeat': settings.letterLanguage = round.letterLanguage; recognitionChoice = [...round.letterIds]; startMission('letters', true); break;
    case 'letter-writing-continue': { const letter = nextWriting(letterDemo.language, letterDemo.form, letterDemo.index + 1, letterDemo.index); selectLetter(LETTERS[letterDemo.language].indexOf(letter)); break; }
    case 'hint': hint(); break;
    case 'answer': answer(button); break;
    case 'tally': tally(button); break;
    case 'next': nextQuestion(); break;
    case 'parents': parentGate(); break;
    case 'sound':
      stopStickerPlayback();
      settings.sound = !settings.sound; narrator.stop(); narrator.enabled = settings.sound; save(); renderSoundButton();
      if (companionController) companionController.updateSound();
      else if (settings.sound) replay();
      break;
    case 'break': checkpoint(); narrator.stop(); round = null; view = 'home'; render(); focusTitle(); announcements.say('break'); break;
  }
});

document.addEventListener('click', event => {
  const sticker = event.target.closest('button[data-companion]');
  if (sticker) {
    stickerPlayer.stop();
    companions.greet(sticker.dataset.companion, sticker);
  }
});

app.addEventListener('change', event => {
  if (event.target.matches('select[data-shelf-theme]')) selectShelf(event.target.value);
  if (event.target.matches('select[data-album-page]')) turnAlbumPage(Number(event.target.value));
});

dialog.addEventListener('click', event => { if (event.target === dialog && event.offsetX >= 0 && event.offsetX <= dialog.clientWidth && event.offsetY >= 0 && event.offsetY <= dialog.clientHeight) return; if (event.target === dialog) closeDialog(); });
dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopStickerPlayback(); picnicController?.flush(); dailyController?.flush(); narrator.stop(); } else { void album.flush();void learner.flush(); startOpeningWelcome(); } });
window.addEventListener('online', () => {
  void album.flush(); void learner.flush();
  if (view === 'delivery-map' || view === 'delivery-round') prepareDeliveryAudio();
  if (view === 'boatyard-map' || view === 'boatyard-round') prepareBoatyardAudio();
  if (view === 'daily-round') prepareDailyAudio(dailyRound);
  if (view === 'theater-map') prepareTheaterAudio('map');
  if (view === 'theater-round') prepareTheaterAudio(theaterRound.path);
  if (view === 'theater-studio') prepareTheaterAudio('studio');
});
// A fragment jump would discard #play/… on reload and add a second Back step.
document.querySelector('.skip-link').addEventListener('click', event => {
  const main = app.querySelector('main');
  if (!main) return;
  event.preventDefault();
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: 'start', behavior: 'instant' });
});
window.addEventListener('hashchange', openAlbumInvite);
window.addEventListener('focus', () => { void album.flush();void learner.flush(); });
setInterval(() => { if (!document.hidden && album.linked) {void album.flush();void learner.flush();} }, 15000);
window.addEventListener('pagehide', () => { stopStickerPlayback(); checkpoint(); narrator.stop(); });
render();
openAlbumInvite();
openPublicLink();
if (!gameGuide?.visible) startOpeningWelcome();
if (album.linked) void album.flush();
void learner.flush();

if (navigator.serviceWorker?.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () => { updateReady = true; showSaveState(); });
}
registerOffline();
