import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanJourney, journeyQuestions, newJourney, resumeJourney } from '../dist/journey.js';
import { mountJourney } from '../dist/journey-view.js';
import { scienceGames, mountShadowPlay } from '../dist/trial-science.js';
import { restoreTrialRound } from '../dist/trial-path.js';
import { trialRecording } from '../dist/trial-voice.js';

const saved = value => JSON.parse(JSON.stringify(value));

function readPage(plan) {
  let click, snapshot;
  const observations = [], completions = [];
  const host = {
    addEventListener(name, listener) { if (name === 'click') click = listener; },
    querySelector() { return null; },
  };
  const controller = mountJourney(host, {
    plan, speak() {}, onSave(value) { snapshot = saved(value); },
    onObservation(info, type) { observations.push([info.item, type]); },
    onComplete(value) { completions.push(value.id); },
  });
  return {
    get html() { return host.innerHTML; },
    resume() { return resumeJourney(snapshot); },
    tap(j, data) { click({ target: { closest: () => ({dataset: {j, ...data}}) } }); },
    observations, completions, destroy: controller.destroy,
  };
}

test('stamping the first page is optional, editable and saved separately from answers', () => {
  const plan = newJourney('stories','grandma-letter');
  const page = readPage(plan);
  assert.doesNotMatch(page.html,/data-j="stamp"|letter-pencil/);
  page.tap('answer',{answer:'pencil'});
  assert.equal(page.html.match(/data-j="stamp"/g).length,3);
  const answers = saved(page.observations);
  for (const stamp of ['rainbow','boat','rocket']) {
    page.tap('stamp',{stamp});
    assert.equal(page.resume().letterStamp,stamp);
    assert.ok(page.html.includes(`data-imprint="${stamp}"`));
    assert.ok(page.html.includes(`data-stamp="${stamp}" aria-pressed="true"`));
  }
  page.tap('stamp',{stamp:'__proto__'});
  assert.equal(page.resume().letterStamp,'rocket');
  assert.deepEqual(page.observations, answers);
  assert.deepEqual(page.completions,[]);
  assert.equal(page.resume().index,0);
  assert.equal(page.resume().state.resolved,true);
  assert.equal(page.resume().id,plan.id);
  page.destroy();
});

test('the picture only includes completed pages on either route and a reply follows the last answer', () => {
  for (const storyRoute of [0,1]) {
    const plan = {...newJourney('stories','grandma-letter'), storyRoute, letterStamp:'boat', index:1};
    const tasks = journeyQuestions(plan);
    assert.equal(tasks.length,6);
    const early = readPage(cleanJourney(plan));
    assert.doesNotMatch(early.html,/class="letter-(sun|heart|flowers|clouds|butterfly)"/);
    early.destroy();
    const page = readPage(resumeJourney({...plan,index:5}));
    assert.match(page.html,/data-imprint="boat"/);
    for (const item of ['sun','clouds','butterfly']) assert.equal(page.html.includes(`class="letter-${item}"`), storyRoute === 0);
    for (const item of ['heart','flowers']) assert.equal(page.html.includes(`class="letter-${item}"`), storyRoute === 1);
    assert.doesNotMatch(page.html,/letter-reply/);
    page.tap('answer',{answer:'sun'});
    assert.doesNotMatch(page.html,/letter-reply/);
    assert.ok(page.resume().helped.includes(5));
    page.tap('answer',{answer:'star'});
    assert.match(page.html,/letter-reply/);
    const reopened = readPage(page.resume());
    assert.match(reopened.html,/data-imprint="boat"/);
    assert.match(reopened.html,/letter-reply/);
    assert.deepEqual(reopened.completions,[]);
    reopened.tap('next');
    assert.deepEqual(reopened.completions,[plan.id]);
    page.destroy(); reopened.destroy();
  }
});

