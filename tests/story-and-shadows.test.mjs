import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanJourney, journeyQuestions, newJourney, resumeJourney } from '../dist/journey.js';
import { STORIES } from '../dist/journey-content.js';
import { CLIPS, WORDS } from '../dist/content.js';
import { hasArt } from '../dist/art.js';
import { STORY_CHOICES, storyPicture } from '../dist/story-choices.js';
import { storyEnding, startEnding } from '../dist/living-stories.js';
import { mountJourney } from '../dist/journey-view.js';
import { scienceGames, mountShadowPlay } from '../dist/trial-science.js';
import { restoreTrialRound } from '../dist/trial-path.js';
import { trialRecording } from '../dist/trial-voice.js';

const saved = value => JSON.parse(JSON.stringify(value));

function readPage(plan) {
  let click, snapshot;
  const observations = [], completions = [], sounds = [];
  const host = {
    addEventListener(name, listener) { if (name === 'click') click = listener; },
    querySelector() { return null; },
  };
  const controller = mountJourney(host, {
    plan, speak(key) { sounds.push(key); }, playInstrument(id) { sounds.push(id); }, onSave(value) { snapshot = saved(value); },
    onObservation(info, type) { observations.push([info.item, type]); },
    onComplete(value) { completions.push(value.id); },
  });
  return {
    get html() { return host.innerHTML; },
    resume() { return resumeJourney(snapshot); },
    tap(j, data) { click({ target: { closest: () => ({dataset: {j, ...data}}) } }); },
    observations, completions, sounds, destroy: controller.destroy,
  };
}

test('each of the other ten books offers three recorded, changeable pictures after the first answer', () => {
  assert.deepEqual(Object.keys(STORY_CHOICES).sort(), STORIES.filter(s => !s.stamps).map(s => s.id).sort());
  for (const [book, choices] of Object.entries(STORY_CHOICES)) {
    assert.equal(new Set(choices).size, 3);
    const plan = newJourney('stories', book);
    const before = journeyQuestions(plan);
    const page = readPage(plan);
    assert.doesNotMatch(page.html, /story-choice|story-play|data-keepsake/);
    page.tap('story-choice', {choice:choices[0]});
    assert.equal(plan.storyChoice, undefined);
    page.tap('answer', {answer:before[0].answer});
    const observations = saved(page.observations);
    assert.equal(page.html.match(/data-j="story-choice"/g).length, 3);
    assert.match(page.html, /data-j="next"/);
    for (const choice of choices) {
      assert.ok(hasArt(choice) && WORDS.some(word => word.id === choice && word.pointed) && CLIPS['he-' + choice]);
      page.tap('story-choice', {choice});
      assert.equal(page.sounds.at(-1), 'he-' + choice);
      assert.equal(page.resume().storyChoice, choice);
      assert.ok(page.html.includes(`data-choice="${choice}" aria-pressed="true"`));
      const draft = page.resume();
      assert.equal(draft.id, plan.id);
      assert.equal(draft.state.resolved, true);
      assert.deepEqual(journeyQuestions(draft), before);
      const next = readPage({...draft, index:1, state:{}});
      assert.ok(next.html.includes(`data-keepsake="${choice}"`));
      assert.doesNotMatch(next.html, /data-j="story-choice"|data-j="story-play"/);
      next.destroy();
    }
    page.tap('story-choice', {choice:'__proto__'});
    assert.equal(page.resume().storyChoice, choices.at(-1));
    assert.deepEqual(page.observations, observations);
    assert.deepEqual(page.completions, []);
    page.destroy();
  }
});

test('untrusted, misplaced or missing choices cannot break a saved story', () => {
  const plan = {...newJourney('stories', 'garden'), seed:1, storyChoice:'sunflower'};
  assert.equal(cleanJourney(plan).storyChoice, undefined);
  const later = {...plan, index:3};
  for (const storyChoice of ['pear', 'constructor', '__proto__', ['tulip'], {}, null, undefined]) {
    const draft = resumeJourney({...later, storyChoice});
    assert.equal(draft.storyChoice, undefined);
    assert.equal(storyPicture(draft), 'tulip');
    assert.equal(draft.index, 3);
    assert.equal(draft.id, later.id);
  }
  assert.equal(cleanJourney({...later, level:'grandma-letter'}).storyChoice, undefined);
  assert.equal(cleanJourney({...newJourney('sounds', 'sounds'), index:1, storyChoice:'flower'}).storyChoice, undefined);
});

