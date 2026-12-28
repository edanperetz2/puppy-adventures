import { MAX_ASSISTED_TO_ADVANCE, SESSION_LENGTH } from './adventure.js?v=2.2.2-six';
import { CATALOG, readingActivity } from './activity-catalog.js';
export { readingActivity };
import { isChapterAvailable, isPracticeAvailable } from './availability.js';
import { DAY, learningStage, reviewInterval } from './learning.js';
import { playedClassic, playedJourney, playedNumbers, playedActivity, pendingWriting } from './draft-progress.js';
import { LETTERS } from './letters.js';
import { nextReadingStage, READING_LEVELS, WORDS } from './reading.js?v=2.7.0-science';
import { ENGLISH_WORDS } from './journey.js?v=2.2.5-practice';
import { COLORS } from './english-expansion.js';
import { numberPracticeBank } from './number-workshop.js?v=2.3.0-numbers';

const stages = Object.entries(READING_LEVELS).filter(([, stage]) => stage.number);
const levelKeys = new Map(stages.map(([key, stage]) => [stage.level, key]));
const wordLevels = new Map(WORDS.map(word => ['read:' + word.id, levelKeys.get(word.level)]));
const listening = new Map(ENGLISH_WORDS.map(word => ['english:single:' + word.id, word]));
const supportedPeriod = 7 * DAY;

// History is aggregated by item. A later "seen" event can update last without
// changing the answer. Never infer another miss from a preview or a model.
function collectAnswers(items, mathMax, now) {
  const reading = new Map(stages.map(([key]) => [key, []]));
  const numbers = numberPracticeBank(mathMax);
  const subjects = { english: [], count: [], add: [], left: [], tens: [] };
  for (const [key, item] of Object.entries(items)) {
    if (!(item.last > 0 && item.last <= now && (item.independent || item.helped))) continue;
    const word = listening.get(key);
    const task = numbers.get(key);
    const group = word ? subjects.english : task ? subjects[task.path] : reading.get(wordLevels.get(key));
    if (!group) continue;
    const at = item.independent ? item.success : item.last;
    if (!(at > 0 && at <= now)) continue;
    const due = item.independent ? (now - at) / reviewInterval(item) : 0;
    group.push({ key, at, due, word, task, helped: !item.independent && item.helped > 0 });
  }
  for (const answers of [...Object.values(subjects), ...reading.values()]) {
    answers.sort((a, b) => b.at - a.at || a.key.localeCompare(b.key));
  }
  return { ...subjects, reading };
}

function currentReadingLevel(selected, reading) {
  const chosen = reading.get(selected);
  if (chosen && (selected !== 'short' || chosen.length)) return selected;
  return [...reading].filter(([, answers]) => answers.length >= 2)
    .sort((a, b) => b[1][0].at - a[1][0].at)[0]?.[0] ?? 'short';
}

function readingAdvancement(level, items, practice, reading, since, now) {
  const recent = practice?.recent?.[level]?.slice(-SESSION_LENGTH) ?? [];
  if (new Set(recent).size !== SESSION_LENGTH || recent.some(id => wordLevels.get('read:' + id) !== level)) return null;
  const answers = recent.map(id => items['read:' + id]);
  if (answers.some(item => !item || item.last < since || item.last > now || !(item.independent || item.helped))) return null;
  const helped = answers.filter(item => item.last !== item.success || !item.independent).length;
  if (helped > MAX_ASSISTED_TO_ADVANCE) return null;
  const next = nextReadingStage(level, helped);
  return next && !practice?.recent?.[next]?.length && !reading.get(next).length ? next : null;
}

function practice(activity, answers, since) {
  const recent = answers.slice(0, SESSION_LENGTH).filter(answer => answer.at >= since);
  const helped = recent.filter(answer => answer.helped);
  const due = answers.filter(answer => answer.due >= 1).sort((a, b) => b.due - a.due);
  const last = answers[0]?.at || 0;
  if (helped.length >= 2 && helped.length * 2 >= recent.length) {
    return { activity, kind: 'together', priority: 3, rank: helped[0].at, targets: helped };
  }
  if (due.length) return { activity, kind: 'revisit', priority: 1, rank: due[0].due, targets: due };
  return { activity, kind: 'explore', priority: 0, rank: -last, targets: [] };
}

function step(activity, reason, last, extra = {}) {
  return { activity, reason, kind: 'step', priority: 2, rank: last, targets: [], ...extra };
}

function pairChoice(items, since, now) {
  const learned = id => {
    const answer = items['english:single:' + id];
    return answer?.days && answer.success >= since && answer.success <= now && learningStage(answer) === 'remembered';
  };
  for (const object of ['ball', 'car']) {
    if (!learned(object)) continue;
    const color = COLORS.find(({ id }) => {
      const item = items[`english:pair:${id}-${object}`];
      return learned(id) && !item?.independent && !item?.helped;
    });
    if (color) return step(CATALOG[object === 'ball' ? 'english-pairs' : 'english-cars'],
      'נְחַבֵּר שְׁתֵּי מִלִּים מֻכָּרוֹת.', items['english:single:' + object].success, { color: color.id });
  }
}

