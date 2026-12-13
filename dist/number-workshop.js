import { SESSION_LENGTH, choiceCount } from './adventure.js?v=2.2.2-six';
import { answerShuffler, shuffle } from './answer-order.js';
import { choosePractice } from './learning.js';

export const NUMBER_PATHS = Object.freeze({
  count: { title: 'סוֹפְרוֹת', icon: 'apple' },
  add: { title: 'מְחַבְּרוֹת', icon: 'flower' },
  left: { title: 'כַּמָּה נִשְׁאֲרוּ?', icon: 'pear' },
  tens: { title: 'עֲשָׂרוֹת וִיחִידוֹת', icon: 'star' },
});
export const numberClip = key => `number-workshop-${key}`;
export const numberQuestionClip = path => numberClip(path === 'left' || path === 'add' ? path : 'count');

const itemsForCounting = ['apple', 'flower', 'berry', 'ball', 'star', 'heart', 'pear', 'carrot',
  'leaf', 'bee', 'ladybug', 'turtle', 'butterfly', 'fish', 'shell', 'lemon', 'kite', 'strawberry'];
const supportedCaps = [5, 10, 20];
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const range = (low, high) => Array.from({ length: high - low + 1 }, (_, i) => low + i);
const keyFor = (path, { total, part }) => {
  if (path === 'count') return `math:count:${total}:0`;
  if (path === 'add') return `math:add:${part}:${total - part}`;
  if (path === 'left') return `objects:takeaway:${total}:${part}`;
  return `objects:tens:${total}:${total - part}`;
};

function numberCases(path, cap) {
  if (path === 'tens') {
    return range(10, 100).map(total => {
      const part = total % 10;
      // Start with whole tens, then build teen numbers and larger numbers.
      const level = total <= 30 && part === 0 ? 0 : total < 20 ? 1 : total < 60 ? 2 : 3;
      return { total, part, level };
    });
  }
  if (path === 'count') return range(0, cap).map(total => ({ total, part: 0, level: 0 }));
  if (path === 'add') {
    return [
      { total: 1, part: 0, level: -1 }, { total: 2, part: 0, level: -1 },
      ...range(2, cap).flatMap(total => range(1, Math.floor(total / 2)).map(part => ({ total, part, level: 0 }))),
    ];
  }
  // Take at most three apples. Introduce larger baskets after the first few steps.
  return range(1, cap).flatMap(total => range(1, Math.min(total, 3)).map(part => ({
    total, part, level: part === total ? 0 : part === 1 ? 1 : 2,
  }))).filter(task => task.level !== 1 || task.total <= 8);
}

// Use the actual curriculum cases, including the range set by a parent.
// Unknown history keys and drills from a larger range cannot become prompts.
export function numberPracticeBank(cap) {
  const bank = new Map();
  for (const path of Object.keys(NUMBER_PATHS)) {
    for (const task of numberCases(path, cap)) bank.set(keyFor(path, task), { ...task, path });
  }
  return bank;
}

const byDifficulty = (a, b) => a.level - b.level || a.total - b.total || a.part - b.part;
const correctNumber = (path, { total, part }) => path === 'left' ? total - part : total;

export function spokenNumber(number) {
  if (number <= 20) return [`number-${number}`];
  const ones = number % 10;
  const tens = number - ones;
  return [tens === 20 ? 'number-20' : numberClip(tens), ...(ones ? [numberClip(`and-${ones}`)] : [])];
}

export function numberPrompt(path, task, index) {
  return [
    ...(path === 'left' ? [numberClip(`take-${task.part}`)] : path === 'tens' ? [numberClip('ten')] : []),
    numberQuestionClip(path),
    ...(index === 0 ? [numberClip('choose')] : []),
  ];
}

