import test from 'node:test';
import assert from 'node:assert/strict';
import { CLIPS } from '../dist/content.js';
import { createSession, SESSION_LENGTH } from '../dist/engine.js';
import { personalizedAdventures } from '../dist/home-adventure.js';
import { ENGLISH_WORDS, journeyQuestions, newJourney, resumeJourney, seeded, singleWordClip } from '../dist/journey.js';
import { applyObservations, DAY } from '../dist/learning.js';
import { cleanNumberRound, newNumberRound, numberPracticeBank, numberQuestion } from '../dist/number-workshop.js';
import { readingWords } from '../dist/reading.js';
import { packRound, unpackRound } from '../dist/session-state.js';

const now = Date.UTC(2026, 11, 10, 12);
const answer = (item, age = 0, kind = 'independent') => ({
  item, at: now - age, kind, domain: item.startsWith('english:') ? 'english' : item.startsWith('read:') ? 'hebrew' : 'math',
});
const itemsFor = events => applyObservations({}, events);
const picks = (items, extra = {}) => personalizedAdventures({ items, now, ...extra });
const counts = [1, 2, 3, 4].map(n => answer('math:count:' + n + ':0', n * 5000));
const englishHelp = [answer('english:single:cat', 30, 'helped'), answer('english:single:dog', 90, 'helped')];

test('The three picks are read-only and ignore exposures, demonstrations, unknown items and future events', () => {
  const items = itemsFor([
    answer('english:single:cat', 900, 'seen'), answer('read:fish', 500, 'practice'),
    answer('math:count:80:0'), answer('english:single:unknown'), answer('read:tree', -DAY),
  ]);
  const before = structuredClone(items);
  assert.deepEqual(picks(items), picks({}));
  assert.deepEqual(picks(items).map(p => p.activity.id), ['english-listening', 'numbers-count', 'reading-short']);
  assert.deepEqual(items, before);
});

test('Help, a small next step and spaced recall appear together, then the next pick changes after play', () => {
  const events = [...englishHelp, ...counts, answer('read:fish', DAY * 3)];
  const items = itemsFor(events);
  const [support, next, review] = picks(items);
  assert.deepEqual([support.kind, next.kind, review.kind], ['together', 'step', 'revisit']);
  assert.deepEqual(support.focus, ['cat', 'dog']);
  assert.equal(next.activity.id, 'numbers-add');
  assert.equal(next.cap, 5);
  assert.deepEqual(review.focus, ['fish']);
  const revised = applyObservations(items, [answer('english:single:cat'), answer('english:single:dog')]);
  assert.equal(picks(revised)[0].activity.id, 'numbers-add');
  const available = activity => activity.id !== 'numbers-add';
  assert.deepEqual(picks(items, { available }).map(p => p.activity.id), ['english-listening', 'reading-short', 'numbers-count']);
  assert.ok(picks(items, { now: now + 8 * DAY }).every(p => p.kind !== 'together'));
});

test('A later preview neither postpones independent recall nor turns it into another failure', () => {
  const items = itemsFor([answer('read:fish', 3 * DAY), answer('read:fish', DAY + 1), answer('read:fish', 0, 'seen')]);
  assert.equal(picks(items).find(p => p.activity.group === 'hebrew').kind, 'explore');
  const review = picks(items, { now: now + DAY })[0];
  assert.equal(review.kind, 'revisit');
  assert.equal(review.activity.id, 'reading-short');
  assert.deepEqual(review.focus, ['fish']);
});

test('Focused English warm-ups retain the promised two words, full narration and the exact saved choices', () => {
  for (const [i, word] of ENGLISH_WORDS.entries()) {
    const other = i ? 'dog' : 'blue';
    const items = itemsFor([answer('english:single:' + word.id, 20, 'helped'), answer('english:single:' + other, 30, 'helped')]);
    const [pick] = picks(items);
    const round = newJourney('english', 'single', items, { focus: pick.focus, rng: seeded(i + 13) });
    const questions = journeyQuestions(round);
    assert.equal(questions.length, SESSION_LENGTH);
    assert.deepEqual(questions.slice(0, 2).map(q => q.answer), [word.id, other]);
    assert.ok(CLIPS[singleWordClip(word)]);
    assert.ok(questions.every(q => q.choices.length >= 2 && q.choices.some(c => c.id === q.answer)));
    assert.equal(new Set(questions.map(q => q.answer)).size, 5);
    assert.deepEqual(journeyQuestions(resumeJourney(round)), questions);
  }
});

