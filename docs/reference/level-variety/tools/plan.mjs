// The 200 places: twenty sets of ten, what is new where, and what each place asks for.
export const SETS = [
  { place: 'reef', fresh: ['tide'], own: true }, { place: 'reef', fresh: ['sleeper'] },
  { place: 'ship', fresh: ['bell'] }, { place: 'ship', fresh: ['hook', 'wheel'] }, { place: 'ship' },
  { place: 'kelp', fresh: ['flow'] }, { place: 'kelp', fresh: ['keep'] }, { place: 'kelp' },
  { place: 'cave', fresh: ['bubble'] }, { place: 'cave', fresh: ['block'] }, { place: 'cave' },
  { place: 'deep', fresh: ['buoy'] }, { place: 'deep' }, { place: 'deep' },
  { place: 'ice', fresh: ['anemone'] }, { place: 'ice' }, { place: 'ice' },
  { place: 'harbour' }, { place: 'harbour' }, { place: 'harbour' }];
const A = ['show', 'use', 'twist', 'breather', 'stretch', 'sly', 'breather', 'mix', 'peak', 'feast'], B = ['show', 'use', 'sly', 'stretch', 'breather', 'twist', 'mix', 'breather', 'peak', 'feast'];
export const role = (n) => (Math.floor((n - 1) / 10) % 2 ? B : A)[(n - 1) % 10];
const known = (s) => new Set(['plain', ...SETS.slice(0, s).flatMap((x) => x.fresh ?? [])]);
/** Extra moves on top of the shortest way that the make-believe child may need, per role: climbs slowly. */
export const band = (r, s) => { const t = s / 19; return { show: [0, 6], use: [0, 9], breather: [0, 9], feast: [0, 12], twist: [3, 9 + 5 * t], stretch: [4, 10 + 5 * t], mix: [4, 10 + 6 * t], sly: [4, 11 + 6 * t], peak: [8 + 4 * t, 15 + 10 * t] }[r]; };
/** Does this board fit this place? 0 = no, else a bonus. */
export function fits(x, n) { const s = Math.floor((n - 1) / 10), r = role(n), S = SETS[s], K = known(s), F = S.fresh ?? []; const ids = x.id.split('+'); if (!ids.every((i) => K.has(i) || F.includes(i))) return false; const fresh = ids.some((i) => F.includes(i)), solo = ids.every((i) => F.includes(i) || i === 'tide' || i === 'plain'); const easy = x.child.stuck <= (r === 'show' ? 0.35 : 0.7) && x.thumb >= 0.5, tough = !easy && (x.thumb < 0.5 || x.sly);
  const extra = x.child.moves - x.len, [lo, hi] = band(r, s); if (extra < lo || extra > hi || x.child.p90 > 48 || x.dead > 0.6) return false; const t = s / 19; if (x.child.stuck > (r === 'peak' ? 3 + 1.2 * t : 2 + t)) return false;
  switch (r) { case 'show': return F.length ? fresh && solo && x.n <= (F.includes('hook') ? 3 : 2) && easy && x.len >= 2 : x.n <= 3 && easy && ids[0] !== 'plain';
    case 'use': return (F.length ? fresh && solo && x.n >= 2 && x.len >= 4 : x.n === 3 && ids[0] !== 'plain') && x.child.stuck <= 1.6 && x.thumb >= 0.4;
    case 'breather': return !(fresh && F.length && x.n === 2) && easy && x.n >= 2; case 'feast': return x.n >= 4 && x.child.stuck <= 1.2 && x.len >= 5;
    case 'twist': return (F.length ? fresh : true) && x.thumb < 0.55 && x.n >= 3; case 'stretch': return (F.length ? fresh : ids.length > 1) && tough && x.n >= 3; case 'mix': return (ids.length > 1 || s < 3) && tough; case 'sly': return x.sly && x.n >= 3; case 'peak': return tough && x.n >= 3 && (s < 2 || ids.length > 1); } return false; }
