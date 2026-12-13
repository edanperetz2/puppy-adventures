import { art, uiIcon } from './art.js';
import { shuffle } from './answer-order.js';
import { SESSION_LENGTH } from './adventure.js?v=2.2.2-six';
import { hebrewText } from './hebrew-display.js';
import { distinctSpokenWords } from './english-listening-contrast.js';

// The card pair always shows the same animal. Each scene supplies a distinct
// pose and recognizable props even when all animation is switched off.
const scenes = {
  dog: { jump: 'action-dog-jump', sleep: 'action-dog-sleep', eat: 'action-dog-eat', swim: 'story-animal-dog-swim' },
  rabbit: { jump: 'action-rabbit-jump', sleep: 'action-rabbit-sleep', eat: 'action-rabbit-eat' },
  cat: { jump: 'action-cat-jump', sleep: 'action-cat-sleep', eat: 'action-cat-eat' },
  duck: { jump: 'story-animal-duck-jump', sleep: 'story-animal-duck-sleep', swim: 'story-animal-duck-swim' },
};
const verbs = Object.keys(scenes.dog);
const gestures = {
  jump: ['קְפִיצָה', 'קפיצה'], sleep: ['שֵׁנָה', 'שינה'], eat: ['אֲכִילָה', 'אכילה'], swim: ['שְׂחִיָּה', 'שחייה'],
};
const actorNames = { dog: 'כֶּלֶב', cat: 'חָתוּל', rabbit: 'אַרְנָב', duck: 'בַּרְוָז' };
const wordClip = verb => `movement-en-${verb}`;
const title = 'אַנְגְּלִית בִּתְנוּעָה';
const colors = ['meadow', 'lagoon', 'apricot'];
const otherActors = (verb, exclude) => Object.keys(scenes).filter(actor => actor !== exclude && Object.hasOwn(scenes[actor], verb));

function create(rng = Math.random, firstRound = true) {
  const introduced = shuffle(verbs, rng);
  const review = shuffle(introduced.slice(0, -1), rng)[0];
  const final = shuffle(introduced.filter(verb => verb !== review), rng)[0];
  // Balance left/right without alternating on every turn.
  const slots = shuffle([0, 0, 0, 1, 1, 1], rng);
  const turns = [];
  for (const [index, verb] of [...introduced, review, final].entries()) {
    const example = turns.find(turn => turn.verb === verb);
    const actor = example ? shuffle(otherActors(verb, example.actor), rng)[0]
      : shuffle(Object.keys(scenes).filter(id => Object.hasOwn(scenes[id], verb)), rng)[0];
    const alternatives = Object.keys(scenes[actor]).filter(id => distinctSpokenWords(id, verb));
    const distractor = shuffle(alternatives, rng)[0];
    const choices = slots[index] === 0 ? [verb, distractor] : [distractor, verb];
    const palette = shuffle(colors, rng)[0];
    turns.push({ verb, actor, choices, palette, phase: firstRound && !example ? 'model' : 'choose', missed: false });
  }
  return { turns };
}

function valid(data) {
  if (!Array.isArray(data?.turns) || data.turns.length !== SESSION_LENGTH) return false;
  const seen = new Map();
  return data.turns.every((turn, index) => {
    if (!turn || !Object.hasOwn(scenes, turn.actor) || !Object.hasOwn(scenes[turn.actor], turn.verb)
      || (turn.support !== undefined && !['example','hint','retry'].includes(turn.support))
      || !colors.includes(turn.palette) || !['model', 'choose'].includes(turn.phase) || typeof turn.missed !== 'boolean'
      || !Array.isArray(turn.choices) || turn.choices.length !== 2 || new Set(turn.choices).size !== 2
      || !turn.choices.includes(turn.verb) || !turn.choices.every(id => Object.hasOwn(scenes[turn.actor], id))) return false;
    if (index < verbs.length) {
      if (seen.has(turn.verb)) return false;
      seen.set(turn.verb, turn.actor);
    } else if (seen.get(turn.verb) === turn.actor || turn.verb === data.turns[index - 1].verb) return false;
    return true;
  });
}

