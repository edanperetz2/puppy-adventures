import { SESSION_LENGTH } from './adventure.js?v=2.2.2-six';
import { shuffle } from './answer-order.js';
import { mountDrag, suppressFollowupClick } from './drag.js';
import { hebrewText } from './hebrew-display.js';

const title = 'הַגֶּשֶׁר שֶׁל רַאבֶּל';
const sum = values => values.reduce((total, n) => total + n, 0);
const colors = ['brook', 'lagoon', 'sunset'];
const quantities = ['', 'משבצת אחת', 'שתי משבצות', 'שלוש משבצות', 'ארבע משבצות', 'חמש משבצות', 'שש משבצות'];
const cues = { start: 'bridge-build', more: 'bridge-more', shorter: 'bridge-shorter', done: 'bridge-cross' };
const messages = {
  start: ['בַּחֲרִי קֶרֶשׁ לַגֶּשֶׁר.', 'בחרי קרש לגשר.'],
  more: ['נִשְׁאַר מָקוֹם. בַּחֲרִי עוֹד קֶרֶשׁ.', 'נשאר מקום. בחרי עוד קרש.'],
  shorter: ['הַקֶּרֶשׁ אָרֹךְ מִדַּי. נְנַסֶּה קֶרֶשׁ קָצָר יוֹתֵר.', 'הקרש ארוך מדי. ננסה קרש קצר יותר.'],
  done: ['הַגֶּשֶׁר מוּכָן! רַאבֶּל עוֹבֵר.', 'הגשר מוכן! ראבל עובר.'],
};

function boards(goal, index, rng) {
  if (index === 0) return [1, 2];
  if (goal === 5) return [1, 2, 3, 4]; // Both 2 + 3 and 1 + 4 fit.
  if (goal % 2 === 0 && goal >= 6 && rng() < .5) return goal === 6 ? [2, 4] : [2, 4, 6];
  return [1, ...shuffle([2, 3, 4, 5].filter(length => length < goal), rng).slice(0, 2)];
}

function create(rng = Math.random, first = false) {
  const goals = shuffle([3, 4, 5, 6, 7, 8, 9], rng).slice(0, SESSION_LENGTH).sort((a, b) => a - b);
  const scenery = shuffle(colors, rng);
  const warmupGap = first ? 2 : 1 + Math.floor(rng() * 2);
  return { steps: goals.map((goal, index) => ({
    goal, shelf: shuffle(boards(goal, index, rng), rng),
    // The first crossing models a partly built bridge. The other five are Ariel's.
    starter: index === 0 ? goal - warmupGap : 0, built: [], tooLong: 0,
    scenery: scenery[index % scenery.length],
  })) };
}

function valid(data) {
  if (!Array.isArray(data?.steps) || data.steps.length !== SESSION_LENGTH) return false;
  return data.steps.every((step, i, steps) => {
    if (!step || !Number.isInteger(step.goal) || step.goal < 3 || step.goal > 9 ||
      (i > 0 && step.goal <= steps[i - 1].goal) || !Number.isInteger(step.starter) ||
      (i === 0 ? ![1, 2].includes(step.goal - step.starter) : step.starter !== 0) ||
      !colors.includes(step.scenery) || !Array.isArray(step.shelf) || step.shelf.length < 2 ||
      step.shelf.length > 4 || new Set(step.shelf).size !== step.shelf.length ||
      !step.shelf.every(n => Number.isInteger(n) && n > 0 && n < quantities.length && n < step.goal) ||
      !Array.isArray(step.built) || step.built.length > step.goal ||
      !step.built.every(n => step.shelf.includes(n))) return false;
    // Each valid move can be extended to finish: later kits without a single unit
    // use only even lengths and always contain a two-unit board.
    if (!step.shelf.includes(1) && !(step.goal % 2 === 0 && step.shelf.includes(2) && step.shelf.every(n => n % 2 === 0))) return false;
    const remaining = step.goal - step.starter - sum(step.built);
    return remaining >= 0 && (step.tooLong === 0 || (step.shelf.includes(step.tooLong) && step.tooLong > remaining));
  });
}

