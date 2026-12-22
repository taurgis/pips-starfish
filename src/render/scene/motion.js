/**
 * @file How things move, as plain numbers: a piece that swings in water or in air, the way a starfish
 * travels, and the easing that the rest of the board uses. No Three.js.
 */

/** @param {number} k @returns {number} k between 0 and 1 */
export const clamp01 = (k) => Math.min(1, Math.max(0, k));

/** Slow start and slow end. */
export const smooth = (/** @type {number} */ k) => {
  const t = clamp01(k);
  return t * t * (3 - 2 * t);
};

/** The `k` at which `smooth(k)` is `y`. */
export const unsmooth = (/** @type {number} */ y) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp01(y)) / 3);

/** Past the end and back again: for something that pops up. */
export const pop = (/** @type {number} */ k) => {
  const t = clamp01(k) - 1;
  return 1 + t * t * (2.7 * t + 1.7);
};

/** Seconds a quarter turn takes until it knocks against a starfish. */
const FALL = { water: 0.6, air: 0.38 };
/** How a bounce off a starfish goes: at most so far, so long for one hop, so fast it dies out. */
const BOUNCE = { water: { most: 0.11, hop: 0.34, fade: 0.22 }, air: { most: 0.16, hop: 0.23, fade: 0.17 } };
/** A free swing: how fast it goes, and how far it may shoot past where it ends. */
const FREE = { water: { rate: 4.8, past: 0.2 }, air: { rate: 8.4, past: 0.27 } };
/** Calm: a short even turn, without weight. */
const CALM_S = 0.3;
/** What is left of a free swing when it counts as still, in radians. */
const STILL = 0.012;

/**
 * One swing over `by` radians. `angle(t)` is how far it has turned after `t` seconds; it starts at 0
 * without a jerk and ends at `by`. A swing that `rests` against something speeds up, knocks at
 * `knock` seconds and springs back a little, never through what it rests against. A free swing
 * shoots past and settles. `long`: after this many seconds it hangs still.
 * @param {number} by
 * @param {{ rests: boolean, water: boolean, calm?: boolean }} how
 * @returns {{ long: number, knock: number | null, angle(t: number): number }}
 */
export function swingCurve(by, { rests, water, calm = false }) {
  const way = Math.sign(by);
  const far = Math.abs(by);
  if (calm) {
    return { long: CALM_S, knock: rests ? CALM_S : null, angle: (t) => by * smooth(t / CALM_S) };
  }
  const medium = water ? 'water' : 'air';
  if (rests) {
    const knock = FALL[medium] * Math.min(1.6, Math.max(0.4, Math.sqrt(far / (Math.PI / 2))));
    const { most, hop, fade } = BOUNCE[medium];
    const back = Math.min(most, far * 0.14);
    const long = knock + hop * 2;
    return {
      long,
      knock,
      angle(t) {
        if (t <= 0) return 0;
        if (t < knock) return by * (t / knock) ** (water ? 1.7 : 2);
        if (t >= long) return by;
        const after = t - knock;
        return by - way * back * Math.abs(Math.sin((Math.PI * after) / hop)) * Math.exp(-after / fade);
      },
    };
  }
  const { rate, past } = FREE[medium];
  // The share by which it shoots past, and from that the damping that gives it.
  const share = Math.min(past, far * 0.2) / Math.max(far, 1e-3);
  const log = Math.log(Math.max(share, 1e-3));
  const damping = -log / Math.sqrt(Math.PI ** 2 + log ** 2);
  const root = Math.sqrt(1 - damping ** 2);
  const long = Math.min(water ? 1.9 : 1.3, Math.max(0.3, Math.log(far / root / STILL) / (damping * rate)));
  return {
    long,
    knock: null,
    angle(t) {
      if (t <= 0) return 0;
      if (t >= long) return by;
      const w = rate * root;
      const left = Math.exp(-damping * rate * t) * (Math.cos(w * t) + (damping / root) * Math.sin(w * t));
      // The last bit is eased out, so that it does not stop with a tick.
      return by * (1 - left * (1 - smooth((t / long - 0.75) * 4)));
    },
  };
}

/**
 * The way of a starfish from one hole to another: seconds, and the height of the arc she makes.
 * @param {number} far world units @param {boolean} calm
 */
export function travel(far, calm) {
  return calm
    ? { long: 0.2, arc: 0 }
    : { long: Math.min(0.5, 0.17 + 0.075 * far), arc: Math.min(0.55, 0.14 * far) };
}

/**
 * Turn a point about another.
 * @param {number} x @param {number} y @param {[number, number]} about @param {number} by
 * @param {number[]} out gets x at `at` and y after it @param {number} [at]
 */
export function turnAbout(x, y, about, by, out, at = 0) {
  const c = Math.cos(by);
  const s = Math.sin(by);
  const dx = x - about[0];
  const dy = y - about[1];
  out[at] = dx * c - dy * s + about[0];
  out[at + 1] = dx * s + dy * c + about[1];
}
