/** @file Rule 9: not too alike. Ten features, and the picture itself. */
import { middle } from '../../src/core/shape.js';
import { partOf } from '../../src/shared/campaign.js';
import { ALIKE } from './limits.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {{ middle: [number, number], end: [number, number], kind: string }} Drawn */
/** @typedef {{ id: number, card: (string|number)[], picture: Drawn[] }} Seen */

/** Flat, upright, slanted, bent or round. */
function lie(/** @type {Level['pieces'][number]} */ piece) {
  if (piece.body) return piece.body.line.length === 1 ? 'o' : 'L';
  const a = piece.holes[0];
  const b = piece.holes[piece.holes.length - 1];
  if (Math.abs(a[1] - b[1]) < 0.1) return '-';
  return Math.abs(a[0] - b[0]) < 0.1 ? '|' : '/';
}

const counted = (/** @type {string[]} */ list) => [...new Set(list)].sort().map((x) => `${x}${list.filter((y) => y === x).length}`).join('');
const bucket = (/** @type {number} */ wins) => (wins >= 0.75 ? 'a' : wins >= 0.5 ? 'b' : wins >= 0.2 ? 'c' : 'd');

/**
 * What a level is like. `order`: the kinds of the pieces as the plan frees them.
 * @param {Level} level
 * @param {{ ideas: string[], length: number, order: string, moons: number, thumb: number, causes: string }} facts
 * @returns {Seen}
 */
export function seenOf(level, { ideas, length, order, moons, thumb, causes }) {
  const kinds = (/** @type {string} */ kind) => level.pieces.filter((piece) => piece.kind === kind).length;
  return {
    id: level.id,
    card: [
      ideas.slice().sort().join('+') || 'none',
      level.pieces.length,
      `${level.stars.length}/${level.holes.length - level.stars.length}`,
      `${kinds('wood')}.${kinds('iron')}.${level.pieces.length - kinds('wood') - kinds('iron')}`,
      counted(level.pieces.map(lie)),
      length,
      order,
      moons,
      bucket(thumb),
      causes,
    ],
    picture: level.pieces.map((piece) => {
      const a = piece.holes[0];
      const b = piece.holes[piece.holes.length - 1];
      return { middle: middle(piece), end: [b[0] - a[0], b[1] - a[1]], kind: piece.kind };
    }),
  };
}

export const sharedFeatures = (/** @type {Seen} */ a, /** @type {Seen} */ b) => a.card.filter((v, i) => v === b.card[i]).length;

/** How far apart two boards look: pieces paired up, straight and mirrored. */
export function pictureGap(/** @type {Seen} */ a, /** @type {Seen} */ b) {
  if (a.picture.length !== b.picture.length) return 9;
  let best = 9;
  for (const side of [1, -1]) {
    const left = b.picture.slice();
    let total = 0;
    for (const p of a.picture) {
      const cost = (/** @type {Drawn} */ q) => {
        const end = [q.end[0] * side, q.end[1]];
        return Math.hypot(p.middle[0] - q.middle[0] * side, p.middle[1] - q.middle[1])
          + 0.5 * Math.min(Math.hypot(p.end[0] - end[0], p.end[1] - end[1]), Math.hypot(p.end[0] + end[0], p.end[1] + end[1]))
          + (p.kind === q.kind ? 0 : 0.4);
      };
      let k = 0;
      for (let i = 1; i < left.length; i += 1) if (cost(left[i]) < cost(left[k])) k = i;
      total += cost(left[k]);
      left.splice(k, 1);
    }
    best = Math.min(best, total / a.picture.length);
  }
  return best;
}

/**
 * Why two levels are too alike, or ''. The levels of part 1 teach one thing
 * after another and may be alike in their features, not in their picture.
 */
export function alikeText(/** @type {Seen} */ a, /** @type {Seen} */ b) {
  const shared = partOf(a.id) === 1 && partOf(b.id) === 1 ? 0 : sharedFeatures(a, b);
  if (shared > ALIKE.features) return `shares ${shared} of 10 features`;
  return pictureGap(a, b) < ALIKE.picture ? 'is nearly the same picture' : '';
}

/**
 * The faults of rule 9, by level number. The later level of a pair is the one to change.
 * @param {Seen[]} all
 */
export function alikeFaults(all) {
  /** @type {Map<number, string>} */
  const faults = new Map();
  const sorted = all.slice().sort((a, b) => a.id - b.id);
  sorted.forEach((b, i) => {
    for (const a of sorted.slice(0, i)) {
      const text = alikeText(a, b);
      if (!text) continue;
      faults.set(b.id, `${text} with level ${a.id}`);
      break;
    }
  });
  return faults;
}