test('the ending follows the actual route on every six-page and legacy ten-page story', () => {
  let routes = 0;
  for (const [book, choices] of Object.entries(STORY_CHOICES)) {
    const fresh = newJourney('stories', book);
    const paths = new Set();
    for (const variant of [{seed:0},{seed:1},{seed:2},{seed:3},{length:10},
        ...(book === 'lost-ball' ? [{seed:1,varietyFrom:undefined}] : [])]) {
      const plan = cleanJourney({...fresh, ...variant, index:(variant.length ?? 6) - 1, state:{resolved:true}});
      const questions = journeyQuestions(plan);
      const path = questions.map(q => q.key).join('|');
      if (paths.has(path)) continue;
      paths.add(path);
      if (questions.length === 6) routes++;
      const fallback = readPage(plan);
      assert.match(fallback.html, /data-j="story-play"/);
      assert.match(fallback.html, /data-j="next"/);
      fallback.tap('next');
      assert.deepEqual(fallback.completions,[plan.id]);
      fallback.destroy();
      for (const storyChoice of choices) {
        const draft = {...plan, storyChoice};
        const play = startEnding(), moves = [];
        for (let step = 0; step < 6; step++) {
          const view = storyEnding(draft, questions, play);
          assert.ok(view.html.includes(`data-keepsake="${storyChoice}"`));
          if (view.moves.has('again')) break;
          const [key, action] = [...view.moves].find(([,action]) => action.ok);
          assert.ok(view.html.includes(`data-move="${key}"`));
          if (action.sound?.startsWith('play-')) moves.push(action.sound.slice(5));
          else assert.ok(CLIPS[action.sound], action.sound);
          play.hits.push(key);
        }
        assert.ok(storyEnding(draft, questions, play).moves.has('again'));
        if (book === 'garden-concert') {
          const band = questions.map(q => q.page.target).filter(id => ['flute','drum','guitar','trumpet'].includes(id));
          assert.deepEqual(moves, [...band,storyChoice]);
        }
      }
    }
  }
  assert.equal(routes,30); // 29 current routes plus the original lost-ball path.
});

test('the lost ball carries the chosen symbol before and after moving it', () => {
  const plan = {...newJourney('stories', 'lost-ball'), seed:0, index:1, storyChoice:'heart'};
  const page = readPage(plan);
  assert.match(page.html, /class="story-source".*class="tale-ball"/);
  page.tap('place',{place:'on'});
  assert.match(page.html, /class="story-placed on"><span class="tale-ball"/);
  assert.equal(page.resume().storyChoice,'heart');
  page.destroy();
});

test('finding treasure, retrying, playing again or reopening cannot score another answer', () => {
  const plan = {...newJourney('stories','treasure-map'), index:5, storyChoice:'mountain'};
  const page = readPage(plan);
  assert.doesNotMatch(page.html,/data-move=/);
  page.tap('answer',{answer:'crown'});
  const snapshot = page.resume(), observations = saved(page.observations);
  page.tap('story-play',{move:'chest'});
  page.tap('story-play',{move:'tent'});
  assert.equal(page.sounds.at(-1),'try-again');
  assert.doesNotMatch(page.html,/data-move="chest"/);
  page.tap('story-play',{move:'mountain'});
  assert.match(page.html,/data-move="chest"/);
  page.tap('story-play',{move:'chest'});
  const success = page.html;
  assert.match(success,/data-move="again"/);
  page.tap('story-play',{move:'again'});
  assert.doesNotMatch(page.html,/data-move="again"/);
  for (const move of ['mountain','chest']) page.tap('story-play',{move});
  assert.equal(page.html,success);
  assert.deepEqual(page.resume(),snapshot);
  assert.deepEqual(page.observations, observations);
  assert.deepEqual(page.completions, []);
  page.destroy();
  const reopened = readPage(snapshot);
  assert.match(reopened.html,/data-move="mountain"/);
  assert.doesNotMatch(reopened.html,/data-move="again"/);
  reopened.tap('next');
  assert.deepEqual(reopened.completions,[plan.id]);
  reopened.destroy();
});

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
