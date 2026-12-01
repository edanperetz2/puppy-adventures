import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { CHARACTERS, CHARACTER_COLLECTIONS, CHARACTER_LEVELS, CHARACTER_MODES, characterPool, characterArtwork, characterTier, characterPortrait, characterCollection, selectCharacterLevel, createCharacterSession, sanitizeCharacterPractice, finishCharacterPractice, nextCharacterLevel } from '../dist/characters.js';
import { CHARACTER_DESCRIPTIONS, characterMenu, characterPictureQuestion, characterAnswer, characterName } from '../dist/characters-view.js';
import { classicReadingHeading } from '../dist/classic-reading-heading.js';
import { CLIPS, MISSION_IDS, MISSIONS } from '../dist/content.js';
import { hebrewSpeech } from '../dist/hebrew-pronunciation.js';
import { createSession, DEFAULT_SETTINGS, freshProgress, finishSession, sanitizeProgress, sanitizeSettings } from '../dist/engine.js';
import { compactContribution, withPending } from '../dist/sync.js';

function seeded(seed) { return () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }; }
const plain = text => text.normalize('NFC').replace(/[\u0591-\u05bd\u05bf-\u05c7]/gu, '');

test('All three collections have consistent pointed Hebrew names, portraits and recorded pronunciation', async () => {
  assert.deepEqual(characterPool('family').map(c => c.he), ['ראבל', 'מיקס', 'צ׳ארג׳ר', 'ווילר', 'מוטור', 'דודה קריין', 'סבא גראבל']);
  assert.deepEqual(characterPool('paw-all').map(c => c.he), ['ראבל', 'צ׳ייס', 'מרשל', 'סקיי', 'רוקי', 'זומה', 'אוורסט', 'ליברטי', 'ריידר']);
  assert.deepEqual(Object.keys(CHARACTER_LEVELS).map(level => characterPool(level).length), [3, 5, 7, 3, 6, 9, 3, 12, 17]);
  assert.equal(new Set(CHARACTERS.map(c => c.id)).size, 17);
  for (const c of CHARACTERS) {
    assert.equal(plain(c.pointed), c.he);
    assert.equal(CLIPS[c.clip].lang, 'he-IL');
    const spokenName = c.id === 'auntie' ? c.pointed + '!' : 'הַשֵּׁם הוּא ' + c.pointed + '.';
    assert.equal(CLIPS[c.clip].speech, hebrewSpeech(spokenName), c.id);
    for (const collection of Object.keys(c.tiers)) {
      const art = characterArtwork(c, collection), [x, y, width, height] = art.portrait;
      assert.ok(x >= 0 && y >= 0 && x + width <= art.width && y + height <= art.height);
      assert.ok(characterPortrait(c, c.he, '', collection).includes(`href="${art.src}"`));
      assert.match(characterPortrait(c, '', '', collection), /preserveAspectRatio="xMidYMid slice"/u, 'A wide answer card must never reveal neighbouring faces outside its portrait window');
    }
  }
  const source = JSON.parse(await readFile(new URL('../scripts/character-art-source.json', import.meta.url), 'utf8'));
  const bytes = await readFile(new URL('../dist/assets/crew-family.webp', import.meta.url));
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), source.sha256, 'The credited artwork must remain unmodified');
});

test('Reviewed identities prevent the Mix/Wheeler swap, and PAW portraits retain their official named source', async () => {
  const review = JSON.parse(await readFile(new URL('../scripts/crew-portrait-review.json', import.meta.url), 'utf8'));
  assert.equal(review.characters.length, 7);
  for (const identity of review.characters) {
    const character = CHARACTERS.find(c => c.id === identity.id);
    assert.equal(character.he, identity.name);
    assert.deepEqual(character.portrait, identity.portrait, identity.identity);
    assert.ok(CHARACTER_DESCRIPTIONS[identity.id].includes(identity.helmet), identity.identity);
  }
  assert.deepEqual(CHARACTERS.find(c => c.id === 'mix').portrait, [1605, 360, 365, 430], 'Purple female bulldog, not the blue pointer');
  assert.deepEqual(CHARACTERS.find(c => c.id === 'wheeler').portrait, [195, 490, 380, 420], 'Blue pointer, not the purple bulldog');
  const source = JSON.parse(await readFile(new URL('../scripts/paw-character-art-sources.json', import.meta.url), 'utf8'));
  assert.equal(source.images.length, 9);
  for (const c of characterPool('paw-all')) {
    const image = source.images.find(item => item.id === c.id), art = characterArtwork(c, 'paw');
    assert.equal(art.src, image.file.replace('dist/', './'));
    assert.ok(image.source.endsWith(`_${c.id}-thumbnail.jpg`));
    const bytes = await readFile(new URL(`../${image.file}`, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), image.sha256);
    assert.equal(bytes.length, image.bytes); assert.equal(image.width, art.width); assert.equal(image.height, art.height);
  }
});

