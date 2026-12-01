import { hebrewText } from './hebrew-display.js';
import { choiceCount, SESSION_LENGTH } from './adventure.js?v=2.2.2-six';
import { answerShuffler, shuffle } from './answer-order.js';
import { art, uiIcon } from './art.js';
import { WORDS } from './reading.js';
import { seeded } from './journey.js';
import { STITCH_KEY, PIKACHU_KEY } from './profiles.js';
import { pikachuImage, stitchImage } from './companion-stickers.js';
export { PIKACHU_CALL_URL } from './companion-stickers.js';

export const PIKACHU_TITLE = 'מְחַפְּשׂוֹת עִם פִּיקָאצ׳וּ';
export const STITCH_TITLE = 'מְחַפְּשׂוֹת עִם סְטִיץ׳';
const FINISH = 'כָּל הַכָּבוֹד! מָצָאתְ אֶת כָּל הַתְּמוּנוֹת';
const words = new Map(WORDS.map(word => [word.id, word]));
const objects = ['ball', 'tree', 'fish', 'flower', 'apple', 'dog', 'sun', 'duck', 'rabbit', 'butterfly', 'cat', 'grapes'];
const animals = ['rabbit', 'frog', 'duck', 'dog', 'cat', 'bird'];
const HOPS_TO_FINISH = 3;
const colors = ['ball', 'flower', 'butterfly', 'car'].map(item => ['red', 'blue', 'yellow', 'green'].map(color => `color-${item}-${color}`));
const quantities = ['apple', 'star', 'ball', 'flower', 'butterfly', 'heart'].map(item => [2, 3, 4].map(count => `count-${item}-${count}`));
const positions = [
  ...['ball', 'book', 'mug'].map(item => ['on', 'under', 'near'].map(place => `place-${item}-${place}`)),
  ...['apple', 'pencil'].map(item => ['in', 'on', 'near'].map(place => `place-${item}-${place}`)),
];

function matchQuestions(pools, easy, rng, previous) {
  const used = new Set();
  const order = answerShuffler(rng);
  const recentlyUsed = new Set(previous.map(question => question.target));
  const pick = (pool, eligible) => {
    const choices = shuffle(pool.filter(id => !used.has(id) && eligible.has(id)), rng);
    return choices.find(id => !recentlyUsed.has(id)) || choices[0];
  };
  return pools.map((pool, index) => {
    const eligible = new Set(index === 0 ? easy : pool);
    const target = pick(pool, eligible);
    used.add(target);
    const distractors = shuffle(pool.filter(id => id !== target), rng).slice(0, choiceCount(index) - 1);
    return { target, choices: order([target, ...distractors], target, id => id), animal: pool === animals };
  });
}

export function pikachuQuestions(rng = Math.random, previous = []) {
  return matchQuestions([objects, objects, animals, shuffle(colors, rng)[0], shuffle(quantities, rng)[0], shuffle(positions, rng)[0]], objects.slice(0, 4), rng, previous);
}

const beach = ['fish', 'sun', 'boat', 'ball', 'shell', 'bucket', 'hat', 'kite', 'pineapple', 'palm', 'star'];
const seaAnimals = ['fish', 'turtle', 'dolphin', 'whale', 'octopus', 'crab'];
const beachPositions = [
  ['place-bird-above', 'place-bird-on', 'place-bird-near'],
  ['place-butterfly-above', 'place-butterfly-on', 'place-butterfly-near'],
];

export function stitchQuestions(rng = Math.random, previous = []) {
  return matchQuestions([beach, beach, seaAnimals, shuffle(colors, rng)[0], shuffle(quantities, rng)[0], shuffle(beachPositions, rng)[0]], beach.slice(0, 5), rng, previous);
}

// The companion keeps one tiny, device-local bookmark, separate from album and learning data.
export function openStitchRound(storage) {
  return openCompanionRound(storage, 'stitch');
}

