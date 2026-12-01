import { readingWords } from './reading.js';
import { shuffle } from './answer-order.js';
import { CAPTION_HINT, CAPTION_PROMPT } from './reading-nature.js';
import { art } from './art.js';

const scenes = readingWords('sentences').filter(word => word.family?.startsWith('world-home-'));
const positions = ['on','under','near'];
const sceneIds = new Set(scenes.map(word => word.id));
export function sameStage(a,b) {
  return sceneIds.has(a?.id) && sceneIds.has(b?.id) && a.family === b.family &&
    a.scene.anchor === b.scene.anchor && a.scene.color === b.scene.color;
}
export function addDirectorTurn(questions, recent = [], rng = Math.random) {
  const open = questions.map((q,i) => !q.actOut && q.word.scene.kind !== 'moment' ? i : -1).filter(i => i >= 0);
  const follow = open.at(-1);
  const slot = shuffle(open.filter(i => i <= follow - 2 && i > 0),rng)[0] ?? open[0];
  if (follow <= slot) return;
  const stageKey = w => [w.family,w.scene.anchor,w.scene.color].join('/');
  const used = new Set(questions.flatMap(q => q.options.map(stageKey)));
  const pool = shuffle(scenes.filter(w => !used.has(stageKey(w))),rng);
  const pick = candidates => candidates.find(w => !recent.includes(w.id)) || candidates[0];
  const firstBalloon = !recent.length && pool.find(w => w.id === 'picture-world-balloon-green-under-chair');
  const word = firstBalloon || pick(pool);
  const later = pick(pool.filter(w => w.scene.object !== word.scene.object && w.scene.anchor !== word.scene.anchor && w.scene.position === word.scene.position));
  for (const [index, target, director] of [[slot,word,true],[follow,later,false]]) {
    const options = shuffle(scenes.filter(w => sameStage(w,target)),rng);
    Object.assign(questions[index], {word:target,answer:target.id,options, director, followDirector:!director,
      direction:director ? undefined : 'picture-sentence', prompt:director ? 'story-clue-direct' : CAPTION_PROMPT,
      hint:director ? 'story-clue-direct' : CAPTION_HINT});
  }
}

export function directStory(questions, index, id) {
  const q = questions[index];
  const word = q?.director && q.options.find(w => w.id === id);
  if (!word) return false;
  q.word = word;
  q.answer = id;
  const next = questions.slice(index+1).find(item => item.followDirector);
  const target = next?.options.find(w => w.scene.position === word.scene.position);
  if (target) { next.word = target; next.answer = target.id; }
  return true;
}

export function directorView(q, nikud) {
  return `<div class="director-scene caption-picture" role="img" aria-label="${q.word.he}">${art(q.word.id)}</div>
    <div class="director-options" role="group" aria-label="בחירת מקום">${q.options.map(word => {
      const label = (nikud ? word.pointed : word.he).split(' ').slice(-2).join(' ').replace(/\.$/u,'');
      return `<button type="button" class="secondary-button" data-action="direct-story" data-word="${word.id}" aria-pressed="${word.id === q.answer}">${label}</button>`;
    }).join('')}</div>`;
}

export function animateDirectorMove(previous, current) {
  if (!previous || !current) return;
  for (const attr of ['x','y','width','height']) {
    const from = previous.getAttribute(attr), to = current.getAttribute(attr);
    if (from === to) continue;
    const move = document.createElementNS('http://www.w3.org/2000/svg','animate');
    move.setAttribute('attributeName',attr); move.setAttribute('from',from); move.setAttribute('to',to);
    move.setAttribute('dur','0.35s'); move.setAttribute('begin','indefinite'); current.append(move); move.beginElement?.();
  }
}

export function isDirectorStage(word, options) {
  return options.length === 3 && options.every(w => sameStage(w,word)) &&
    positions.every(position => options.some(w => w.scene.position === position));
}