function describe(pick, mathMax) {
  const { activity, kind, targets } = pick;
  const { path, level } = activity.route;
  const together = kind === 'together';
  const focus = [];
  let reason = pick.reason || activity.he[1];
  let cap = pick.cap;
  if (targets.length) {
    reason = together ? 'נְתַרְגֵּל עוֹד קְצָת בְּיַחַד.' : 'נַחְזֹר לְמַשֶּׁהוּ מֻכָּר.';
    if (activity.group === 'english') {
      const words = targets.slice(0, 2).map(answer => answer.word);
      focus.push(...words.map(word => word.id));
      reason = 'נִשְׁמַע שׁוּב  \u2066' + words.map(word => word.en.toLowerCase()).join(' · ') + '\u2069';
    } else if (activity.group === 'hebrew' && level !== 'sentences') {
      const word = WORDS.find(word => 'read:' + word.id === targets[0].key);
      focus.push(word.id);
      reason = 'נִקְרָא שׁוּב אֶת ״' + word.pointed + '״.';
    } else if (activity.group === 'math') {
      const { total, part } = targets[0].task;
      focus.push(targets[0].key);
      if (together && path !== 'tens') cap = [5, 10, 20].find(limit => total <= limit && limit <= mathMax);
      if (path === 'count') reason = 'נַחְזֹר לִסְפֹּר עַד ' + (cap ?? mathMax) + '.';
      if (path === 'add') reason = 'נְנַסֶּה גַּם \u2066' + part + ' + ' + (total - part) + '\u2069.';
      if (path === 'left') reason = 'נִבְדֹּק מָה נִשְׁאָר מִתּוֹךְ ' + total + '.';
      if (path === 'tens') reason = 'נִבְנֶה שׁוּב אֶת ' + total + '.';
    }
  }
  return { activity, kind, reason, focus, cap, color: pick.color };
}

// One suggestion per subject. Prioritize a little help, then a new step,
// then spaced recall. Otherwise rotate to the least recently played subject.
// The picks are transient. A draft always owns its original questions.
export function personalizedAdventures({ items = {}, reading: selected, readingPractice, mathMax = 10,
  available = () => true, now = Date.now() } = {}) {
  const cap = [5, 10, 20].includes(mathMax) ? mathMax : 10;
  const answers = collectAnswers(items, cap, now);
  const level = currentReadingLevel(selected, answers.reading);
  const since = now - supportedPeriod;
  const candidates = [
    practice(CATALOG['english-listening'], answers.english, since),
    practice(CATALOG['numbers-count'], answers.count, since),
    practice(readingActivity(level), answers.reading.get(level), since),
  ];
  for (const path of ['add', 'left', 'tens']) {
    if (answers[path].length) candidates.push(practice(CATALOG['numbers-' + path], answers[path], since));
  }
  const next = readingAdvancement(level, items, readingPractice, answers.reading, since, now);
  if (next) candidates.push(step(readingActivity(next), 'נְנַסֶּה אֶת הַשָּׁלָב הַבָּא בַּגִּנָּה.', answers.reading.get(level)[0]?.at || 0));
  const pair = pairChoice(items, since, now);
  if (pair) candidates.push(pair);
  const counting = answers.count.slice(0, SESSION_LENGTH).filter(answer => answer.at >= since && !answer.helped);
  if (!answers.add.length && counting.length >= SESSION_LENGTH - MAX_ASSISTED_TO_ADVANCE) {
    candidates.push(step(CATALOG['numbers-add'], 'כְּבָר סָפַרְנוּ. נְחַבֵּר עַד 5.', counting[0].at, { cap: 5 }));
  }
  const picks = new Map();
  for (const choice of candidates.sort((a, b) => b.priority - a.priority || b.rank - a.rank)) {
    const { activity } = choice;
    if (!picks.has(activity.group) && available(activity)) picks.set(activity.group, describe(choice, cap));
  }
  return [...picks.values()];
}

export function recommendAdventure(options) {
  return personalizedAdventures(options)[0];
}

export function playedDrafts({ drafts, journeyDrafts, numberDrafts, scienceDrafts, picnicDrafts = {}, deliveryDrafts = {}, boatyardDrafts = {}, theaterDrafts = {}, playDrafts = {}, writingDrafts = {} }) {
  return [
    ...pendingWriting(writingDrafts, LETTERS),
    ...Object.entries(playDrafts).filter(([, d]) => playedActivity(d))
      .map(([path, value]) => ({ kind: 'play', path, value })),
    ...Object.values(drafts).filter(d => d.mission !== 'math' && isPracticeAvailable(d.mission) && playedClassic(d)).map(value => ({ kind: 'classic', value })),
    ...Object.values(journeyDrafts).filter(d => d.mode !== 'objects' && playedJourney(d)).map(value => ({ kind: 'journey', value })),
    ...Object.values(numberDrafts).filter(playedNumbers).map(value => ({ kind: 'numbers', value })),
    ...Object.entries(scienceDrafts).filter(([, d]) => isPracticeAvailable('science') && !d.complete && d.actions.length)
      .map(([path, value]) => ({ kind: 'science', path, value })),
    ...Object.entries(picnicDrafts).filter(([path, d]) => isPracticeAvailable(path) && d.at > 0).map(([path, value]) => ({ kind: 'picnic', path, value })),
    ...Object.entries(deliveryDrafts).filter(([, d]) => d.at > 0).map(([path, value]) => ({ kind: 'delivery', path, value })),
    ...Object.entries(boatyardDrafts).filter(([, d]) => d.at > 0).map(([path, value]) => ({ kind: 'boatyard', path, value })),
    ...Object.entries(theaterDrafts).filter(([, d]) => d.at > 0).map(([path, value]) => ({ kind: 'theater', path, value })),
  ].filter(draft => isChapterAvailable(draft.kind)).sort((a, b) => b.value.at - a.value.at);
}

export function latestPlayedDraft(options) {
  return playedDrafts(options)[0];
}
