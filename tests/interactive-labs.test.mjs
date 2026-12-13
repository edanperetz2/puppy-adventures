import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLIPS } from '../dist/content.js';
import { TRIAL_AREAS } from '../dist/trial-path.js';
import { readTrialStudio, saveTrialShow } from '../dist/trial-theater.js';
import { newLab, labMove, iceSize, projection, dropPoint, boatResult, specimens, band } from '../dist/lab-model.js';
import { labScene } from '../dist/lab-scenes.js';

function observe(id, state, previous) {
  const view = labScene(id,state,previous);
  assert.ok(CLIPS[view.voice]?.text, view.voice);
  assert.ok(view.message && view.prompt);
  assert.doesNotMatch(view.scene + view.tools,/undefined|NaN|data-trial-choice|data-trial-next/);
  return view;
}
function experiment(id, answers) {
  let state = newLab(id,answers);
  observe(id,state);
  return (action,value) => {
    if (action) {
      const before = Object.freeze(state);
      state = labMove(id,before,action,value);
      observe(id,state,before);
    }
    return state;
  };
}

test('free play follows ten guided activities without changing the six saved answers', () => {
  let count = 0;
  for (const area of TRIAL_AREAS) for (const game of area.games) {
    const expected = !game.studio && area.id !== 'numbers';
    assert.equal(Boolean(newLab(game.id)),expected);
    if (!expected) continue;
    count++;
    const answers = Object.freeze(game.steps.map(s => s.correct?.[0] || s.choices[0].id));
    assert.equal(answers.length,6);
    const play = experiment(game.id,answers);
    assert.equal(play('next'),play());
    if (game.id === 'liquids') assert.equal(play().soap,answers[2]);
    if (game.id === 'shadow') assert.equal(play().actor,answers[4]);
    if (game.id === 'concert') assert.equal(play().guest,answers[3]);
  }
  assert.equal(count,10);
});

test('tap or drop each sample once, then take it back out', () => {
  const play = experiment('floating');
  for (const sample of Object.keys(specimens)) play('sample',sample);
  const {scene} = observe('floating',play());
  assert.equal(scene.match(/lab-wet afloat/g).length,3);
  assert.equal(scene.match(/lab-wet sunk/g).length,2);
  const full = play();
  assert.equal(play('sample','constructor'),full);
  assert.deepEqual(play('sample','duck').items,['cork','rock','wood','key']);
  assert.equal(full.items.length,5);
  assert.deepEqual(newLab('floating').items,[]);
});

test('soap selection starts fresh and stirring mixes only the selected glass', () => {
  const play = experiment('liquids');
  assert.match(observe('liquids',play('stir')).scene,/data-state="mixed"/);
  assert.equal(play('soap','b').soap,null);
  assert.doesNotMatch(observe('liquids',play('stir')).scene,/data-state="mixed"/);
  assert.equal(play('soap','a').stirred,false);
  assert.equal(observe('liquids',play('stir')).scene.match(/data-state="mixed"/g).length,1);
});

test('water leaves grains in place and soap sends them out from the actual contact point', () => {
  const play = experiment('pepper');
  assert.equal(play('drop',{x:35,y:71}).scattered,false);
  assert.ok(Math.hypot(dropPoint(0,0).x-50,dropPoint(0,0).y-50)<=37.001);
  play('tool','soap');
  for (const pt of [{x:50,y:50},{x:3,y:6},{x:35,y:71},{x:88,y:52}]) {
    const state = play('drop',pt), {x,y} = state.touch;
    const grains = [...observe('pepper',state).scene.matchAll(/--gx:([\d.]+)%;--gy:([\d.]+)%;--ex:([\d.]+)%;--ey:([\d.]+)%/g)];
    assert.equal(grains.length,39);
    for (const grain of grains) {
      const [,gx,gy,ex,ey] = grain.map(Number);
      const radius = Math.hypot(ex-50,ey-50);
      assert.ok(radius >= 39.98 && radius <= 45.02);
      assert.ok(Math.hypot(ex-x,ey-y)>Math.hypot(gx-x,gy-y));
      assert.ok(Math.abs((gx-x)*(ey-y)-(gy-y)*(ex-x)) < 1.5);
      assert.ok((gx-x)*(ex-x)+(gy-y)*(ey-y) > 0);
    }
    assert.equal(play('drop',{x:44,y:55}),state);
    assert.equal(play('fresh').touch,null);
  }
});

