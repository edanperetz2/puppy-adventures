import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { releasedRecording, releasedScript } from './fixtures/released-recording.mjs';
import { WORDS, CLIPS } from '../dist/content.js';
import { PICTURE_PLACE_PASSAGES } from '../dist/reading-picture-places.js';
import { PICTURE_SCENE_PASSAGES } from '../dist/reading-picture-scenes.js';
import { PICTURE_WORLD_STORIES } from '../dist/reading-picture-world.js';
import { STORY_MOMENTS } from '../dist/reading-story-moments.js';
import { WORD_FORM_CLIPS } from '../dist/word-form-audio.js';
import { PLAY_CUES } from '../dist/play-cues.js';
import { TRIAL_CLIPS } from '../dist/trial-voice.js';
import { ANIMAL_STORIES, PLAYABLE_STORIES } from '../dist/reading-animal-stories.js';
import { readingWords, readingTargets, sanitizeReadingPractice, finishReadingPractice } from '../dist/reading.js';
import { createSession, DEFAULT_SETTINGS } from '../dist/engine.js';
import { art, hasArt } from '../dist/art.js';
import { actOutMatches, actOutPlan, actOutPrompt, actOutSteps, canActOut } from '../dist/act-out.js';
import { packRound, unpackRound } from '../dist/session-state.js';
import { pictureClue, storyClue } from '../dist/story-practice.js';
const additions=[...PICTURE_PLACE_PASSAGES,...PICTURE_SCENE_PASSAGES];
const ids=new Set(additions.map(word=>word.id));
const actionIds = new Set(PLAYABLE_STORIES.map(word => word.id));
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

test('824 new short Hebrew scenes are reversible and their hints select the depicted detail', () => {
  const captionIds = new Set(readingWords('captions').map(word => word.id));
  const storyIds = new Set(readingWords('sentences').map(word => word.id));
  const kinds = { position: 0, moment: 0, nature: 0 };
  for (const word of PICTURE_WORLD_STORIES) {
    kinds[word.scene.kind]++;
    assert.ok(storyIds.has(word.id) && captionIds.has(word.id));
    assert.equal(CLIPS[`he-${word.id}`].speech, word.spoken);
    assert.ok(word.he.split(' ').length <= 5, word.he);
    assert.equal(word.he.split(' ').length, word.pointed.split(' ').length);
    const detail = word.scene.kind === 'moment' ? 'prop' : 'anchor';
    const { start, end } = storyClue(word, detail);
    const words = word.he.slice(0, -1).split(' ');
    assert.ok(start >= 0 && start < end && end <= words.length, word.id);
    if (word.scene.kind === 'moment') assert.ok(hasArt(word.scene.prop), word.id);
  }
  assert.deepEqual(kinds, { position: 432, moment: 312, nature: 80 });
  const underChair = PICTURE_WORLD_STORIES.find(word => word.he === 'בלון ירוק מתחת לכיסא.');
  assert.equal(underChair.pointed, 'בָּלוֹן יָרֹק מִתַּחַת לַכִּסֵּא.');
  assert.deepEqual(underChair.scene, { kind: 'position', object: 'balloon', anchor: 'chair', position: 'under', color: 'green' });
  for (const text of ['חולצה כחולה על המיטה.', 'מתנה צהובה ליד הספסל.', 'הכבשה עוטפת ספר בנייר.', 'הצב עוטף ספר בנייר.']) {
    assert.ok(PICTURE_WORLD_STORIES.some(word => word.he === text), text);
  }
});

test('each everyday story has a distinct illustrated action, a recorded reading and an exact Hebrew clue', () => {
  assert.equal(STORY_MOMENTS.length, 48);
  const captions = new Set(readingWords('captions').map(word => word.id));
  for (const word of STORY_MOMENTS) {
    const { object, prop } = word.scene;
    assert.ok(captions.has(word.id) && hasArt(object) && hasArt(prop), word.id);
    assert.equal(CLIPS[`he-${word.id}`].speech, word.spoken);
    const words = word.he.split(' ');
    assert.ok(words.length >= 3 && words.length <= 5, word.he);
    assert.equal(words.length, word.pointed.split(' ').length);
    const alternatives = STORY_MOMENTS.filter(other => other !== word && other.family === word.family);
    assert.equal(alternatives.length, 5);
    for (const other of alternatives) {
      assert.ok(['action', 'prop'].includes(pictureClue(word, other)), `${word.id} vs ${other.id}`);
    }
    const { start, end } = storyClue(word, 'prop');
    assert.ok(start >= 2 && start < end && end <= words.length, word.id);
    assert.ok(!['את', 'על', 'מאחורי'].includes(words[start]));
  }
  const selected = (id, field) => {
    const word = STORY_MOMENTS.find(word => word.id === id);
    const { start, end } = storyClue(word, field);
    return word.he.replace(/\.$/u, '').split(' ').slice(start, end).join(' ');
  };
  assert.equal(selected('moment-dog-wrap-book', 'prop'), 'הספר');
  assert.equal(selected('moment-mouse-draw-cake', 'prop'), 'עוגת יום הולדת');
  assert.equal(selected('moment-bird-carry-leaf', 'action'), 'מחזיקה');
  assert.equal(selected('moment-mouse-music-trumpet', 'action'), 'מנגן');
});