function getChoices(path, task, cap, count, order, rng, previousChoices) {
  const answer = correctNumber(path, task);
  const high = path === 'tens' ? 100 : cap;
  const low = path === 'tens' ? 10 : 0;
  const candidates = [
    ...(path === 'tens' ? [answer + 10, answer - 10, answer + 1, answer - 1] : []),
    ...[-2, -1, 1, 2, -3, 3].map(offset => answer + offset),
    ...range(low, high),
  ];
  const pool = [...new Set(candidates)].filter(n => n !== answer && n >= low && n <= high);
  if (path !== 'tens') pool.sort((a, b) => Math.abs(a - answer) - Math.abs(b - answer));
  const lead = pool.splice(path === 'tens' ? 0 : Math.floor(rng() * Math.min(pool.length, 3)), 1)[0];
  const options = [answer, lead, ...pool.slice(0, count - 2)];
  if (options.length === previousChoices?.length && options.every(n => previousChoices.includes(n))) {
    options[count - 1] = pool.find(n => !previousChoices.includes(n));
  }
  return order(options, answer);
}

function selectPractice(group, path, count, items, now, rng, previous, focus) {
  // Reserve one real case in its normal difficulty band. Avoid spending
  // the same total (or difference) in the preceding band if possible.
  const rank = (pool, size) => {
    const ranked = choosePractice(pool, items, task => keyFor(path, task), pool.length, now, rng);
    if (!focus) return ranked.slice(0, size);
    const score = task => task === focus ? -1 : Number(correctNumber(path, task) === correctNumber(path, focus));
    const selected = ranked.sort((a, b) => score(a) - score(b)).slice(0, size);
    return path === 'count' ? shuffle(selected, rng) : selected;
  };
  // At the smallest cap every round contains 0–5. Shuffle within the three
  // difficulty bands so the step number alone cannot identify the answer.
  if (path === 'count') return rank(group, count);
  if (path === 'add') {
    // Preserve different facts such as 4 + 1 and 3 + 2 when the pool is small,
    // while preferring a new total when the range gives us room to choose it.
    const ranked = rank(group, group.length);
    const totals = new Set(previous ? [previous.total] : []);
    const varied = ranked.filter(task => {
      if (totals.has(task.total)) return false;
      totals.add(task.total);
      return true;
    });
    return [...new Set([...varied, ...ranked])].slice(0, count).sort(byDifficulty);
  }
  if (path !== 'left') return rank(group, count).sort(byDifficulty);
  const previousAnswer = previous && correctNumber(path, previous);
  const available = group.filter(task => correctNumber(path, task) !== previousAnswer);
  const answers = new Set();
  return rank(available, available.length).filter(task => {
    const answer = correctNumber(path, task);
    if (answers.has(answer)) return false;
    answers.add(answer);
    return true;
  }).slice(0, count).sort(byDifficulty);
}

export function newNumberRound(path, limit, items = {}, rng = Math.random, focusKey) {
  const cap = supportedCaps.includes(limit) ? limit : 10;
  const order = answerShuffler(rng);
  const now = Date.now();
  const all = numberCases(path, cap).sort(byDifficulty);
  const focus = focusKey && all.find(task => keyFor(path, task) === focusKey);
  const bank = all.filter(task => task.level >= 0);
  const groups = path === 'tens' || path === 'left'
    ? Array.from({ length: path === 'tens' ? 4 : 3 }, (_, level) => bank.filter(task => task.level === level))
    : [0, 1, 2].map(i => bank.slice(Math.floor(i * bank.length / 3), Math.floor((i + 1) * bank.length / 3)));
  const slots = path === 'tens' ? [2, 2, 1, 1] : path === 'left' ? [1, 3, 2] : [2, 2, 2];
  if (path === 'add' && (focus?.part === 0 || rng() < .5)) {
    groups.unshift(all.filter(task => task.part === 0));
    slots[0]--;
    slots.unshift(1);
  }
  const pictures = shuffle(itemsForCounting, rng);
  const framedSteps = path === 'count' ? new Set(groups.map((_, i) => 2 * i + Math.floor(rng() * 2))) : new Set();
  const questions = [];
  for (const [i, group] of groups.entries()) {
    const selected = selectPractice(group, path, slots[i], items, now, rng, questions.at(-1), focus);
    for (const task of selected) {
      const before = questions.at(-1);
      questions.push({
        total: task.total, part: task.part,
        item: path === 'left' ? 'apple' : pictures[questions.length],
        ...(framedSteps.has(questions.length) ? { layout: 'frame' } : {}),
        ...(path === 'add' && task.part * 2 !== task.total && rng() < .5 ? { layout: 'small-first' } : {}),
        choices: getChoices(path, task, cap, choiceCount(questions.length), order, rng, before?.choices),
      });
    }
  }
  return { id: globalThis.crypto.randomUUID(), path, cap, questions, index: 0, attempted: [], helped: [], resolved: false, hint: false, at: now };
}

