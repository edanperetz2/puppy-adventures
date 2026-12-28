import { choosePractice } from './learning.js';
import { shuffle, answerShuffler, repairListeningChoices } from './answer-order.js';
import { distinctWordPictures } from './vocabulary.js';
import { distinctSpokenWords } from './english-listening-contrast.js';
import {
  EXTRA_PICTURE_NOUNS, nounLabel, extraNounClip, PAINTED_NOUNS, MATCH_COLORS,
  colorClip, COUNTED_NOUNS, countSentence, countClip, colorSentence, colorSentenceClip, ANIMAL_ACTIONS,
} from './english-picture-content.js';

export const MATCH_LEVELS = {
  'word-pictures': { title: 'מֵאַנְגְּלִית לִתְמוּנָה', description: 'שׁוֹמְעוֹת וְקוֹרְאוֹת בְּאַנְגְּלִית, וּבוֹחֲרוֹת תְּמוּנָה.', icon: 'door' },
  'picture-words': { title: 'מִתְּמוּנָה לְאַנְגְּלִית', description: 'מִסְתַּכְּלוֹת וּבוֹחֲרוֹת מָה מַתְאִים בְּאַנְגְּלִית.', icon: 'ball' },
};
const keyFor = (level, id) => `english:${level}:${id}`;
const starterNouns = new Set(['dog','cat','ball','door','duck','apple','car','bird','star','flower','hat','tree']);
const easyColorPairs = {
  red:['yellow','blue'], blue:['yellow','red'], yellow:['blue','red','purple'],
  green:['purple','yellow'], pink:['green','blue'], purple:['yellow','green'],
};
const shapes = new Set(['circle', 'square', 'triangle']);
// A named object can be a visible part of another illustration. Keep those
// pictures apart even when their English labels are different.
const visibleIn = {
  bread: ['burger'], sandwich: ['burger'], melon: ['watermelon'],
  egg: ['nest'], jar: ['honey'], fork: ['spaghetti'], ladder: ['slide'],
  chair: ['couch'], heart: ['necklace'], candle: ['cake'], eraser: ['pencil'],
  plate: ['spaghetti', 'pancake', 'cake', 'butter'], box: ['juice', 'milk', 'popcorn'],
  bowl: ['spaghetti'], wheel: ['bicycle', 'car', 'truck', 'bus', 'taxi', 'firetruck', 'ambulance', 'train', 'motorcycle', 'scooter', 'tractor'],
};
export function distinctMatchPictures(left, right) {
  return shapes.has(left) === shapes.has(right) && !visibleIn[left]?.includes(right) && !visibleIn[right]?.includes(left)
    && distinctWordPictures({ id: left }, { id: right });
}

export function makeEnglishPictureBank(listeningWords, words, colors) {
  const known = new Map(listeningWords.map(word => [word.id, word]));
  const nouns = new Map(words.filter(word => !word.scene).map(word => [word.id, word]));
  const swatches = new Map(colors.map(color => [color.id, color.he]));
  const word = [...known.keys(), ...EXTRA_PICTURE_NOUNS].filter(id => !swatches.has(id)).map(noun => ({
    id: noun, noun, kind: 'word', text: known.get(noun)?.en.toLowerCase() || nounLabel(noun),
    he: nouns.get(noun)?.he || known.get(noun).he,
    clip: known.has(noun) ? known.get(noun).clip || `en-${noun}` : extraNounClip(noun),
  }));
  for (const color of colors.filter(color => MATCH_COLORS.includes(color.id))) {
    word.push({ id:color.id, noun:color.id, swatch:color.hex, kind:'word', text:color.en.toLowerCase(), he:color.he, clip:'en-'+color.id });
  }
  const phrase = PAINTED_NOUNS.flatMap(noun => MATCH_COLORS.map(color => ({
    id: `${color}-${noun}`, noun, color, kind: 'phrase', text: `${color} ${noun}`,
    he: `${nouns.get(noun).he}, צבע ${swatches.get(color)}`, clip: colorClip(color, noun),
  })));
  const counted = Object.keys(COUNTED_NOUNS).flatMap(noun => [1, 2, 3].map(count => ({
    id: `see-${count}-${noun}`, noun, count, kind: 'sentence', family: 'count', text: countSentence(count, noun),
    he: `${nouns.get(noun).he}, כמות ${count}`, clip: countClip(count, noun),
  })));
  const colored = phrase.map(entry => ({
    ...entry, id: 'is-' + entry.id, kind: 'sentence', family: 'color',
    text: colorSentence(entry.color, entry.noun), clip: colorSentenceClip(entry.color, entry.noun),
  }));
  const actionScenes = new Map(words.filter(word => word.scene?.kind === 'action').map(word => [word.id, word.he]));
  const actions = ANIMAL_ACTIONS.map(entry => ({
    ...entry, kind: 'sentence', family: 'action', he: actionScenes.get(entry.scene),
  }));
  const sentence = [...counted, ...colored, ...actions];
  const byId = new Map([...word, ...phrase, ...sentence].map(entry => [entry.id, entry]));
  return { word, phrase, sentence, byId };
}

