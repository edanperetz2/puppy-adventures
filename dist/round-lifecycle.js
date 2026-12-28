import { finishSession } from './engine.js?v=2.7.1-pepper';

export function checkpointScoredRound(round, drafts, key, encode = value => value, interacted = true) {
  if (round.awarded) return;
  if (interacted) round.at = Date.now();
  drafts[key] = encode(round);
}

// Questions, story pages and illustrated adventures keep their original
// storage shapes. All three can finish only from a resolved final step.
const awarding = new WeakSet();
export function finishLastStep(round, length, resolved, award) {
  if (round.done || round.awarded || awarding.has(round) || !resolved ||
      !Number.isInteger(length) || length < 1 || round.index !== length - 1) return null;
  awarding.add(round);
  try { return award(round.id, length); }
  finally { awarding.delete(round); }
}

export function finishScoredRound(round, drafts, key, award, length = round.questions?.length, resolved = round.resolved) {
  const reward = finishLastStep(round, length, resolved, award);
  if (!reward) return null;
  round.awarded = true;
  if (drafts[key]?.id === round.id) delete drafts[key];
  return reward;
}

// A save in another tab can change a different path in the same subject.
// Apply just this tab's edits to the last stored map. Preserve a replacement
// round, a finished round's deletion and any step further along in that round.
export function mergeDraftEdits(previous, local = {}, stored = {}) {
  const before = previous ? JSON.parse(previous) : {};
  const next = new Map(Object.entries(stored || {}));
  for (const key of new Set([...Object.keys(before), ...Object.keys(local)])) {
    const old = before[key], edit = local[key], other = next.get(key);
    if (JSON.stringify(old) === JSON.stringify(edit)) continue;
    if (old && !other && old.id === edit?.id) continue;
    if (other && other.id !== edit?.id && other.id !== old?.id) {
      if (!edit || edit.id === old?.id || other.started || other.index > 0 || !edit.started) continue;
    }
    if (edit && other && edit.id === other.id) {
      if (other.index > edit.index) continue;
      if (other.index === edit.index && ((other.resolved || other.state?.resolved) && !(edit.resolved || edit.state?.resolved)
        || other.at > edit.at)) continue;
    }
    if (edit) next.set(key, edit);
    else next.delete(key);
  }
  return Object.fromEntries(next);
}

export function awardLocalRound(progress, awarded, mission, assisted, letters, id, length) {
  if (awarded.includes(id)) return { progress, sticker: null, awarded };
  return { ...finishSession(progress, mission, assisted, letters, length), awarded: [...awarded, id].slice(-10000) };
}
