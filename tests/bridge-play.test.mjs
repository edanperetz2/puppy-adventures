import test from 'node:test';
import assert from 'node:assert/strict';
import { bridgePlay as bridge } from '../dist/bridge-play.js';

function generator(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function context(data, index = 0) {
  return { data, index, nikud: false, solved: false, helped: 0, awards: 0,
    say(...clips) { this.cue = clips; }, help() { this.helped++; }, save() {}, render() {},
    solve() { this.awards++; this.solved = true; } };
}

test('each bridge round offers six progressively longer crossings, with multiple layouts and no dead ends', () => {
  const rounds = new Set(), shelves = new Set(), firstGaps = new Set();
  const rng = generator(2026);
  for (let round = 0; round < 150; round++) {
    const data = bridge.create(rng);
    assert.ok(bridge.valid(data));
    assert.equal(data.steps.length, 6);
    rounds.add(data.steps.map(step => step.goal).join('-'));
    for (const [index, step] of data.steps.entries()) {
      shelves.add(step.shelf.join('-'));
      const initialGap = step.goal - step.starter;
      if (index === 0) firstGaps.add(initialGap);
      const visit = remaining => {
        const fitting = step.shelf.filter(n => n <= remaining);
        if (!remaining) return 1;
        assert.ok(fitting.length, `dead end at ${remaining}, lengths ${step.shelf}`);
        return fitting.reduce((total, n) => total + visit(remaining - n), 0);
      };
      assert.ok(visit(initialGap) >= (initialGap === 1 ? 1 : 2));
      if (index > 0 && step.goal === 5) assert.deepEqual(step.shelf.toSorted(), [1, 2, 3, 4]);
    }
  }
  assert.ok(rounds.size >= 5);
  assert.ok(shelves.size > 15);
  assert.deepEqual([...firstGaps].sort(), [1, 2]);
});

test('a too-long board and undo preserve the bridge, even after restoring an unfinished step', () => {
  const data = bridge.create(generator(41), true);
  const c = context(data);
  bridge.act(c, 'plank', '1');
  bridge.act(c, 'plank', '2');
  assert.equal(c.helped, 1);
  assert.deepEqual(data.steps[0].built, [1]);
  assert.deepEqual(bridge.cue(c), ['bridge-goal', 'number-' + data.steps[0].goal, 'bridge-shorter']);
  assert.equal(c.awards, 0);
  const copy = JSON.parse(JSON.stringify(data));
  assert.equal(bridge.valid(copy), true);
  const resumed = context(copy);
  bridge.act(resumed, 'undo-plank');
  assert.deepEqual(copy.steps[0].built, []);
  assert.equal(copy.steps[0].tooLong, 0);
  assert.match(bridge.view(resumed), /בחרי קרש לגשר/);
  bridge.act(resumed, 'plank', '2');
  assert.deepEqual(resumed.cue, ['bridge-cross']);
  assert.ok(resumed.solved);
  assert.match(bridge.view(resumed), /rb-crossed/);
  bridge.act(resumed, 'plank', '2');
  bridge.act(resumed, 'undo-plank');
  assert.equal(resumed.awards, 1);
  assert.deepEqual(copy.steps[0].built, [2]);
  const invalid = structuredClone(copy);
  invalid.steps[0].built.push(2);
  assert.equal(bridge.valid(invalid), false);
});

test('two different ways to span five produce the matching equation and crossing, independently of board order', () => {
  const data = bridge.create(generator(27));
  const index = data.steps.findIndex(step => step.goal === 5);
  assert.ok(index > 0);
  for (const parts of [[1, 4], [3, 2]]) {
    const c = context(structuredClone(data), index);
    for (const length of parts) bridge.act(c, 'plank', String(length));
    assert.equal(c.awards, 1);
    assert.ok(bridge.valid(c.data));
    assert.ok(bridge.view(c).includes(parts.join(' + ') + ' = <strong>5</strong>'));
  }
});