test('later placement questions require reading two different details in either direction', () => {
  for (const reading of ['captions', 'sentences']) {
    let checked = 0;
    for (let seed = 1; seed <= 35; seed++) {
      const round = createSession('hebrew', { reading }, rng(seed));
      for (const q of round.slice(2).filter(q => q.word.family.startsWith('world-home-'))) {
        const differences = q.options.filter(option => option.id !== q.answer).map(option =>
          Object.keys(q.word.scene).filter(field => option.scene[field] !== q.word.scene[field]));
        assert.deepEqual(differences.map(fields => fields.length), [1, 1], q.answer);
        assert.notEqual(differences[0][0], differences[1][0], q.answer);
        checked++;
      }
    }
    assert.ok(checked > 0, reading);
  }
});

test('Picture-to-sentence rounds offer distinct illustrated subjects and resume their text choices', () => {
  const pool = readingWords('captions');
  assert.equal(pool.length, 734 + PICTURE_WORLD_STORIES.length);
  const original = createSession('hebrew', { reading: 'captions' }, rng(3));
  const recentlyPlayed = original.map(question => question.answer);
  const weak = Object.fromEntries(recentlyPlayed.map(id => [`read:${id}`, { seen: 1, helped: 1, last: Date.now() }]));
  const questions = createSession('hebrew', { reading: 'captions', readingRecent: recentlyPlayed, learning: weak }, rng(4));
  assert.equal(new Set(questions.map(q => q.word.scene.object)).size, 6);
  for (const [index, q] of questions.entries()) {
    assert.ok(!recentlyPlayed.includes(q.answer) && !q.word.playOnly);
    assert.equal(q.direction, 'picture-sentence');
    assert.ok(!q.targetClip && !q.actOut);
    assert.equal(q.options.length, index < 2 ? 2 : 3);
    assert.ok(q.options.every(option => option.family === q.word.family));
    assert.equal(new Set(q.options.map(option => option.pointed)).size, q.options.length);
    assert.equal(new Set(q.options.map(option => art(option.id))).size, q.options.length);
  }
  const raw = packRound({ id: 'f9a30be1-d8d1-4231-b8e8-f463a7475646', key: 'hebrew:captions', mission: 'hebrew', reading: 'captions',
    questions, index: 3, attempted: [], helped: [2], counted: [] });
  const restored = unpackRound(JSON.parse(JSON.stringify(raw)));
  assert.equal(restored.key, 'hebrew:captions');
  assert.equal(restored.index, 3);
  assert.ok(restored.questions.every(q => q.direction === 'picture-sentence'));
  assert.deepEqual(restored.questions.map(q => q.options), questions.map(q => q.options));
  assert.ok(createSession('hebrew', { reading: 'sentences' }).every(q => !q.direction));
});

test('Short picture stories more than double at the same reading level and length',()=>{
  assert.equal(additions.length,360);
  assert.equal(readingWords('sentences').length,738 + PICTURE_WORLD_STORIES.length);
  assert.equal(WORDS.length,1549 + PICTURE_WORLD_STORIES.length);
  assert.equal(new Set(WORDS.map(word=>word.he)).size,WORDS.length);
  assert.equal(new Set(WORDS.map(word=>art(word.id))).size,WORDS.length);
  for(const word of additions){
    assert.equal(word.level,10);
    assert.ok(word.he.split(' ').length>=4&&word.he.split(' ').length<=5);
    assert.equal(CLIPS[`he-${word.id}`].speech,word.spoken);
    assert.ok(!/[א-ת]/u.test(word.spoken));
    assert.ok(readingWords('sentences').filter(other=>other.family===word.family).length>=3);
  }
  for(const object of ['banana','egg','cookie'])for(const count of [2,3,4]){
    const word=additions.find(w=>w.scene.object===object&&w.scene.count===count);
    assert.ok(word.pointed.startsWith({2:'שְׁתֵּי',3:'שָׁלוֹשׁ',4:'אַרְבַּע'}[count]));
  }
  assert.equal(new Set(additions.filter(w=>w.scene.kind==='travel').map(w=>w.scene.anchor)).size,12);
});