test('Every character level has six unambiguous steps and covers the full cast across replays', () => {
  for (const characterLevel of Object.keys(CHARACTER_LEVELS)) for (const characterMode of Object.keys(CHARACTER_MODES)) {
    const cast = characterPool(characterLevel);
    const castIds = new Set(cast.map(c => c.id));
    const seen = new Set(), openers = new Set(), directionOrders = new Set();
    for (let seed = 0; seed < 320; seed++) {
      const questions = createSession('characters', { characterLevel, characterMode }, seeded(seed * 15485863));
      assert.equal(questions.length, 6);
      openers.add(questions[0].answer);
      directionOrders.add(questions.map(q => q.direction).join(','));
      assert.equal(new Set(questions.map(q => q.answer)).size, Math.min(6, cast.length));
      if (characterMode === 'mixed') assert.equal(questions.filter(q => q.direction === 'name-picture').length, 3);
      for (const [index, q] of questions.entries()) {
        assert.equal(q.type, 'character');
        seen.add(q.character.id);
        assert.equal(q.options.length, index < 2 ? 2 : 3);
        assert.equal(new Set(q.options.map(c => c.id)).size, q.options.length);
        assert.equal(q.options.filter(c => c.id === q.answer).length, 1);
        assert.equal(q.answer, q.character.id);
        assert.equal(q.tier, CHARACTER_LEVELS[characterLevel].tier);
        assert.equal(q.collection, characterCollection(characterLevel));
        assert.ok(q.options.every(c => castIds.has(c.id) && characterTier(c, q.collection) <= q.tier));
        assert.equal(q.phase, index < 2 ? 'warmup' : index < 4 ? 'practice' : 'challenge');
        if (index) assert.notEqual(q.character.id, questions[index - 1].character.id);
        assert.ok(CLIPS[q.prompt]); assert.ok(CLIPS[q.hint]);
        assert.equal(q.targetClip, undefined, 'The answer name must not be automatically read before a hint or success');
        if (characterMode !== 'mixed') assert.equal(q.direction, characterMode);
      }
    }
    assert.deepEqual(seen, castIds);
    assert.deepEqual(openers, castIds, 'Any character in the chosen cast can open a round');
    if (characterMode === 'mixed') assert.ok(directionOrders.size > 10);
  }
});

test('Reading targets and choices do not reveal the other half of the matching task', () => {
  for (const level of ['family', 'paw-all']) for (const q of createCharacterSession({ characterLevel: level }, seeded(35))) {
    if (q.direction === 'picture-name') {
      assert.equal(classicReadingHeading(q, true), null);
      const question = characterPictureQuestion(q);
      assert.ok(!question.includes(q.character.he) && !question.includes(q.character.pointed));
      assert.match(question, /<svg/u);
      for (const option of q.options) { const html = characterAnswer(q, option, true); assert.ok(html.includes(option.pointed)); assert.doesNotMatch(html, /<svg|<img|href=/u); }
    } else {
      for (const nikud of [true, false]) {
        const heading = classicReadingHeading(q, nikud);
        assert.match(heading.html, /^<h1\b/u);
        assert.ok(heading.html.endsWith(`lang="he" dir="rtl">${characterName(q.character, nikud)}</h1>`));
        assert.equal(heading.clip, q.character.clip);
        assert.equal(heading.speakerLabel, 'השמעת השם');
      }
      for (const option of q.options) { const html = characterAnswer(q, option, true); assert.match(html, /<svg/u); assert.ok(!html.includes(option.he) && !html.includes(option.pointed)); }
    }
  }
  const menu = characterMenu(sanitizeSettings(null), sanitizeCharacterPractice(null));
  assert.equal((menu.match(/data-action="character-level"/gu) || []).length, 3);
  assert.equal((menu.match(/data-action="character-mode"/gu) || []).length, 3);
  assert.equal((menu.match(/data-action="character-collection"/gu) || []).length, 3);
  assert.match(menu, /character-family-art/u, 'The full original artwork remains visible in the menu');
  assert.equal(characterName(CHARACTERS[2], false), 'צ׳ארג׳ר');
});