function familiarPart(level, items, id) {
  const records = [items[keyFor(level, id)], items['english:single:'+id]].filter(Boolean);
  const days = new Set(records.flatMap(record => record.days || []));
  return days.size >= 2 && records.reduce((sum, record) => sum + (record.independent || 0), 0) >= 2;
}

export function chooseEnglishPictureTargets(bank, level, items, rng, challenge = false, heard = []) {
  if (!challenge) {
    const known = entry => familiarPart(level, items, entry.id);
    const openers = Array.isArray(heard) ? heard.slice(0,2) : [];
    const pairs = bank.phrase.filter(entry => !openers.includes(entry.noun) && !openers.includes(entry.color)
      && familiarPart(level, items, entry.color) && familiarPart(level, items, entry.noun));
    const fluentPairs = pairs.filter(known);
    const rank = pool => choosePractice(pool, items, entry => keyFor(level, entry.id), 1, Date.now(), rng)[0];
    const sentencesSeen = bank.sentence.reduce((n,entry)=>n+(items[keyFor(level,entry.id)]?.seen || 0),0);
    const pairsSeen = pairs.reduce((n,entry)=>n+(items[keyFor(level,entry.id)]?.seen || 0),0);
    const stretch = fluentPairs.length >= 3 && sentencesSeen * 2 < pairsSeen
      ? rank(fluentPairs.map(entry => bank.byId.get('is-' + entry.id))) : pairs.length ? rank(pairs) : null;
    const used = new Set(stretch ? [stretch.noun, stretch.color] : []);
    const familiar = bank.word.filter(entry => starterNouns.has(entry.noun) || entry.swatch || known(entry));
    return Array.from({length:6}, (_, index) => {
      if (index === 4 && stretch) return stretch.id;
      let pool = familiar.filter(entry => !used.has(entry.id));
      if (index === 3 && familiar.filter(known).length >= 5) pool = bank.word.filter(entry => !used.has(entry.id));
      const preferred = pool.filter(entry => index === 1 ? entry.swatch : index === 5 ? known(entry) : !entry.swatch);
      const opener = index < 2 && bank.word.find(word => word.id === openers[index] && !used.has(word.id));
      const pick = opener || rank(preferred.length ? preferred : pool);
      used.add(pick.noun);
      return pick.id;
    });
  }
  const prefix = keyFor(level, '');
  const independent = Object.entries(items).filter(([key, value]) => key.startsWith(prefix) && value.independent > 0).length;
  const stages = independent < 4 ? ['word','word','word','phrase','phrase','sentence'] : ['word','word','phrase','phrase','sentence','sentence'];
  // Give each sentence pattern its own turn. Choosing from one flat list
  // would show the many color combinations much more often than the actions.
  const familyVisits = { count: 0, color: 0, action: 0 };
  for (const entry of bank.sentence) familyVisits[entry.family] += items[keyFor(level, entry.id)]?.seen || 0;
  const usedFamilies = new Set();
  const chosenNouns = new Set();
  return stages.map((kind, index) => {
    let pool = bank[kind].filter(entry => !chosenNouns.has(entry.noun));
    if (index === 0 || (independent < 4 && index === 1)) {
      pool = pool.filter(entry => starterNouns.has(entry.noun) || items[`english:single:${entry.noun}`]?.independent);
    }
    if (independent < 4 && kind === 'phrase') pool = pool.filter(entry => starterNouns.has(entry.noun));
    if (kind === 'sentence') {
      const [family] = shuffle(Object.keys(familyVisits).filter(id => !usedFamilies.has(id)), rng).sort((a, b) => familyVisits[a] - familyVisits[b]);
      usedFamilies.add(family);
      pool = pool.filter(entry => entry.family === family);
      if (independent < 4) pool = pool.filter(entry => (!entry.count || entry.count <= 2) && starterNouns.has(entry.noun));
    }
    const [pick] = choosePractice(pool, items, entry => keyFor(level, entry.id), 1, Date.now(), rng);
    chosenNouns.add(pick.noun);
    return pick.id;
  });
}