test('A practiced sentence bank keeps its history and offers the new passages before review',()=>{
  const pictureWords = readingWords('sentences').filter(word => !actionIds.has(word.id));
  const original=pictureWords.filter(word=>!ids.has(word.id));
  const saved={recent:{sentences:original.map(word=>word.id)}};
  let practice=sanitizeReadingPractice(saved),seen=new Set();
  assert.deepEqual(practice.recent.sentences,saved.recent.sentences);
  for(let visit=0;visit<36;visit++){
    const targets=readingTargets(pictureWords,practice.recent.sentences,10,rng(visit+1));
    assert.ok(targets.every(word=>ids.has(word.id)&&!seen.has(word.id)));
    targets.forEach(word=>seen.add(word.id));
    practice=sanitizeReadingPractice(JSON.parse(JSON.stringify(finishReadingPractice(practice,'sentences',targets))));
  }
  assert.equal(seen.size,360);
  for(let seed=0;seed<50;seed++){
    const round=createSession('hebrew',{...DEFAULT_SETTINGS,reading:'sentences',readingRecent:saved.recent.sentences},rng(seed+1));
    assert.equal(round.length,6);
    assert.equal(round.filter(q=>actionIds.has(q.answer)).length,1);
    assert.ok(round.every(q=>(ids.has(q.answer)||actionIds.has(q.answer))&&q.options.every(o=>o.family===q.word.family)));
    for(const q of round)assert.equal(q.options.filter(o=>o.id===q.answer).length,1);
    for(let i=1;i<round.length;i++)assert.ok((round[i].word.scene.count||0)>=(round[i-1].word.scene.count||0));
  }
});

test('Every previous reading target and all 2114 historical voice records match their release',async()=>{
  const baseline=JSON.parse(await readFile(new URL('./fixtures/release-2.1-reading.json',import.meta.url),'utf8'));
  const originalWords=WORDS.filter(word=>!ids.has(word.id)&&!actionIds.has(word.id)&&!word.id.startsWith('picture-world-')&&!word.id.startsWith('nature-') && word.scene?.kind !== 'moment');
  assert.equal(originalWords.length,baseline.wordCount);
  assert.equal(hash(originalWords),baseline.wordDigest);
  const previouslyReleased = ([key]) => !Object.hasOwn(PLAY_CUES,key) && !Object.hasOwn(TRIAL_CLIPS, key) && !Object.hasOwn(WORD_FORM_CLIPS, key) && !/^(?:picture-en-|he-picture-|he-story-(?:animal|action)-|he-nature-|he-moment-|reading-caption-|characters-(?:menu|level)-together|character-(?:pikachu|stitch)$|story-clue-|picnic-|delivery-|boatyard-|daily-|theater-|listen-pick-animal$|profile-good-luck|journey-give-|journey-apples-left$|journey-story-(?:grandma-letter|garden-concert|treasure-map)-|number-workshop-|science-|act-out(?:-jump|-feed|-move-animal|-water|-door)?$)/u.test(key);
  const originalClips=Object.fromEntries(Object.entries(CLIPS).filter(previouslyReleased).map(releasedScript));
  assert.equal(Object.keys(originalClips).length,baseline.clipCount);
  assert.equal(hash(originalClips),baseline.clipDigest);
  const recordings=JSON.parse(await readFile(new URL('../dist/assets/audio/manifest.json',import.meta.url),'utf8')).clips;
  assert.equal(hash(Object.fromEntries(Object.entries(recordings).filter(previouslyReleased).map(releasedRecording))),baseline.recordingsDigest);
});