function stage(ctx) { return ctx.data.steps[ctx.index]; }
function status(ctx) {
  const step = stage(ctx);
  if (ctx.solved || sum(step.built) + step.starter === step.goal) return 'done';
  return step.tooLong ? 'shorter' : step.built.length ? 'more' : 'start';
}
function act(ctx, action, value) {
  if (ctx.solved) return;
  const step = stage(ctx);
  if (action === 'undo-plank' && step.built.length) {
    step.built.pop();
    step.tooLong = 0;
  } else if (action === 'plank') {
    const length = Number(value);
    if (!step.shelf.includes(length)) return;
    const remaining = step.goal - step.starter - sum(step.built);
    if (length > remaining) {
      step.tooLong = length;
      ctx.help?.();
    } else {
      step.tooLong = 0;
      step.built.push(length);
      if (length === remaining) {
        ctx.solve();
        ctx.say(cues.done);
        return;
      }
    }
  } else return;
  ctx.save();
  ctx.render();
  ctx.say(cues[status(ctx)]);
}

function plank(length, extra = '') {
  return `<span class="rb-plank ${extra}" style="--plank-length:${length}" aria-hidden="true">${'<i></i>'.repeat(length)}</span>`;
}
function view(ctx) {
  const { goal, starter, shelf, built, tooLong, scenery } = stage(ctx);
  const laid = starter ? [starter, ...built] : built;
  const total = sum(laid);
  const state = status(ctx);
  const t = word => hebrewText(word, ctx.nikud);
  const undo = t('לְהַחֲזִיר קֶרֶשׁ');
  const summary = `ראבל ליד הגשר. ${total} מתוך ${goal} משבצות מכוסות.`;
  return `<section class="rb-play" aria-label="הגשר של ראבל" dir="rtl" style="--bridge-goal:${goal}">
    <div class="rb-scene rb-${scenery} ${state === 'done' ? 'rb-crossed' : ''}" data-bridge-drop role="img" aria-label="${state === 'done' ? 'ראבל חוצה את הגשר השלם' : summary}">
      <div class="rb-far-hills" aria-hidden="true"></div><div class="rb-water" aria-hidden="true"></div>
      <div class="rb-bank rb-bank-left" aria-hidden="true"></div><div class="rb-bank rb-bank-right" aria-hidden="true"></div>
      <div class="rb-gap" aria-hidden="true">${'<i></i>'.repeat(goal)}</div>
      <div class="rb-deck" aria-hidden="true">${laid.map(n => plank(n, 'rb-laid')).join('')}</div>
      <div class="rb-crossing" aria-hidden="true"><div class="rb-truck"><img src="./assets/home-rubble.webp" width="48" height="48" alt=""><span></span><i></i><b></b></div></div>
      <div class="rb-flag" aria-hidden="true"></div>
    </div>
    <p class="rb-message" role="status">${messages[state][ctx.nikud ? 0 : 1]}</p>
    ${state === 'done'
      ? `<div class="rb-equation" role="math" dir="ltr" aria-label="${laid.join(' ועוד ')} שווה ${goal}">${laid.join(' + ')} = <strong>${goal}</strong></div>`
      : `<div class="rb-shelf" role="group" aria-label="בחירת קרש">${shelf.map(n =>
        `<button type="button" data-play="plank" data-value="${n}" class="rb-choice ${tooLong === n ? 'rb-over' : ''}" aria-label="${n}, ${quantities[n]}">${plank(n)}<span class="rb-value">${n}</span></button>`
      ).join('')}</div>
      ${built.length ? `<button type="button" class="rb-undo secondary-button" data-play="undo-plank"><span aria-hidden="true">↶</span> ${undo}</button>` : ''}`}
  </section>`;
}

function mount(ctx, root) {
  const events = new AbortController();
  const selector = '[data-play="plank"]';
  const place = button => {
    suppressFollowupClick(root);
    act(ctx, 'plank', button.dataset.value);
  };
  const acceptsClick = mountDrag(root, { sources: selector, targets: '[data-bridge-drop]', signal: events.signal, onDrop: place, onTouchTap: place });
  root.addEventListener('click', event => {
    const button = event.target.closest(selector);
    if (button && !acceptsClick(event, button)) event.stopImmediatePropagation();
  }, { capture: true, signal: events.signal });
  return () => events.abort();
}

export const bridgePlay = {
  id: 'bridge', title, icon: 'bridge', create, valid, view, act, mount,
  heading: ctx => hebrewText(`גֶּשֶׁר שֶׁל ${stage(ctx).goal} מִשְׁבָּצוֹת`, ctx.nikud),
  cue(ctx) {
    const state = status(ctx);
    return state === 'done' ? [cues.done] : ['bridge-goal', `number-${stage(ctx).goal}`, cues[state]];
  },
};
