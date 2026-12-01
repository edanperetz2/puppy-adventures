import test from 'node:test';
import assert from 'node:assert/strict';
import { hebrewText } from '../dist/hebrew-display.js';
import { STORIES } from '../dist/journey-content.js';
import { itemLabel } from '../dist/learning-parent.js';
import { createDeliveryBonus } from '../dist/delivery.js';
import { distinctSpokenWords } from '../dist/english-listening-contrast.js';
import { LETTER_EXAMPLES } from '../dist/word-practice-expansion.js';
import { CLIPS, WORDS } from '../dist/content.js';
import { openCompanionRound } from '../dist/pikachu-game.js';
import { FAMILY_KEY, GAME_KEY, PIKACHU_KEY, STITCH_KEY } from '../dist/profiles.js';

test('ordinary Hebrew spelling survives switching vowel marks off, and story labels preserve book identity', () => {
  const fruit = 'חוֹתְכוֹת פֵּרוֹת';
  assert.equal(hebrewText(fruit, true), fruit);
  assert.equal(hebrewText(fruit, false), 'חותכות פירות');
  assert.equal(hebrewText('חָתַכְתְּ אֶת הַפֵּרוֹת'.normalize('NFD'), false), 'חתכת את הפירות');
  const words = new Map(WORDS.map(word => [word.id, word]));
  for (const [id, examples] of Object.entries(LETTER_EXAMPLES)) {
    if (!id.startsWith('he-')) continue;
    for (const example of examples) assert.equal(hebrewText(example.text, false), words.get(example.id).he, example.id);
  }
  for (const story of STORIES) {
    assert.equal(itemLabel(`story:${story.id}:3`), `${story.title} · צעד 4`);
  }
});

test('delivery bonus rotates recorded phrases and keeps both distractors visually and phonetically distinct', () => {
  const items = Object.fromEntries(['blue','boat'].map(id => [`english:single:${id}`, { independent: 2 }]));
  const targets = new Set();
  for (let i = 0; i < 10; i++) {
    const [q] = createDeliveryBonus(Math.random, items).questions;
    if (!i) assert.equal(q.answer, 'blue-boat');
    if (i < 9) assert.ok(!targets.has(q.answer));
    else assert.equal(q.answer, 'blue-boat');
    targets.add(q.answer);
    assert.equal(CLIPS[q.clip].text, q.answer.replace('-', ' '));
    assert.equal(new Set(q.choices).size, 3);
    assert.ok(q.choices.includes(q.answer));
    const [color, noun] = q.answer.split('-');
    for (const other of q.choices.filter(id => id !== q.answer)) {
      const [otherColor, otherNoun] = other.split('-');
      assert.ok(color === otherColor ? distinctSpokenWords(noun, otherNoun)
        : noun === otherNoun && distinctSpokenWords(color, otherColor));
    }
    items[`english:pair:${q.answer}`] = { last: i + 1 };
  }
});

test('Pikachu restores failed choices and partial hops independently of Stitch and the family album', () => {
  const data = new Map([[FAMILY_KEY, 'paired fixture'], [GAME_KEY, 'earned stickers']]);
  const storage = { getItem: key => data.get(key), setItem: (key,value) => data.set(key,value) };
  const round = openCompanionRound(storage, 'pikachu');
  const animal = round.questions.findIndex(q => q.animal);
  const wrong = round.questions[animal].choices.find(id => id !== round.questions[animal].target);
  round.save(animal, false, 0, [wrong]);
  assert.deepEqual(openCompanionRound(storage, 'pikachu').tried, [wrong]);
  round.save(animal, true, 2, [wrong]);
  const before = data.get(PIKACHU_KEY);
  openCompanionRound(storage, 'stitch').save(1, true);
  assert.equal(data.get(PIKACHU_KEY), before);
  const resumed = openCompanionRound(storage, 'pikachu');
  assert.deepEqual(resumed.questions, round.questions);
  assert.equal(resumed.index, animal);
  assert.equal(resumed.hops, 2);
  assert.ok(resumed.solved);
  assert.ok(data.has(STITCH_KEY));
  assert.equal(data.get(FAMILY_KEY), 'paired fixture');
  assert.equal(data.get(GAME_KEY), 'earned stickers');
});