test('legacy pages work without stamps and unrelated or malformed stamps are discarded', () => {
  const legacy = {...newJourney('stories','grandma-letter'),length:10,index:9};
  for (const letterStamp of [undefined,{},['rocket'],'__proto__','bad" onclick="x']) {
    const plan = cleanJourney({...legacy, letterStamp});
    assert.equal(plan.letterStamp,undefined);
    const page = readPage(plan);
    assert.match(page.html,/letter-delivery/);
    assert.doesNotMatch(page.html,/data-imprint|undefined|onclick/);
    page.destroy();
  }
  const picnic = {...newJourney('stories','picnic'),index:1,letterStamp:'rocket'};
  assert.equal(cleanJourney(picnic).letterStamp,undefined);
  const book = readPage(cleanJourney(picnic));
  assert.doesNotMatch(book.html,/letter-(paper|stamps|desk)/);
  book.destroy();
});

const shadow = scienceGames.find(g => g.id === 'shadow');
test('both shadow layouts compare the chosen puppet only after observing both distances', () => {
  for (const seed of [0,1]) for (const actor of ['cat','rabbit']) {
    const answers = ['lamp','near','far','near',actor,'far'];
    for (const [i, step] of shadow.steps.entries()) {
      const history = answers.slice(0,i);
      assert.doesNotMatch(step.scene(history,null,seed),/tsc-compare|tsc-handle/);
      const scene = step.scene(history,answers[i],seed);
      const compare = [2,3,5].includes(i);
      assert.equal(scene.includes('tsc-handle'),compare);
      if (!compare) continue;
      const options = [...scene.matchAll(/name="shadow-position" value="(\w+)" (checked)?/g)];
      assert.deepEqual(options.map(m=>m[1]),seed ? ['far','near'] : ['near','far']);
      assert.deepEqual(options.filter(m=>m[2]).map(m=>m[1]),[answers[i]]);
      const shapes = [...scene.matchAll(/tsc-shade"[^>]+><path d="([^"]+)"/g)].map(m => m[1]);
      assert.equal(shapes.length,3);
      assert.equal(new Set(shapes).size,1);
      const draft = {version:1,seed,variant:0,answers:history,selected:answers[i],finished:false};
      assert.deepEqual(restoreTrialRound(shadow,saved(draft)),draft);
    }
  }
});

test('puppet drag projects continuously and snaps to the same stops as the recorded tap explanations', () => {
  for (const flipped of [true,false]) {
    const ctrl = new AbortController(), handle = new EventTarget(), room = new EventTarget();
    const values = new Map(), heard = [];
    const rig = { dataset:{range:'near'}, getBoundingClientRect:()=>({width:400}),
      classList:{contains:()=>flipped, add(){}, remove(){}},
      style:{ setProperty:(k,v)=>values.set(k,v), removeProperty:k=>values.delete(k) } };
    handle.setPointerCapture = () => {};
    room.querySelector = selector => {
      if (selector === '.tsc-handle') return handle;
      if (selector === '.tsc-rig') return rig;
      return { click() {
        const e = new Event('change');
        Object.defineProperty(e,'target',{value:{name:'shadow-position',value:selector.match(/value="(\w+)"/)[1]}});
        room.dispatchEvent(e);
      } };
    };
    mountShadowPlay(room, line => heard.push(trialRecording(line)), ctrl.signal);
    const move = (type,dx) => handle.dispatchEvent(Object.assign(new Event(type),{clientX:200+(flipped?-dx:dx),pointerId:4,isPrimary:true,button:0}));
    move('pointerdown',0);
    move('pointermove',48);
    assert.equal(values.get('--pos'),'48%');
    assert.equal(values.get('--projection'),'0.625');
    move('pointercancel',48);
    assert.equal(heard.length,0);
    assert.equal(values.size,0);
    move('pointerdown',0);
    move('pointermove',125);
    assert.equal(values.get('--pos'),'61%');
    move('pointerup',125);
    assert.equal(rig.dataset.range,'far');
    move('pointerdown',0); move('pointermove',-120); move('pointerup',-120);
    assert.equal(rig.dataset.range,'near');
    assert.deepEqual(heard,[trialRecording(shadow.steps[5].result),trialRecording(shadow.steps[3].result)]);
    ctrl.abort();
  }
});