export function openCompanionRound(storage, companion) {
  const storageKey = companion === 'stitch' ? STITCH_KEY : PIKACHU_KEY;
  const buildQuestions = companion === 'stitch' ? stitchQuestions : pikachuQuestions;
  let saved;
  try { saved = JSON.parse(storage.getItem(storageKey)); } catch { /* Local play also works without storage. */ }
  const valid = Number.isInteger(saved?.seed) && saved.seed >= 0 && saved.seed <= 0xffff_ffff &&
    Number.isInteger(saved.index) && saved.index >= 0 && saved.index <= SESSION_LENGTH &&
    Array.isArray(saved.previous) && saved.previous.length <= SESSION_LENGTH && saved.previous.every(id => words.has(id));
  const state = valid ? saved : { seed: Math.floor(Math.random() * 2 ** 32), previous: [], index: 0, solved: false };
  const generate = () => buildQuestions(seeded(state.seed), state.previous.map(target => ({ target })));
  let questions = generate();
  const save = (index, solved, hops = 0, tried = []) => {
    state.index = index;
    state.solved = solved;
    state.hops = hops;
    state.tried = [...tried];
    try { storage.setItem(storageKey, JSON.stringify(state)); } catch { /* Keep the current round playable. */ }
  };
  const restart = () => {
    state.previous = questions.map(q => q.target);
    state.seed = Math.floor(Math.random() * 2 ** 32);
    questions = generate();
    save(0, false);
    return questions;
  };
  if (state.index === SESSION_LENGTH) restart();
  else {
    const q = questions[state.index];
    const solved = state.solved === true;
    const hops = solved && q.animal && Number.isInteger(state.hops) ? Math.max(0, Math.min(state.hops, HOPS_TO_FINISH)) : 0;
    const tried = q.choices.filter(id => id !== q.target && Array.isArray(state.tried) && state.tried.includes(id));
    save(state.index, solved, hops, tried);
  }
  return { questions, index: state.index, solved: state.solved, hops: state.hops, tried: state.tried, save, restart };
}

