import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CLIPS } from '../dist/content.js';
import { hasArt } from '../dist/art.js';
import { ENGLISH_PICTURES, cleanJourney, journeyQuestions, newJourney, seeded } from '../dist/journey.js';
import { clearPictureContrast, distinctMatchPictures, englishPictureChoices, MATCH_LEVELS } from '../dist/english-picture-match.js';
import { ANIMAL_ACTIONS, COUNTED_NOUNS, ENGLISH_PICTURE_CLIPS, MATCH_COLORS, PAINTED_NOUNS } from '../dist/english-picture-content.js';
import { englishMatchPicture, englishPictureView } from '../dist/english-picture-view.js';
import { mountJourney } from '../dist/journey-view.js';

test('each English picture has an unambiguous label and a whole recording that says the displayed English', () => {
  const bank = ENGLISH_PICTURES;
  assert.ok(bank.word.length >= 270);
  assert.equal(bank.phrase.length, PAINTED_NOUNS.length * MATCH_COLORS.length);
  assert.equal(bank.sentence.length, Object.keys(COUNTED_NOUNS).length * 3 + bank.phrase.length + ANIMAL_ACTIONS.length);
  const entries = [...bank.word, ...bank.phrase, ...bank.sentence];
  assert.equal(entries.length, bank.byId.size);
  assert.equal(new Set(entries.map(e => e.text)).size, entries.length);
  for (const entry of entries) {
    if (entry.swatch) assert.ok(englishMatchPicture(entry).includes(entry.swatch));
    else assert.ok(hasArt(entry.noun), entry.id);
    assert.equal(CLIPS[entry.clip]?.lang, 'en-US', entry.id);
    assert.equal(CLIPS[entry.clip].text.toLowerCase(), entry.text.toLowerCase(), entry.id);
  }
  for (const [a, b] of [['burger', 'sandwich'], ['wheel', 'bicycle'], ['fork', 'spaghetti'], ['melon', 'watermelon'],
                         ['honey', 'jar'], ['slide', 'ladder'], ['egg', 'nest'], ['circle', 'ball']]) {
    assert.equal(distinctMatchPictures(a, b), false);
    assert.equal(distinctMatchPictures(b, a), false);
  }
  assert.equal(bank.byId.get('green-door').text, 'green door');
  assert.equal(bank.byId.get('yellow-ball').text, 'yellow ball');
  assert.equal(bank.byId.get('is-green-door').text, 'The door is green.');
  assert.equal(bank.byId.get('does-rabbit-jump').text, 'The rabbit jumps.');
  assert.equal(bank.byId.get('does-dog-sleep').text, 'The dog sleeps.');
  for (const noun of PAINTED_NOUNS) {
    assert.equal(new Set(MATCH_COLORS.map(color => englishMatchPicture(bank.byId.get(`${color}-${noun}`)))).size, MATCH_COLORS.length, noun);
  }
  for (const entry of bank.sentence.filter(e => e.count)) {
    assert.equal(englishMatchPicture(entry).match(/<svg\b/gu).length, entry.count, entry.id);
  }
  for (const entry of ANIMAL_ACTIONS) assert.ok(hasArt(entry.scene), entry.id);
});

test('the new English vocabulary and whole sentences use their reviewed Ava voice and pace', async () => {
  const { clips } = JSON.parse(await readFile(new URL('../dist/assets/audio/manifest.json', import.meta.url), 'utf8'));
  const settings = JSON.parse(await readFile(new URL('../scripts/english-voice-settings.json', import.meta.url), 'utf8'));
  for (const id of Object.keys(settings.voiceByClip)) assert.equal(CLIPS[id]?.lang, 'en-US', id);
  for (const [id, entry] of Object.entries(ENGLISH_PICTURE_CLIPS)) {
    if (entry.lang !== 'en-US') continue;
    assert.equal(clips[id]?.voice, settings.voiceByClip[id] || settings.voice, id);
    const word = entry.text.trim().toLowerCase().replace(/[.!?]+$/u, '');
    assert.equal(clips[id].rate, settings.words.includes(word) ? settings.rate : '+0%', id);
    assert.equal(clips[id].speech, entry.text, id);
  }
});