test('Acting out a sentence tests the correct object detail and its destination', () => {
  const ready = readingWords('sentences').filter(word => word.scene.kind !== 'action' && canActOut(word));
  const roundId = '02968f01-5fbd-4ecb-96dc-8d98339db381';
  assert.deepEqual(new Set(ready.map(word => word.scene.kind)), new Set(['position', 'arrangement', 'travel']));
  for (const word of ready) {
    const plan = actOutPlan(word, roundId);
    assert.deepEqual(actOutPlan(word, roundId), plan);
    assert.ok(plan.destinations.includes(plan.target));
    assert.ok(new Set(plan.destinations).size >= 2);
    if (word.scene.kind === 'travel') assert.equal(plan.target, word.scene.anchor);
    else assert.equal(plan.target, word.scene.position);
    if (word.scene.count) assert.equal(plan.pieces.length, word.scene.count + 1);
    const matching = plan.pieces.flatMap((_, index) => plan.destinations.filter(place => actOutMatches(word, plan, index, place)));
    assert.deepEqual(matching, Array(word.scene.count ? word.scene.count + 1 : 1).fill(plan.target), word.id);
  }
  for (let seed = 1; seed <= 40; seed++) {
    const questions = createSession('hebrew', { ...DEFAULT_SETTINGS, reading: 'sentences' }, rng(seed));
    const active = actOutSteps(questions);
    assert.ok(active.length <= 2 && active.every(index => canActOut(questions[index].word)));
    assert.ok(active.length < 2 || active[1] > active[0] + 1);
    assert.ok(active.some(index => actionIds.has(questions[index].answer)));
  }
});

test('Animal stories check who acts, where they go, and which food they eat', () => {
  const id = 'acbc2aa9-6053-4a28-a509-84bd3a4f503d';
  const passages = [...ANIMAL_STORIES, ...WORDS.filter(word => word.id.startsWith('facts-rabbit-') && word.scene.action === 'jump')];
  for (const word of passages) {
    assert.ok(canActOut(word));
    assert.ok(word.he.split(' ').length <= 4);
    assert.equal(CLIPS[`he-${word.id}`].lang, 'he-IL');
    assert.equal(CLIPS[actOutPrompt(word)].lang, 'he-IL');
    const plan = actOutPlan(word, id);
    assert.equal(plan.destinations.length, 2);
    assert.equal(plan.target, word.scene.anchor || word.scene.size || word.scene.object);
    assert.ok(plan.destinations.includes(plan.target));
    const matching = plan.pieces.flatMap((_, index) => plan.destinations.filter(place => actOutMatches(word, plan, index, place)));
    assert.deepEqual(matching, [plan.target]);
    if (word.scene.action === 'eat') {
      assert.equal(new Set(plan.pieces.map(piece => piece.food)).size, 3);
      assert.ok(plan.pieces.every(piece => hasArt(piece.food)));
      const questions = createSession('hebrew', { ...DEFAULT_SETTINGS, reading: 'sentences' }, rng(14));
      const alternatives = ANIMAL_STORIES.filter(w => w.family === word.family && w !== word).slice(0, 2);
      questions[0] = { ...questions[0], word, actOut: true, prompt: actOutPrompt(word), options: [word, ...alternatives] };
      const right = plan.pieces.findIndex(piece => piece.food === word.scene.food);
      const raw = packRound({id, mission:'hebrew', reading:'sentences', questions, index:0, resolved:true, attempted:[], helped:[], counted:[], actOutMoves:[(right + 1) % 3, right]});
      const restored = unpackRound(raw);
      assert.equal(restored.questions[0].prompt, 'act-out-feed');
      assert.deepEqual(restored.actOutMoves, [right]);
    } else if (word.scene.anchor) {
      assert.equal(plan.pieces.length, 2);
      assert.ok(plan.pieces.every(piece => hasArt(piece.object)));
      assert.equal(actOutPrompt(word), 'act-out-move-animal');
      const right = plan.pieces.findIndex(piece => piece.object === word.scene.object);
      const otherPlace = plan.destinations.find(destination => destination !== plan.target);
      assert.ok(!actOutMatches(word, plan, right, otherPlace));
      assert.ok(!actOutMatches(word, plan, 1 - right, plan.target));
      assert.ok(actOutMatches(word, plan, right, plan.target));
      const questions = createSession('hebrew', { ...DEFAULT_SETTINGS, reading: 'sentences' }, rng(14));
      const alternatives = ANIMAL_STORIES.filter(w => w.family === word.family && w !== word).slice(0, 2);
      questions[0] = { ...questions[0], word, actOut: true, prompt: actOutPrompt(word), options: [word, ...alternatives] };
      const raw = packRound({ id, mission: 'hebrew', reading: 'sentences', questions, index: 0, resolved: true, attempted: [], helped: [], counted: [], actOutMoves: [1 - right, right] });
      const restored = unpackRound(raw);
      assert.equal(restored.questions[0].word.id, word.id);
      assert.equal(restored.questions[0].prompt, 'act-out-move-animal');
      assert.deepEqual(restored.actOutMoves, [right]);
    } else assert.equal(plan.pieces.length, 1);
  }
});