export function mountPictureMatch(root, { nikud, motion, sound, companion, storage, greet }) {
  const stitch = companion === 'stitch';
  const characterName = stitch ? 'סטיץ׳' : 'פיקאצ׳ו';
  const bookmark = openCompanionRound(storage, companion);
  const events = new AbortController();
  const animations = new Set();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const allowMotion = () => motion() && !reducedMotion.matches && typeof Element.prototype.animate === 'function';
  let questions = bookmark.questions, index = bookmark.index;
  let finished = false, solved = bookmark.solved, feedback = solved ? 'כָּל הַכָּבוֹד!' : '', hops = bookmark.hops;
  const tried = new Set(bookmark.tried);
  const question = () => questions[index];
  const onTrail = () => question().animal && solved && !finished;
  const canHop = () => onTrail() && hops < HOPS_TO_FINISH;
  const label = text => hebrewText(text, nikud());

  root.innerHTML = `<div class="pika-top">
    <button type="button" class="text-button" data-action="home">${uiIcon('home')} לַבַּיִת</button>
    <span class="pika-step"></span>
  </div>
  <section class="pika-board" aria-labelledby="pika-title">
    <div class="pika-heading">
      <h1 id="pika-title" class="pika-word pika-clue" lang="he" dir="rtl" tabindex="-1"></h1>
    </div>
    <div class="pika-stage">
      <span class="pika-shadow" aria-hidden="true"></span>
      <button type="button" class="pika-character" data-pika="greet" aria-label="${characterName}">${(stitch ? stitchImage : pikachuImage)('pika-face')}${uiIcon('sound')}</button>
      ${stitch ? '<span class="stitch-hello" role="status"></span>' : ''}
      <span class="pika-cheer" aria-hidden="true" hidden>✦</span>
      <span class="pika-cheer pika-cheer-second" aria-hidden="true" hidden>✦</span>
      <div class="pika-flying" aria-hidden="true"></div>
    </div>
    ${stitch ? '<p class="stitch-prompt"></p>' : ''}
    <div class="step-track pika-progress" aria-hidden="true"></div>
    <div class="pika-choices" role="group" aria-labelledby="pika-title"></div>
    <div class="pika-animal-play" hidden>
      <p class="pika-animal-prompt" id="pika-animal-prompt"></p>
      <div class="pika-animal-trail" role="group" aria-labelledby="pika-animal-prompt">
        <div class="pika-animal-stones" aria-hidden="true">${'<span></span>'.repeat(HOPS_TO_FINISH + 1)}</div>
        <button type="button" class="pika-animal" data-pika="jump" aria-describedby="pika-animal-prompt"></button>
      </div>
    </div>
    <p class="pika-feedback" role="status"></p>
    <div class="pika-actions">
      <button type="button" class="primary-button" data-pika="next" hidden></button>
      <button type="button" class="primary-button" data-pika="again" hidden>עוֹד סִיבּוּב ${uiIcon('again')}</button>
      <button type="button" class="text-button" data-action="home" hidden>לְבֵית הַחֲבֵרִים</button>
    </div>
  </section>`;

  const step = root.querySelector('.pika-step');
  const stage = root.querySelector('.pika-stage');
  const title = root.querySelector('#pika-title');
  const character = root.querySelector('.pika-character');
  const face = character.querySelector('img');
  const track = root.querySelector('.pika-progress');
  const choices = root.querySelector('.pika-choices');
  const animalPlay = root.querySelector('.pika-animal-play');
  const animalPrompt = root.querySelector('.pika-animal-prompt');
  const trail = root.querySelector('.pika-animal-trail');
  const animalButton = root.querySelector('.pika-animal');
  const stones = [...root.querySelectorAll('.pika-animal-stones > span')];
  const message = root.querySelector('.pika-feedback');
  const next = root.querySelector('[data-pika="next"]');
  const again = root.querySelector('[data-pika="again"]');
  const home = root.querySelector('.pika-actions [data-action="home"]');
  const cheers = [...root.querySelectorAll('.pika-cheer')];
  const flyer = root.querySelector('.pika-flying');
  const hello = root.querySelector('.stitch-hello');
  const soundIcon = character.querySelector('.ui-icon');

  function playMotion(element, frames, options) {
    const animation = element.animate(frames, options);
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
    return animation.finished.catch(() => {});
  }

  function clearMotion() {
    for (const animation of animations) animation.cancel();
    animations.clear();
    flyer.replaceChildren();
    if (hello) hello.textContent = '';
  }

  function hop(big = false) {
    if (!allowMotion()) return;
    const height = big ? 32 : 17;
    for (const animation of face.getAnimations()) animation.cancel();
    void playMotion(face, stitch ? [
      { transform: 'none' }, { transform: 'translateX(-5px) rotate(-9deg)', offset: .25 },
      { transform: `translate(5px, -${big ? 18 : 6}px) rotate(9deg)`, offset: .58 },
      { transform: 'rotate(-3deg)', offset: .82 }, { transform: 'none' },
    ] : [
      { transform: 'none' }, { transform: 'scale(1.04, .94)', offset: .14 },
      { transform: `translateY(-${height}px) rotate(-7deg)`, offset: .44 },
      { transform: 'translateY(-6px) rotate(3deg)', offset: .74 }, { transform: 'none' },
    ], { duration: big ? 590 : 370, easing: 'ease-out' });
  }

  function flyPicture(button, id) {
    if (!allowMotion()) return;
    const scene = stage.getBoundingClientRect(), picture = button.getBoundingClientRect(), target = face.getBoundingClientRect();
    const x = picture.left + picture.width / 2 - scene.left, y = picture.top + picture.height / 2 - scene.top;
    const toX = target.left + target.width / 2 - scene.left, toY = target.top + target.height / 2 - scene.top;
    const piece = document.createElement('span');
    piece.innerHTML = art(id);
    flyer.append(piece);
    const at = (left, top, scale) => `translate(${left - 24}px, ${top - 24}px) scale(${scale})`;
    void playMotion(piece, [
      { transform: at(x, y, 1), opacity: .85 },
      { transform: at((x + toX) / 2, Math.min(y, toY) - 12, 1.18), opacity: 1, offset: .6 },
      { transform: at(toX, toY, .38), opacity: 0 },
    ], { duration: 490, easing: 'ease-in-out' }).then(() => piece.remove());
  }

  function updateTrail() {
    animalPlay.hidden = !onTrail();
    if (!onTrail()) return;
    const id = question().target;
    if (animalButton.dataset.animal !== id) {
      animalButton.dataset.animal = id;
      animalButton.innerHTML = art(id);
    }
    animalPrompt.textContent = label(canHop() ? 'גְּעִי בַּחַיָּה כְּדֵי שֶׁתִּקְפֹּץ' : 'הַחַיָּה הִגִּיעָה!');
    animalButton.setAttribute('aria-label', `${words.get(id).he} · ${hops} מתוך ${HOPS_TO_FINISH} קפיצות`);
    animalButton.disabled = !canHop();
    trail.style.setProperty('--hops', hops);
    stones.forEach((stone, i) => stone.classList.toggle('pika-landed', i <= hops));
  }

  function jumpAnimal() {
    const animate = allowMotion();
    const before = animate ? animalButton.getBoundingClientRect().left : 0;
    if (animate) for (const animation of animalButton.getAnimations()) animation.cancel();
    hops++;
    bookmark.save(index, true, hops, tried);
    if (canHop()) updateTrail();
    else {
      feedback = 'כָּל הַכָּבוֹד!';
      render();
      next.focus({ preventScroll: true });
    }
    if (animate) {
      const from = before - animalButton.getBoundingClientRect().left;
      void playMotion(animalButton, [
        { transform: `translateX(${from}px)` },
        { transform: `translate(${from / 2}px, -25px)`, offset: .52 },
        { transform: 'none' },
      ], { duration: 345, easing: 'ease-out' });
    }
  }

  function greetCharacter() {
    hop();
    if (hello) hello.textContent = label('שָׁלוֹם!');
    greet(companion, character);
  }

  function updateSound() {
    const enabled = sound();
    soundIcon.toggleAttribute('hidden', !enabled);
    character.setAttribute('aria-label', enabled ? (stitch ? 'לנגן עם סטיץ׳' : 'לשמוע את פיקאצ׳ו') : stitch ? 'לומר שלום לסטיץ׳' : characterName);
  }

  function render() {
    const q = question();
    root.classList.toggle('pika-motion', allowMotion());
    const clue = words.get(q.target);
    title.textContent = finished ? label(FINISH) : nikud() ? clue.pointed : clue.he;
    step.textContent = finished ? '' : label(`צַעַד ${index + 1} מִתּוֹךְ ${SESSION_LENGTH}`);
    if (stitch) {
      const prompt = root.querySelector('.stitch-prompt');
      prompt.hidden = finished || solved;
      prompt.textContent = label('אֵיזוֹ תְּמוּנָה מַתְאִימָה?');
    }
    const stepDone = solved && !canHop();
    track.innerHTML = questions.map((_, i) => `<span class="step-dot ${finished || i < index || i === index && stepDone ? 'done' : i === index ? 'current' : ''}">${i + 1}</span>`).join('');
    for (const cheer of cheers) cheer.hidden = !solved && !finished;
    choices.hidden = finished || onTrail();
    choices.innerHTML = choices.hidden ? '' : q.choices.map(id => `<button type="button" data-pika-choice="${id}"
      class="pika-choice${solved && id === q.target ? ' pika-found' : ''}" aria-label="${words.get(id).he}" ${solved || tried.has(id) ? 'disabled' : ''}>
      ${art(id)}${solved && id === q.target ? `<span class="pika-check">${uiIcon('check')}</span>` : ''}
    </button>`).join('');
    const feedbackText = label(feedback);
    if (message.textContent !== feedbackText) message.textContent = feedbackText;
    message.hidden = finished;
    next.hidden = !stepDone || finished;
    next.innerHTML = `${index === SESSION_LENGTH - 1 ? 'לַסִּיּוּם' : 'הָרֶמֶז הַבָּא'} ${uiIcon('arrow')}`;
    again.hidden = home.hidden = !finished;
    updateTrail();
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (Object.hasOwn(button.dataset, 'pikaChoice') && !solved && !finished) {
      const id = button.dataset.pikaChoice;
      if (id !== question().target) {
        tried.add(id);
        bookmark.save(index, false, hops, tried);
        feedback = 'נַסִּי שׁוּב';
        render();
        choices.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
        return;
      }
      flyPicture(button, id);
      solved = true; feedback = question().animal ? '' : 'כָּל הַכָּבוֹד!';
      bookmark.save(index, true, hops, tried);
      render(); hop(true);
      (canHop() ? animalButton : next).focus({ preventScroll: true });
      return;
    }

    if (button.dataset.pika === 'greet') {
      greetCharacter();
    } else if (button === animalButton && canHop()) {
      jumpAnimal();
    } else if (button.dataset.pika === 'next' && solved && !canHop() && !finished) {
      clearMotion();
      if (index === SESSION_LENGTH - 1) {
        finished = true;
        bookmark.save(SESSION_LENGTH, false);
        render(); hop(true);
        title.focus({ preventScroll: true });
      } else {
        index++; solved = false; feedback = ''; hops = 0; tried.clear();
        bookmark.save(index, false);
        render();
        title.focus({ preventScroll: true });
      }
    } else if (button.dataset.pika === 'again' && finished) {
      clearMotion();
      questions = bookmark.restart();
      index = hops = 0; finished = solved = false; feedback = ''; tried.clear();
      render();
      title.focus({ preventScroll: true });
    }
  }, { signal: events.signal });
  reducedMotion.addEventListener('change', () => { clearMotion(); root.classList.toggle('pika-motion', allowMotion()); }, { signal: events.signal });

  render();
  updateSound();
  return {
    hop, updateSound,
    update() { if (!allowMotion()) clearMotion(); updateSound(); render(); },
    destroy() {
      events.abort(); clearMotion();
    },
  };
}
