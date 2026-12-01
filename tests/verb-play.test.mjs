import assert from 'node:assert/strict';
import test from 'node:test';
import { verbPlay } from '../dist/verb-play.js';
import { hasArt } from '../dist/art.js';
import { distinctSpokenWords } from '../dist/english-listening-contrast.js';

function seeded(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

test('six listening turns introduce all four verbs then transfer two to different animals', () => {
  const patterns = new Set();
  for (let seed = 0; seed < 200; seed++) {
    const data = verbPlay.create(seeded(seed));
    const turns = data.turns;
    assert.ok(verbPlay.valid(JSON.parse(JSON.stringify(data))));
    assert.equal(turns.length, 6);
    assert.equal(new Set(turns.slice(0, 4).map(turn => turn.verb)).size, 4);
    assert.equal(turns.filter(turn => turn.choices[0] === turn.verb).length, 3);
    for (const [index, turn] of turns.entries()) {
      assert.equal(turn.phase, index < 4 ? 'model' : 'choose');
      assert.equal(turn.choices.length, 2);
      assert.ok(distinctSpokenWords(turn.choices[0], turn.choices[1]));
      if (index) assert.notEqual(turns[index - 1].verb, turn.verb);
      if (index) assert.deepEqual(verbPlay.cue({ data, index }), ['movement-en-' + turn.verb]);
      if (index >= 4) assert.notEqual(turns.find(first => first.verb === turn.verb).actor, turn.actor);
      for (const verb of turn.choices) {
        const prefix = turn.actor === 'duck' || verb === 'swim' ? 'story-animal' : 'action';
        assert.ok(hasArt(`${prefix}-${turn.actor}-${verb}`));
      }
    }
    patterns.add(turns.map(turn => turn.verb + turn.choices.indexOf(turn.verb)).join(' '));
  }
  assert.ok(patterns.size > 120);
  const replay = verbPlay.create(seeded(42), false);
  assert.ok(verbPlay.valid(replay));
  assert.ok(replay.turns.every(turn => turn.phase === 'choose'));
});

test('spoken demonstrations, retries and requested help remain local to the active step', () => {
  const data = verbPlay.create(seeded(3));
  const heard = [];
  let saves = 0, helps = 0, solves = 0;
  const ctx = { data, index: 0, solved: false, nikud: false, say: (...keys) => heard.push(keys),
    save: () => saves++, render() {}, help: () => helps++, solve() { this.solved = true; solves++; } };
  const turn = data.turns[0];
  const word = 'movement-en-' + turn.verb;
  assert.deepEqual(verbPlay.cue(ctx), ['movement-watch', word]);
  assert.match(verbPlay.view(ctx), /verb-ready/);
  assert.doesNotMatch(verbPlay.view(ctx), /data-play="verb-answer"/);
  verbPlay.act(ctx, 'verb-answer', turn.verb);
  assert.equal(solves, 0);

  verbPlay.act(ctx, 'verb-ready');
  assert.deepEqual(heard.at(-1), ['movement-listen', word]);
  const choices = verbPlay.view(ctx);
  assert.equal([...choices.matchAll(/data-play="verb-answer"/g)].length, 2);
  assert.doesNotMatch(choices, /class="verb-spoken-word"/);
  assert.doesNotMatch(choices.replace(/<[^>]+>/g, ''), /[\u05b0-\u05c7]/u);

  verbPlay.act(ctx, 'verb-answer', turn.choices.find(verb => verb !== turn.verb));
  assert.deepEqual(heard.at(-1), ['try-again', word]);
  assert.equal(helps, 2, 'the modeled example and subsequent incorrect attempt both signal assistance');
  assert.ok(verbPlay.valid(JSON.parse(JSON.stringify(data))));
  verbPlay.act(ctx, 'verb-model');
  assert.equal(helps, 3);
  assert.deepEqual(verbPlay.cue(ctx), ['movement-watch', word]);
  verbPlay.act(ctx, 'verb-ready');
  assert.ok(saves >= 4);
  verbPlay.act(ctx, 'verb-answer', 'nonsense');
  assert.equal(solves, 0);
  verbPlay.act(ctx, 'verb-answer', turn.verb);
  verbPlay.act(ctx, 'verb-answer', turn.verb);
  assert.equal(solves, 1);
  assert.deepEqual(heard.at(-1), [word]);
  assert.deepEqual(verbPlay.cue(ctx), [word]);
  assert.match(verbPlay.view(ctx), /class="verb-spoken-word"/);
});

test('malformed saved actors, choices and duplicate target words are rejected', () => {
  for (const change of [
    data => { data.turns.pop(); },
    data => { data.turns[0].actor = 'constructor'; },
    data => { data.turns[1].choices = [data.turns[1].verb, data.turns[1].verb]; },
    data => { data.turns[1] = data.turns[0]; },
    data => { data.turns[0].phase = 'finished'; },
    data => { data.turns[5].actor = data.turns.find(turn => turn.verb === data.turns[5].verb).actor; },
  ]) {
    const data = verbPlay.create(seeded(11));
    change(data);
    assert.equal(verbPlay.valid(data), false);
  }
  assert.equal(verbPlay.valid(null), false);
});
