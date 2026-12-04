// Trophy shelf (1.17): trophies for finishing pictures. Worked out only from the finished-pictures list
// (store.done()) and the picture list — read-only, nothing new is saved, no network.
const COUNTS = [[1, '\u{1F31F}', 'First picture'], [5, '\u{1F3C5}', '5 pictures'], [10, '\u{1F396}\uFE0F', '10 pictures'], [25, '\u{1F947}', '25 pictures'], [50, '\u{1F451}', '50 pictures'], [100, '\u{1F48E}', '100 pictures']];
/**
 * @param {Array} pictures  all playable pictures ({ id, cat, diff, grid? })
 * @param {Object} done     finished map id -> time (unknown ids are ignored)
 * @returns {Array<{id,emoji,name,have,need,got}>} in shelf order (only trophies that can be won with these pictures)
 */
export function trophies(pictures, done = {}) {
  const fin = pictures.filter((p) => done && done[p.id]);
  const n = fin.length, total = pictures.length;
  const cats = new Set(pictures.map((p) => p.cat)), gotCats = new Set(fin.map((p) => p.cat));
  const has = (f) => pictures.some(f), first = (f) => (fin.some(f) ? 1 : 0);
  const out = [];
  for (const [need, emoji, name] of COUNTS) if (need < total) out.push({ id: 'n' + need, emoji, name, have: Math.min(n, need), need });
  if (has((p) => p.grid)) out.push({ id: 'grid', emoji: '\u{1F7EA}', name: 'First Grid', have: first((p) => p.grid), need: 1 });
  if (has((p) => p.diff === 'hard')) out.push({ id: 'hard', emoji: '\u{1F4AA}', name: 'First Hard', have: first((p) => p.diff === 'hard'), need: 1 });
  if (has((p) => p.diff === 'epic')) out.push({ id: 'epic', emoji: '\u{1F3C6}', name: 'First Epic', have: first((p) => p.diff === 'epic'), need: 1 });
  if (cats.size > 1) out.push({ id: 'cats', emoji: '\u{1F308}', name: 'Every kind', have: gotCats.size, need: cats.size });
  if (total) out.push({ id: 'all', emoji: '\u2728', name: 'Every picture', have: n, need: total });
  for (const t of out) t.got = t.have >= t.need;
  return out;
}
/** Trophies won by going from `before` to `after` (finished maps). Empty when nothing new (e.g. a picture finished again). */
export function newTrophies(pictures, before, after) {
  const was = new Set(trophies(pictures, before).filter((t) => t.got).map((t) => t.id));
  return trophies(pictures, after).filter((t) => t.got && !was.has(t.id));
}
/** Shelf order: won trophies first (in order), then the ones still to win (in order, so the next goal comes right after). */
export const shelfOrder = (list) => [...list.filter((t) => t.got), ...list.filter((t) => !t.got)];
