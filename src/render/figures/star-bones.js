/**
 * @file The bones of one starfish. `head` is her middle. Each arm has two joints, so that it bends
 * softly and can turn its tip up. The face has a bone for everything that changes.
 */

/** Numbers within the bones of one starfish. The arms follow: inner 0-4, outer 0-4. */
export const BONE = Object.freeze({ head: 0, eyes: 1, pupils: 2, lids: 3, smile: 4, oh: 5, inner: 6, outer: 11 });
export const PER_STAR = 16;
/** Where the joints of an arm are, from her middle. */
export const JOINT = Object.freeze({ inner: 0.13, outer: 0.29 });

/** The way arm `k` points: the first one up, then against the clock. */
export const armAngle = (k) => Math.PI / 2 + (k * Math.PI * 2) / 5;

const step = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * Which bones move this place of her body, and how much: the middle, the arm it is on, and, in the
 * hollow between two arms, a little of the neighbour.
 * @param {number} x @param {number} y
 * @returns {[number, number][]}
 */
export function armWeights(x, y) {
  const turns = ((Math.atan2(y, x) - Math.PI / 2) / (Math.PI * 2)) * 5;
  const nearest = Math.round(turns);
  const off = turns - nearest;
  const arm = ((nearest % 5) + 5) % 5;
  const other = (arm + (off < 0 ? 4 : 1)) % 5;
  const along = Math.hypot(x, y) * Math.cos((off * Math.PI * 2) / 5);
  const onArm = step(0.09, 0.22, along);
  const outer = step(0.19, 0.47, along);
  const shared = 0.5 * step(0.22, 0.5, Math.abs(off));
  return [
    [BONE.head, 1 - onArm],
    [BONE.inner + arm, onArm * (1 - outer) * (1 - shared)],
    [BONE.outer + arm, onArm * outer * (1 - shared)],
    [BONE.inner + other, onArm * shared],
  ];
}