test('Switching series remembers both levels and migrates existing character history without changing rewards', () => {
  let settings = sanitizeSettings({ characterLevel: 'family', characterMode: 'name-picture' });
  assert.deepEqual(settings.characterCollectionLevels, { crew: 'family', paw: 'paw-friends', together: 'together-friends' });
  settings = { ...settings, ...selectCharacterLevel(settings, 'paw-team') };
  settings = sanitizeSettings(JSON.parse(JSON.stringify(settings)));
  assert.equal(settings.characterLevel, 'paw-team');
  assert.deepEqual(settings.characterCollectionLevels, { crew: 'family', paw: 'paw-team', together: 'together-friends' });
  settings = { ...settings, ...selectCharacterLevel(settings, settings.characterCollectionLevels.crew) };
  assert.equal(settings.characterLevel, 'family'); assert.equal(settings.characterMode, 'name-picture');
  const other = sanitizeSettings(null); other.characterCollectionLevels.paw = 'paw-all';
  assert.equal(sanitizeSettings(null).characterCollectionLevels.paw, 'paw-friends');
  assert.deepEqual(sanitizeSettings({ characterCollectionLevels: { crew: 'paw-all', paw: '__proto__' } }).characterCollectionLevels, { crew: 'friends', paw: 'paw-friends', together: 'together-friends' });
  const old = { completed: { family: 7 }, seen: { 'picture-name': { mix: 12, wheeler: 8 } } };
  const practice = sanitizeCharacterPractice(old);
  assert.equal(practice.completed.family, 7); assert.equal(practice.completed['paw-all'], 0);
  assert.equal(practice.seen['picture-name'].mix, 12); assert.equal(practice.seen['picture-name'].wheeler, 8);
  assert.equal(practice.seen['picture-name'].chase, 0);
  for (const [key, collection] of Object.entries(CHARACTER_COLLECTIONS)) assert.equal(characterCollection(collection.first), key);
});

test('Names count as Hebrew reading, preserving the established family protocol and every previous reward', () => {
  assert.deepEqual(MISSION_IDS, ['hebrew', 'letters', 'english', 'math', 'clock']);
  assert.equal(MISSIONS.characters.progressMission, 'hebrew');
  const old = freshProgress(); old.sessions = 26; old.stars = 156; old.missions.hebrew = 26; old.skills.hebrew.correct = 156;
  old.clockLessons = 35; old.letterPractice.hebrew.writingMain[5] = 2;
  const result = finishSession(old, 'characters', 2).progress;
  assert.equal(result.sessions, 27); assert.equal(result.stickers.length, 27);
  assert.equal(result.missions.hebrew, 27); assert.equal(result.skills.hebrew.correct, 162); assert.equal(result.skills.hebrew.assisted, 2);
  assert.equal(result.clockLessons, 35); assert.equal(result.letterPractice.hebrew.writingMain[5], 2);
  assert.equal(old.sessions, 26);
  const contribution = compactContribution(result);
  assert.deepEqual(Object.keys(contribution.missions), MISSION_IDS);
  assert.equal(contribution.missions.characters, undefined);
  assert.ok(Buffer.byteLength(JSON.stringify(contribution)) < 4096);
  assert.deepEqual(withPending(result, freshProgress(), freshProgress()).stickers, result.stickers);
});

test('Saved character choices and full-round practice survive reopening without inventing unfinished rewards', () => {
  const settings = sanitizeSettings({ characterLevel: 'family', characterMode: 'name-picture' });
  assert.equal(settings.characterLevel, 'family'); assert.equal(settings.characterMode, 'name-picture');
  assert.equal(sanitizeSettings({ characterLevel: '__proto__', characterMode: 'invalid' }).characterLevel, 'friends');
  assert.equal(sanitizeSettings({ characterMode: 'invalid' }).characterMode, 'mixed');
  const questions = createCharacterSession(settings, seeded(10)), initial = sanitizeCharacterPractice(null);
  assert.deepEqual(finishCharacterPractice(initial, 'family', questions.slice(0, -1)), initial);
  const saved = finishCharacterPractice(initial, 'family', questions);
  assert.equal(saved.completed.family, 1); assert.equal(initial.completed.family, 0);
  assert.equal(Object.values(saved.seen['name-picture']).reduce((sum, n) => sum + n, 0), 6);
  assert.equal(Object.values(saved.seen['picture-name']).reduce((sum, n) => sum + n, 0), 0);
  assert.deepEqual(sanitizeCharacterPractice(JSON.parse(JSON.stringify(saved))), saved);
  const corrupt = sanitizeCharacterPractice({ completed: { friends: -1, family: Infinity }, seen: { 'picture-name': { rubble: '2', mix: 1000001, charger: 2 } } });
  assert.equal(corrupt.completed.family, 0); assert.equal(corrupt.seen['picture-name'].mix, 0); assert.equal(corrupt.seen['picture-name'].charger, 2);
  assert.equal(sanitizeProgress({ version: 1, sessions: 26, stars: 156 }).stickers.length, 26);
});