test('the optional challenge in both directions progresses in six distinct steps, save the target and choices, and vary on later rounds', () => {
  for (const level of Object.keys(MATCH_LEVELS)) {
    const items = {}, seen = new Set(), slots = new Set();
    for (let seed = 1; seed <= 60; seed++) {
      const plan = newJourney('english', level, items, { rng: seeded(seed), challenge:true });
      const round = journeyQuestions(plan);
      assert.equal(round.length, 6);
      assert.equal(new Set(round.map(q => q.target.noun)).size, 6);
      const families = round.filter(q => q.target.kind === 'sentence').map(q => q.target.family);
      assert.equal(new Set(families).size, families.length);
      assert.deepEqual(round.map(q => q.target.kind), seed === 1
        ? ['word','word','word','phrase','phrase','sentence'] : ['word','word','phrase','phrase','sentence','sentence']);
      assert.deepEqual(journeyQuestions(cleanJourney({ ...plan, index: 3 })), round);
      assert.equal(cleanJourney({ ...plan, pictureTargets: [...plan.pictureTargets.slice(1), 'invalid'] }), null);
      for (const [index, task] of round.entries()) {
        assert.equal(CLIPS[task.prompt].lang, 'he-IL');
        assert.equal(task.choices.length, index < 2 ? 2 : 3);
        assert.equal(task.choices.filter(c => c.id === task.answer).length, 1);
        assert.equal(new Set(task.choices.map(c => c.text)).size, task.choices.length);
        if (task.target.kind !== 'word') {
          assert.ok(task.choices.some(c => c.id !== task.answer && c.noun === task.target.noun));
          assert.ok(task.choices.every(c => c.family === task.target.family));
          const changesJustNoun = c => c.noun !== task.target.noun && c.color === task.target.color && c.count === task.target.count && c.action === task.target.action;
          if (ENGLISH_PICTURES[task.target.kind].some(c => changesJustNoun(c) && clearPictureContrast(c, task.target))) {
            assert.ok(task.choices.some(changesJustNoun));
          } else {
            assert.ok(task.choices.some(c => c.noun !== task.target.noun && clearPictureContrast(c, task.target)));
          }
        }
        slots.add(task.choices.findIndex(c => c.id === task.answer));
        seen.add(task.answer);
        items[task.key] = { seen: 1, independent: 1, days: [], last: Date.now() };
      }
    }
    assert.deepEqual([...slots].sort(), [0,1,2]);
    assert.ok(seen.size > 215, level);
  }
});

test('every English picture and recorded sentence can fill a three-picture board with clearly different spoken choices', () => {
  const bank = ENGLISH_PICTURES;
  for (const [a, b] of [
    ['boat', 'ball'], ['ship', 'sheep'], ['yellow-ball', 'yellow-balloon'],
    ['pink-door', 'purple-door'], ['see-2-boat', 'see-2-ball'],
    ['is-blue-car', 'is-blue-star'], ['does-dog-swim', 'does-duck-swim'],
  ]) {
    assert.equal(clearPictureContrast(bank.byId.get(a), bank.byId.get(b)), false, `${a} / ${b}`);
  }
  for (const [id, target] of bank.byId) {
    for (let seed = 1; seed <= 3; seed++) {
      const row = englishPictureChoices(bank, [id, id, id], seeded(seed))[2].map(choice => bank.byId.get(choice));
      assert.equal(row.length, 3);
      assert.ok(row.includes(target));
      for (const [index, a] of row.entries()) for (const b of row.slice(index + 1)) {
        assert.ok(clearPictureContrast(a, b), `${a.id} / ${b.id}`);
      }
    }
  }
});