export function numberQuestion(round) {
  const task = round.questions[round.index];
  return { ...task, answer: correctNumber(round.path, task), itemKey: keyFor(round.path, task) };
}

function trackGroups(...groups) {
  const steps = [];
  let counted = 0;
  for (const group of groups) {
    for (const { index, value } of group) {
      counted += value;
      steps.push({ index, number: counted });
    }
  }
  return steps;
}

export function numberModel(path, task) {
  const tokenSteps = (length, from = 0, value = 1) => range(from, from + length - 1).map(index => ({ index, value }));
  if (path === 'tens') {
    return { intro: numberClip('tens-hint'), steps: trackGroups(tokenSteps(Math.floor(task.total / 10), 0, 10), tokenSteps(task.part, Math.floor(task.total / 10))) };
  }
  if (path === 'add') {
    const large = task.total - task.part;
    return {
      intro: numberClip('add-hint'),
      steps: [
        { index: 'large', number: large },
        ...tokenSteps(task.part, large).map(({ index }, i) => ({ index, number: large + i + 1 })),
      ],
    };
  }
  return {
    intro: numberClip(path === 'left' ? 'left-hint' : 'count-hint'),
    steps: task.answer === 0 ? [{ index: 'empty', number: 0 }] : trackGroups(tokenSteps(task.answer)),
  };
}

export function cleanNumberRound(raw) {
  if (!raw || !Object.hasOwn(NUMBER_PATHS, raw.path) || !uuidPattern.test(raw.id || '')
      || !supportedCaps.includes(raw.cap) || !Array.isArray(raw.questions) || raw.questions.length !== SESSION_LENGTH
      || !Number.isInteger(raw.index) || raw.index < 0 || raw.index >= SESSION_LENGTH) return null;
  const { id, path, cap, index } = raw;
  const valid = new Set(numberCases(path, cap).map(({ total, part }) => `${total}:${part}`));
  const used = new Set();
  const questions = [];
  for (const task of raw.questions) {
    if (!Number.isInteger(task?.total) || !Number.isInteger(task.part) || !itemsForCounting.includes(task.item)) return null;
    if (path === 'left' && task.item !== 'apple') return null;
    const key = `${task.total}:${task.part}`;
    const max = path === 'tens' ? 100 : cap;
    const min = path === 'tens' ? 10 : 0;
    if (!valid.has(key) || used.has(key) || !Array.isArray(task.choices) || ![2, 3].includes(task.choices.length)
        || task.choices.some(n => !Number.isInteger(n) || n < min || n > max)
        || new Set(task.choices).size !== task.choices.length || !task.choices.includes(correctNumber(path, task))) return null;
    used.add(key);
    if (task.layout !== undefined && !(path === 'count' && task.layout === 'frame'
        || path === 'add' && task.layout === 'small-first')) return null;
    questions.push({ total: task.total, part: task.part, item: task.item,
      ...(task.layout ? { layout: task.layout } : {}), choices: [...task.choices] });
  }
  const { choices } = questions[index];
  const answer = correctNumber(path, questions[index]);
  return {
    id, path, cap, questions, index, resolved: raw.resolved === true, hint: raw.hint === true,
    attempted: [...new Set((Array.isArray(raw.attempted) ? raw.attempted : []).filter(n => choices.includes(n) && n !== answer))],
    helped: [...new Set((Array.isArray(raw.helped) ? raw.helped : []).filter(n => Number.isInteger(n) && n >= 0 && n <= index))],
    at: Number.isSafeInteger(raw.at) ? raw.at : 0,
  };
}