test('Two-word challenges need the color and noun independently recalled on separate days', () => {
  const pair = ['green', 'car'].flatMap(id => [answer('english:single:' + id, DAY), answer('english:single:' + id)]);
  assert.ok(picks(itemsFor(pair.slice(0, 3))).every(p => p.kind !== 'step'));
  const sameDay = pair.map(event => ({ ...event, at: now }));
  assert.ok(picks(itemsFor(sameDay)).every(p => p.kind !== 'step'));
  const items = itemsFor(pair);
  const [pick] = picks(items);
  assert.equal(pick.activity.id, 'english-cars');
  assert.equal(pick.color, 'green');
  const plan = newJourney('english', 'cars', items, { color: pick.color, rng: seeded(15) });
  assert.equal(journeyQuestions(plan)[3].answer, 'green-car');
  const after = applyObservations(items, [answer('english:pair:green-car')]);
  assert.ok(picks(after).every(p => p.activity.id !== 'english-cars'));
});

test('Review puts one real Hebrew word alongside five fresh items and preserves choices on reopen', () => {
  for (const reading of ['short', 'familiar', 'long', 'challenge', 'explorers', 'colors', 'quantities', 'positions', 'actions']) {
    const recent = readingWords(reading).slice(0, SESSION_LENGTH).map(w => w.id);
    const items = itemsFor([answer('read:' + recent[0], 4 * DAY)]);
    const [pick] = picks(items, { reading });
    assert.equal(pick.activity.route.level, reading);
    const questions = createSession('hebrew', { reading, learning: items, readingRecent: recent, practiceWord: pick.focus[0] }, seeded(31));
    assert.equal(new Set(questions.map(q => q.answer)).size, SESSION_LENGTH);
    assert.deepEqual(questions.filter(q => recent.includes(q.answer)).map(q => q.answer), pick.focus);
    const raw = packRound({ id: crypto.randomUUID(), mission: 'hebrew', key: 'hebrew:' + reading, reading, questions,
      index: 1, attempted: [], helped: [0], observed: [0], counted: [] });
    const copy = unpackRound(raw);
    assert.deepEqual(copy.questions.map(q => q.options.map(o => o.id)), raw.questions.map(q => q.options));
    assert.deepEqual([...copy.helped], [0]);
  }
});

test('Personal number practice can narrow a range without crossing the parent setting', () => {
  const items = itemsFor([answer('math:count:3:0', 1, 'helped'), answer('math:count:5:0', 2, 'helped'),
    answer('math:count:15:0', 0, 'helped'), answer('math:count:18:0', 0, 'helped')]);
  const small = picks(items, { mathMax: 10 })[0];
  assert.equal(small.cap, 5);
  assert.deepEqual(small.focus, ['math:count:3:0']);
  const wide = picks(items, { mathMax: 20 })[0];
  assert.equal(wide.cap, 20);
  assert.ok(wide.focus[0].includes('15'));
  assert.ok(picks(itemsFor(counts.slice(1))).every(p => p.activity.id !== 'numbers-add'));
});

test('Each supported number case fits its regular round, including zero, subtraction and tens', () => {
  for (const cap of [5, 10, 20]) {
    for (const [focus, { path }] of numberPracticeBank(cap)) {
      const round = newNumberRound(path, cap, {}, seeded(104729), focus);
      const tasks = round.questions.map((q, index) => numberQuestion({ ...round, index }));
      assert.equal(new Set(tasks.map(q => q.itemKey)).size, SESSION_LENGTH);
      assert.ok(tasks.some(q => q.itemKey === focus), focus);
      assert.ok(tasks.every(q => q.choices.includes(q.answer) && (path === 'tens' || q.total <= cap)));
      assert.deepEqual(cleanNumberRound(round), round);
    }
  }
});