test('time can be rewound and the cube in warm water disappears first', () => {
  const play = experiment('melting');
  for (let t=0; t<=8; t++) {
    assert.equal(play('time',t).time,t);
    assert.ok(iceSize(t,true)<=iceSize(t,false));
    for (const warm of [true,false]) {
      assert.ok(iceSize(t,warm)>=0 && iceSize(t,warm)<=1);
      if (t) assert.ok(iceSize(t,warm)<=iceSize(t-1,warm));
    }
  }
  assert.equal(iceSize(4,true),0);
  assert.equal(iceSize(4,false),.5);
  assert.equal(iceSize(8,false),0);
  assert.equal(play('time',9).time,8);
  assert.deepEqual(play('time',0),newLab('melting'));
});

test('projected height falls with distance and switching the light off hides only the shadow', () => {
  const play = experiment('shadow');
  for (let d=0; d<=100; d++) {
    const {scale, fraction} = projection(d);
    assert.ok(Math.abs(scale*fraction-1)<1e-6);
    if (d) assert.ok(scale<projection(d-1).scale);
  }
  play('actor','rabbit'); play('distance',91);
  assert.doesNotMatch(observe('shadow',play('lamp')).scene,/tsc-shade/);
  assert.match(observe('shadow',play('lamp')).scene,/tsc-shade/);
  assert.deepEqual(play(),{actor:'rabbit',distance:91,light:true});
});

test('the same clay sinks as a ball and floats as a boat', () => {
  const play = experiment('boat-shape');
  assert.equal(boatResult(play('launch')),'sink');
  assert.equal(boatResult(play('hull','wide')),'dry');
  assert.equal(boatResult(play('launch')),'float');
  assert.equal(play('load',1).count,0);
});

test('all three boats flood at their own capacity and must be lifted before recovery', () => {
  for (const [hull,limit] of [['narrow',3],['wide',6],['roomy',9]]) {
    const play = experiment('boat-load');
    play('hull',hull); play('launch');
    assert.equal(play('load',-1).count,0);
    for (let i=1; i<limit; i++) assert.equal(boatResult(play('load',1)),'float');
    const full = play('load',1);
    assert.equal(boatResult(full),'flooded');
    assert.equal(play('load',-1),full);
    assert.equal(play('hull','roomy'),full);
    assert.equal(boatResult(play('lift')),'dry');
    assert.equal(play('load',-1).count,limit-1);
    assert.equal(boatResult(play('launch')),'float');
  }
});

test('a delivery must arrive before the next load is available', () => {
  const play = experiment('boat-delivery');
  const flooded = play('launch');
  assert.equal(play('sail'),flooded);
  assert.equal(play('next-cargo'),flooded);
  for (const [hull,count] of [['wide',6],['roomy',2],['narrow',3]]) {
    play('lift'); play('hull',hull);
    assert.equal(play('sail').sent,false);
    play('launch');
    const sent = play('sail');
    assert.equal(sent.sent,true);
    assert.equal(play('lift'),sent);
    assert.equal(play('next-cargo').count,count);
  }
});

test('a pass requires a different catcher and remains playable beyond the spoken numbers', () => {
  const play = experiment('visit');
  for (let i=1; i<=24; i++) {
    const before = play();
    assert.equal(play('pass',before.holder),before);
    assert.equal(play('pass',i%2 ? 'luli' : 'tofi').passes,i);
    assert.equal(play().previous,before.holder);
  }
});

test('play back up to six sounds in order, stop and revise the last note', () => {
  const play = experiment('concert');
  assert.equal(play('play').playing,-1);
  assert.equal(play('guest','duck').guest,'duck');
  const score = [...band,'guitar','drum'];
  for (const instrument of score) play('note',instrument);
  assert.deepEqual(play('note','flute').score,score);
  const first = play('play');
  assert.equal(play('undo'),first);
  assert.equal(play('guest','rabbit'),first);
  for (let i=0; i<score.length; i++) {
    assert.equal(play().playing,i);
    const view = observe('concert',play());
    assert.match(view.scene,/lab-notes/);
    assert.match(view.tools,new RegExp(`aria-label="${i+1} · [^"]+" aria-current="step"`));
    play('beat');
  }
  assert.equal(play().playing,-1);
  play('play'); play('stop');
  assert.equal(play('beat').playing,-1);
  assert.deepEqual(play('undo').score,score.slice(0,-1));
});

test('studio scenery survives saving, with the original stage for old or unknown sets', () => {
  const old = { id:crypto.randomUUID(), actor:'luli', script:['dance'] };
  const memory = readTrialStudio({ draft:old, shows:[old] });
  assert.deepEqual(memory.draft,old);
  for (const set of ['garden','night']) {
    memory.draft.set = set;
    saveTrialShow(memory);
    const loaded = readTrialStudio(JSON.parse(JSON.stringify(memory)));
    assert.deepEqual(loaded.shows,[{...old,set}]);
    assert.equal(loaded.draft.set,set);
  }
  assert.deepEqual(readTrialStudio({ draft:{...old,set:'other'} }).draft,old);
});