test('Watering and opening a door check the target and preserve a resolved story', () => {
  const id = 'acbc2aa9-6053-4a28-a509-84bd3a4f503d';
  const passages = PLAYABLE_STORIES.filter(word => ['water', 'enter'].includes(word.scene.action));
  assert.equal(passages.length, 4);
  for (const word of passages) {
    assert.ok(word.he.split(' ').length <= 3);
    assert.ok(canActOut(word));
    const plan = actOutPlan(word, id);
    assert.deepEqual(actOutPlan(word, id), plan);
    assert.equal(plan.pieces.length, 1);
    assert.equal(plan.target, word.scene.object);
    assert.equal(plan.destinations.length, 2);
    for (const destination of plan.destinations) assert.equal(actOutMatches(word, plan, 0, destination), destination === plan.target);
    const prompt = word.scene.action === 'water' ? 'act-out-water' : 'act-out-door';
    assert.equal(actOutPrompt(word), prompt);
    const questions = createSession('hebrew', { ...DEFAULT_SETTINGS, reading: 'sentences' }, rng(14));
    questions[0] = { ...questions[0], word, actOut: true, prompt, options: [word, ...passages.filter(other => other !== word).slice(0, 2)] };
    const raw = packRound({ id, mission: 'hebrew', reading: 'sentences', questions, index: 0, resolved: true, attempted: [], helped: [], counted: [], actOutMoves: [0] });
    const restored = unpackRound(raw);
    assert.equal(restored.questions[0].word.id, word.id);
    assert.equal(restored.questions[0].prompt, prompt);
    assert.deepEqual(restored.actOutMoves, [0]);
  }
});

test('New short-story rounds introduce new actions and rotate through all playable scenes', () => {
  const prior = readingWords('sentences').filter(word => !actionIds.has(word.id));
  const seen = new Set();
  let practice = sanitizeReadingPractice({ recent: { sentences: prior.map(word => word.id) } });
  const learning = {};
  const introductions = new Set(['water', 'enter', 'swim', 'sleep']);
  for (let i = 0; i < PLAYABLE_STORIES.length; i++) {
    const questions = createSession('hebrew', { reading: 'sentences', readingRecent: practice.recent.sentences, learning }, rng(i + 22));
    assert.equal(questions.length, 6);
    const story = questions.find(q => actionIds.has(q.answer));
    assert.ok(story && !seen.has(story.answer));
    if (introductions.size) assert.ok(introductions.delete(story.word.scene.action));
    seen.add(story.answer);
    learning[`read:${story.answer}`] = { seen: 1, last: Date.now(), independent: 1, days: [] };
    practice = finishReadingPractice(practice, 'sentences', questions.map(q => q.word));
  }
  assert.deepEqual(seen, actionIds);
});

test('Saved short stories keep the same props and only valid, distinct placements', () => {
  const questions = createSession('hebrew', { ...DEFAULT_SETTINGS, reading: 'sentences' }, rng(3));
  const word = additions.find(word => word.scene.kind === 'arrangement' && word.scene.count === 3);
  const index = 4;
  const id = '2ac22275-6605-4c48-a858-53e6a49c26ee';
  const alternatives = additions.filter(option => option.family === word.family && option !== word).slice(0, 2);
  questions[index] = { ...questions[index], word, options: [word, ...alternatives] };
  const raw = packRound({ id, mission: 'hebrew', reading: 'sentences', questions, index, attempted: [], helped: [], counted: [], actOutMoves: [0, 0, 2, 3, 99, '1'] });
  assert.equal(unpackRound(raw).questions[index].actOut, undefined);
  raw.questions[index].actOut = true;
  const restored = unpackRound(raw);
  assert.equal(restored.questions[index].actOut, true);
  assert.equal(restored.questions[index].prompt, 'act-out');
  assert.deepEqual(restored.actOutMoves, [0, 2]);
  assert.deepEqual(unpackRound({ ...raw, resolved: true, actOutMoves: [2] }).actOutMoves, [2, 0, 1]);
});
