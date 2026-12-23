/** @file What every animal's movement is made of: pieces of time, and ways through places. */

import { CatmullRomCurve3, Vector3 } from 'three';

export const clamp = (v) => Math.max(0, Math.min(1, v));
/** How far `t` is from `from` to `to`, 0 to 1. */
export const span = (t, from, to) => clamp((t - from) / (to - from));
export const ease = (k) => k * k * (3 - 2 * k);
export const mix = (a, b, k) => a + (b - a) * k;
/** A little too far, then back. */
export const over = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
/** Up and down again between two moments: 0, 1 halfway, 0. */
export const arch = (t, from, to) => Math.sin(span(t, from, to) * Math.PI);

/** How thin somebody is behind the glass: there is no room behind a painted porthole. */
export const FLAT = 0.12;

/** Which side has room for whoever gets out of a porthole at `x`: 1 to the right, -1 to the left. */
export const away = (x) => (x > 0.2 ? -1 : 1);

/**
 * A smooth way through places.
 * @param {number[][]} points
 * @returns {(k: number) => { p: number[], d: number[] }} the place, and the way it is heading, at `k` from 0 to 1
 */
export function route(points) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
  const p = new Vector3();
  const d = new Vector3();
  return (k) => {
    const at = clamp(k);
    curve.getPoint(at, p);
    curve.getTangent(Math.min(0.999, Math.max(0.001, at)), d);
    return { p: p.toArray(), d: d.toArray() };
  };
}

/**
 * What `value` was over the last moment, evened out: a body that turns takes its
 * time, also where the way it goes doubles back.
 */
export function lag(value, f, long = 0.3) {
  let sum = 0;
  for (let i = 0; i < 8; i++) sum += value(f - (i * long) / 8);
  return sum / 8;
}

/** One beat in two: quick while it pushes (up to `quick`), then slowly back. Gives 0, 1, 0. */
export function stroke(phase, quick) {
  const beat = phase - Math.floor(phase);
  return beat < quick ? ease(beat / quick) : 1 - ease((beat - quick) / (1 - quick));
}

/** Shut eyes for a moment now and then: the height of an eye at time `t`. */
export function blink(t, every = 4.3) {
  const k = (t % every) / 0.18;
  return k < 1 ? 1 - 0.9 * Math.sin(k * Math.PI) : 1;
}
