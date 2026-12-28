// Opening a prompt preserves its random choices. Only interaction promotes
// the prompt to Continue. Also recognize evidence from pre-2.29 saves.
export function playedClassic(d) {
  return Boolean(d && (d.started || d.index || d.resolved || d.attempted?.length || d.counted?.length
    || d.actOutMoves?.length || (d.helped?.includes(d.index) && !d.questions[d.index].showModel)));
}

export function playedJourney(d) {
  if (!d) return false;
  const s = d.state;
  return Boolean(d.started || d.index || s.resolved || s.showModel || s.placed
    || s.chosen?.length || s.tokens?.length || s.attempted?.length || s.quantity);
}

export function playedNumbers(d) {
  return Boolean(d && (d.index || d.resolved || d.hint || d.helped?.includes(d.index) || d.attempted?.length));
}

export function playedActivity(d) {
  return Boolean(d && !d.done && Number.isSafeInteger(d.at) && d.at > 0 &&
    (d.started || d.index || d.solved || d.helped?.length || d.data?.selected || d.data?.steps?.[0]?.built?.length));
}

export function pendingWriting(entries, letters) {
  const choices = [];
  for (const [key, draft] of Object.entries(entries)) {
    const match = /^(hebrew|english):(main|alternate):(\d{1,2}):(copy|memory|trace)$/.exec(key);
    if (!match || !Number.isSafeInteger(draft?.at) || draft.done || draft.at <= 0) continue;
    const [, language, form, position, mode] = match;
    const index = Number(position);
    if (!letters[language]?.[index]) continue;
    const started = mode === 'trace' ? draft.stroke > 0 || draft.fraction > 0
      : draft.lines?.length || (mode === 'memory' && draft.hidden);
    if (started) choices.push({ kind:'writing', value:{ language, form, index, mode, at:draft.at } });
  }
  return choices;
}