test('Less-practiced names are offered first and advancement allows two assisted answers', () => {
  const practice = sanitizeCharacterPractice(null); practice.seen['picture-name'].rubble = 99;
  for (let seed = 0; seed < 40; seed++) assert.notEqual(createCharacterSession({ characterPractice: practice }, seeded(seed))[0].answer, 'rubble');
  assert.equal(nextCharacterLevel('friends', 0), 'crew'); assert.equal(nextCharacterLevel('friends', 2), 'crew');
  assert.equal(nextCharacterLevel('crew', 1), 'family');
  assert.equal(nextCharacterLevel('friends', 3), null); assert.equal(nextCharacterLevel('friends', -1), null);
  assert.equal(nextCharacterLevel('family', 0), null); assert.equal(nextCharacterLevel('__proto__', 0), null);
  assert.equal(nextCharacterLevel('paw-friends', 2), 'paw-team'); assert.equal(nextCharacterLevel('paw-team', 0), 'paw-all');
  assert.equal(nextCharacterLevel('paw-all', 0), null); assert.equal(nextCharacterLevel('paw-friends', 3), null);
});

test('The shared cast introduces both home companions and rotates the opening target', () => {
  const level = 'together-friends';
  assert.deepEqual(characterPool(level).map(c => c.id), ['rubble', 'pikachu', 'stitch']);
  assert.equal(characterArtwork(characterPool(level)[1], 'together').src, './assets/home-pikachu.png');
  assert.equal(characterArtwork(characterPool(level)[2], 'together').src, './assets/home-stitch.webp');
  const settings = { characterLevel: level, characterMode: 'mixed' };
  const first = createCharacterSession(settings, seeded(1));
  const practice = finishCharacterPractice(null, level, first);
  const next = createCharacterSession({ ...settings, characterPractice: practice }, seeded(1));
  assert.notEqual(next[0].answer, first.at(-1).answer);
  assert.notEqual(next[0].answer, first[0].answer);
  assert.ok(next.every(q => q.collection === 'together' && q.options.some(c => c.id === q.answer)));
});

test('Finishing and replaying every cast varies targets and answer positions, even with the same random draws', () => {
  const slots = questions => questions.map(q => q.options.findIndex(option => option.id === q.answer));
  for (const level of Object.keys(CHARACTER_LEVELS)) {
    const cast = characterPool(level);
    for (const characterMode of Object.keys(CHARACTER_MODES)) {
      const practiced = new Set();
      let history = {}, previous = [];
      for (let visit = 0; visit < 12; visit++) {
        const questions = createSession('characters', { characterLevel: level, characterMode, characterPractice: history }, seeded(2147483648));
        const current = questions.map(q => q.answer), prior = new Set(previous.map(q => q.answer));
        if (previous.length) {
          assert.notEqual(current[0], previous[0].answer);
          assert.notEqual(current[0], previous.at(-1).answer);
          assert.notDeepEqual(slots(questions), slots(previous));
          assert.equal(new Set(current.filter(id => !prior.has(id))).size, Math.min(6, cast.length - prior.size));
        }
        current.forEach(id => practiced.add(id));
        if (visit === Math.ceil(cast.length / 6) - 1) assert.equal(practiced.size, cast.length);
        history = JSON.parse(JSON.stringify(finishCharacterPractice(history, level, questions)));
        previous = questions;
      }
    }
  }
});

test('Recording a different cast preserves older counts and the earlier cast’s replay history', () => {
  const old = { completed: { family: 4 }, seen: { 'name-picture': { wheeler: 7 } } };
  const first = createSession('characters', { characterLevel: 'family', characterPractice: old }, seeded(25));
  const family = finishCharacterPractice(old, 'family', first);
  const second = createSession('characters', { characterLevel: 'paw-all', characterPractice: family }, seeded(85));
  const both = sanitizeCharacterPractice(JSON.parse(JSON.stringify(finishCharacterPractice(family, 'paw-all', second))));
  assert.equal(both.completed.family, 5);
  assert.equal(both.completed['paw-all'], 1);
  assert.deepEqual(both.lastRounds.family, family.lastRounds.family);
  assert.ok(both.seen['name-picture'].wheeler >= 7);
  const next = createSession('characters', { characterLevel: 'family', characterPractice: both }, seeded(25));
  assert.notEqual(next[0].answer, first[0].answer);
});