const countWords = ['', 'one', 'two', 'three'];

// Compare the words that actually change in a phrase. "The ball is green"
// and "The balloon is green" depend on hearing ball versus balloon.
export function clearPictureContrast(a, b) {
  if (a.id === b.id || Boolean(a.swatch) !== Boolean(b.swatch)) return false;
  if (a.noun !== b.noun && (!distinctMatchPictures(a.noun, b.noun) || !distinctSpokenWords(a.noun, b.noun))) return false;
  if (a.color !== b.color && !distinctSpokenWords(a.color, b.color)) return false;
  if (a.count !== b.count && !distinctSpokenWords(countWords[a.count], countWords[b.count])) return false;
  return a.action === b.action || distinctSpokenWords(a.action, b.action);
}

function pictureAlternatives(bank, target, rng) {
  return shuffle(bank[target.kind].filter(other => other.family === target.family && clearPictureContrast(target, other)), rng);
}

function sameModifier(a, b) {
  return a.color === b.color && a.count === b.count && a.action === b.action;
}

export function englishPictureChoices(bank, targets, rng, gentle = null) {
  const order = answerShuffler(rng);
  return targets.map((id, index) => {
    const target = bank.byId.get(id);
    const pool = pictureAlternatives(bank, target, rng);
    const visits = gentle?.items[keyFor(gentle.level, target.id)]?.seen || 0;
    let candidates = pool;
    if (gentle) {
      if (target.swatch) {
        candidates = pool.filter(other => easyColorPairs[target.id]?.includes(other.id));
      } else if (target.kind === 'word') {
        candidates = pool.filter(other => other.swatch || starterNouns.has(other.noun) || familiarPart(gentle.level, gentle.items, other.noun));
      } else {
        candidates = pool.filter(other => visits % 2 ? sameModifier(other, target) : other.noun === target.noun);
        const easy = candidates.filter(other => visits % 2
          ? starterNouns.has(other.noun) || familiarPart(gentle.level, gentle.items, other.noun)
          : easyColorPairs[target.color]?.includes(other.color));
        if (easy.length) candidates = easy;
        const known = candidates.filter(other => familiarPart(gentle.level, gentle.items, other.noun) && familiarPart(gentle.level, gentle.items, other.color));
        if (known.length) candidates = known;
      }
    }
    const first = gentle ? candidates[0] || pool[0] : pool.find(other => other.noun === target.noun) || pool[0];
    const row = [target, first];
    if (!gentle && index >= 2) {
      const remaining = pool.filter(other => clearPictureContrast(first, other));
      // Prefer changing only the noun. Some verbs have only two recorded
      // animals (dog/duck swim); use another clear scene in that case.
      row.push(remaining.find(other => sameModifier(other, target)) ||
        remaining.find(other => other.noun !== target.noun) || remaining[0]);
    }
    return order(row, id).map(entry => entry.id);
  });
}

export function restoreEnglishPictureChoices(bank, targets, choices, rng) {
  return choices.map((ids, index) => {
    const target = bank.byId.get(targets[index]);
    const row = ids.map(id => bank.byId.get(id));
    let pool;
    const replacements = old => {
      pool ??= pictureAlternatives(bank, target, rng);
      const preferred = old.noun === target.noun
        ? pool.filter(other => other.noun === target.noun)
        : pool.filter(other => sameModifier(target, other));
      return [...preferred, ...pool];
    };
    return repairListeningChoices(row, target, replacements, clearPictureContrast).map(entry => entry.id);
  });
}

export function validEnglishPictureChoices(bank, targets, choices) {
  return Array.isArray(choices) && choices.length === targets.length && choices.every((row, i) => {
    const target = bank.byId.get(targets[i]);
    return Array.isArray(row) && (row.length === 2 || i >= 2 && row.length === 3) && new Set(row).size === row.length &&
      row.includes(target.id) && row.every(id => bank.byId.get(id)?.kind === target.kind && bank.byId.get(id).family === target.family);
  });
}

export function englishPictureQuestions(bank, plan) {
  return plan.pictureTargets.map((id, index) => {
    const target = bank.byId.get(id);
    return {
      kind: 'english-picture', level: plan.level, target, answer: id,
      choices: plan.pictureChoices[index].map(choice => bank.byId.get(choice)),
      key: keyFor(plan.level, id), clip: target.clip,
      prompt: plan.level === 'picture-words' ? 'picture-en-choose-words' : 'picture-en-choose-picture',
    };
  });
}