test('old listening and reverse-picture rounds replace only the confusing choice in its original slot', () => {
  for (const level of Object.keys(MATCH_LEVELS)) {
    const plan = newJourney('english', level, {}, { rng: seeded(11) });
    plan.index = 4;
    plan.pictureTargets = ['cat','hat','dog','red-door','see-2-boat','does-dog-swim'];
    plan.pictureChoices = englishPictureChoices(ENGLISH_PICTURES, plan.pictureTargets, seeded(11));
    plan.pictureChoices[4] = ['see-2-ball', 'see-1-boat', 'see-2-boat'];
    plan.helped = [4]; plan.observed = [1];
    plan.state = { attempted: ['see-2-ball','see-1-boat'], showModel: true };
    for (const resolved of [false, true]) {
      const restored = cleanJourney({ ...plan, state: { ...plan.state, resolved } });
      assert.equal(restored.id, plan.id);
      assert.equal(restored.index, 4);
      assert.equal(restored.state.resolved, resolved);
      assert.deepEqual(restored.helped, [4]);
      assert.deepEqual(restored.observed, [1]);
      assert.ok(restored.state.showModel);
      assert.deepEqual(restored.state.attempted, ['see-1-boat']);
      assert.deepEqual(restored.pictureTargets, plan.pictureTargets);
      assert.deepEqual(restored.pictureChoices.slice(0, 4), plan.pictureChoices.slice(0, 4));
      assert.deepEqual(restored.pictureChoices[5], plan.pictureChoices[5]);
      const row = restored.pictureChoices[4];
      assert.deepEqual(row.slice(1), ['see-1-boat', 'see-2-boat']);
      assert.equal(ENGLISH_PICTURES.byId.get(row[0]).count, 2);
      assert.ok(clearPictureContrast(ENGLISH_PICTURES.byId.get(row[0]), ENGLISH_PICTURES.byId.get(row[2])));
      assert.deepEqual(cleanJourney(restored), restored);
    }
  }
});

test('the reverse path lets a child listen to every written choice separately, and the forward path shows pictures', () => {
  for (const level of Object.keys(MATCH_LEVELS)) {
    const plan = newJourney('english', level);
    for (const [index, task] of journeyQuestions(plan).entries()) {
      const host = { addEventListener() {} };
      const controller = mountJourney(host, {
        plan: { ...plan, index, state: {} }, speak() {}, onSave() {}, onObservation() {},
      });
      const html = host.innerHTML;
      const heading = html.match(/<h1\b([^>]*)>(.*?)<\/h1>/u);
      if (level === 'picture-words') {
        assert.equal(heading[2], 'מָה רוֹאִים בַּתְּמוּנָה?');
        assert.equal(html.match(/data-j="match-option-voice"/gu).length, task.choices.length);
        assert.ok(!html.includes('data-j="listen"'));
        for (const entry of task.choices) {
          assert.ok(html.includes(`lang="en" dir="ltr">${entry.text.toUpperCase()}</b>`));
        }
      } else {
        assert.equal(heading[2], task.target.text.toUpperCase());
        assert.match(heading[1], /lang="en" dir="ltr"/u);
        assert.ok(!englishPictureView(task, {}).includes(`>${heading[2]}<`));
        assert.ok(html.includes('data-j="listen"'));
        assert.ok(!html.includes('match-option-voice'));
        for (const entry of task.choices) assert.ok(html.includes(englishMatchPicture(entry)));
      }
      controller.destroy();
    }
  }
});

test('Ava reads the forward prompt, and plays each requested reverse option without answering for the child', () => {
  for (const level of Object.keys(MATCH_LEVELS)) {
    const plan = newJourney('english', level);
    const [task] = journeyQuestions(plan);
    let click;
    const heard = [];
    const host = { addEventListener(type, listener) { if (type === 'click') click = listener; } };
    const controller = mountJourney(host, {
      plan, speak: keys => heard.push(keys), onSave() {}, onObservation() {},
    });
    controller.replay();
    assert.deepEqual(heard.pop(), level === 'word-pictures' ? [task.prompt, task.clip] : [task.prompt]);
    if (level === 'word-pictures') {
      click({ target: { closest: () => ({ dataset: { j: 'listen' } }) } });
      assert.equal(heard.pop(), task.clip);
    }
    if (level === 'picture-words') {
      for (const choice of task.choices) {
        const button = { dataset: { j: 'match-option-voice', voice: choice.id } };
        click({ target: { closest: () => button } });
        assert.equal(heard.pop(), choice.clip);
        assert.equal(Boolean(plan.state.resolved), false);
        assert.equal(plan.helped.length, 0);
      }
    }
    controller.destroy();
  }
});