function scene(turn, verb) {
  return `<span class="verb-stage verb-stage-${turn.palette} verb-${verb}" aria-hidden="true">
    <span class="verb-cloud"></span><span class="verb-hill"></span>
    ${art(scenes[turn.actor][verb], 'verb-actor-scene')}
  </span>`;
}

function label(turn, verb, nikud) {
  return `${hebrewText(actorNames[turn.actor], nikud)} · ${gestures[verb][nikud ? 0 : 1]}`;
}

function exerciseCue(ctx) {
  const turn = ctx.data.turns[ctx.index];
  // Introduce the two controls on the first turn. Later turns let the child
  // hear and replay the English word immediately.
  if (ctx.solved || ctx.index > 0) return [wordClip(turn.verb)];
  return [turn.phase === 'model' ? 'movement-watch' : 'movement-listen', wordClip(turn.verb)];
}

function heading(ctx) {
  return hebrewText(ctx.solved ? title : ctx.data.turns[ctx.index].phase === 'model'
    ? 'אֵיךְ זֶה נִרְאֶה?' : 'מָה הַחַיָּה עוֹשָׂה?', ctx.nikud);
}

function view(ctx) {
  const turn = ctx.data.turns[ctx.index];
  const he = text => hebrewText(text, ctx.nikud);
  if (ctx.solved || turn.phase === 'model') {
    // The animation and spoken word are paired here. The listening test hides
    // the printed word and has no target picture until assistance is requested.
    return `<div class="verb-activity verb-showcase">
      <div class="verb-example" role="img" aria-label="${label(turn, turn.verb, ctx.nikud)}">${scene(turn, turn.verb)}</div>
      <p class="verb-spoken-word" lang="en" dir="ltr">${turn.verb.toUpperCase()}</p>
      ${ctx.solved ? '' : `<button type="button" class="primary-button verb-ready" data-play="verb-ready">${he('אֲנִי מוּכָנָה')} ${uiIcon('arrow')}</button>`}
    </div>`;
  }
  const choices = turn.choices.map(verb => `<button type="button" class="verb-card" data-play="verb-answer" data-value="${verb}" aria-label="${label(turn, verb, ctx.nikud)}">
    ${scene(turn, verb)}
  </button>`).join('');
  return `<div class="verb-activity">
    <div class="verb-pair" role="group" aria-label="${he('בְּחִירַת תְּנוּעָה')}">${choices}</div>
    ${turn.missed ? `<p class="verb-feedback" role="status">${he('נַסִּי שׁוּב')}</p>` : ''}
    <button type="button" class="text-button verb-model-link" data-play="verb-model">${uiIcon('hint')} ${ctx.nikud ? 'הַרְאִי לִי דֻּגְמָה' : 'הראי לי דוגמה'}</button>
  </div>`;
}

function act(ctx, action, value) {
  if (ctx.solved) return;
  const turn = ctx.data.turns[ctx.index];
  if (action === 'verb-ready' && turn.phase === 'model') {
    turn.support ??= 'example';
    ctx.help();
    turn.phase = 'choose';
    ctx.save(); ctx.render(); ctx.say(...exerciseCue(ctx));
  } else if (action === 'verb-model' && turn.phase === 'choose') {
    turn.support = 'hint';
    turn.phase = 'model'; turn.missed = false;
    ctx.help(); ctx.save(); ctx.render(); ctx.say(...exerciseCue(ctx));
  } else if (action === 'verb-answer' && turn.phase === 'choose' && turn.choices.includes(value)) {
    if (value === turn.verb) {
      ctx.solve();
      ctx.say(wordClip(turn.verb));
    } else {
      if (turn.support !== 'hint') turn.support = 'retry';
      turn.missed = true;
      ctx.help(); ctx.save(); ctx.render(); ctx.say('try-again', wordClip(turn.verb));
    }
  }
}

export const verbPlay = { id: 'verbs', title, icon: 'action-dog-jump', create, valid, view, heading, act, cue: exerciseCue };
