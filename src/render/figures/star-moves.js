/**
 * @file How a starfish moves, as plain numbers. A real one walks on many small tube feet that let go
 * and take hold in a wave, turns the tips of her arms up while she moves (her eyes sit there), and
 * lets one arm lead while the others trail. So: she lets go arm by arm when she is taken up, lays
 * her arms down one after another, reaches with the arm that leads and drags the rest.
 *
 * Everything follows from the values given and the time, so it can be stopped anywhere. In calm
 * motion nothing sways, trails or breathes; what shows a state stays.
 */

import { armAngle } from './star-bones.js';

/**
 * @typedef {{ lift: number, reach: number|null, reachFar: number, asleep: boolean,
 *             look: [number, number]|null, drag: [number, number], bump: number, wiggle: number,
 *             cheer: number }} Mood
 *  `reach`: the direction she leans to, or null. `reachFar` 0 to 1: how much. `look`: the way to what
 *  she looks at, a vector from her, or null for the child. `drag`: the way and speed she is being
 *  moved. `bump`, `wiggle` and `cheer`: what is left of such a moment, 1 at its start, 0 when over.
 */
/** @typedef {{ side: number, tip: number, curl: number, long: number }} Arm
 *  Bend of the arm in the plane, extra bend of its end, its end lifted to the child, its length. */
/** @typedef {{ arms: Arm[], size: number, rise: number, tiltX: number, tiltY: number, turn: number,
 *              shift: number, open: number, shut: number, asleep: boolean, lookX: number, lookY: number,
 *              smile: number, oh: number }} Pose */

/** Arm by arm: the order in which her feet let go. */
const PEEL = [0, 0.36, 0.18, 0.27, 0.09];
/** Speed at which she trails as far as she can. */
const FAST = 6;

const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
const smooth = (from, to, x) => {
  const t = clamp((x - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};
/** An angle between -PI and PI. */
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** A pose to fill, so that nothing is made while she moves. @returns {Pose} */
export const createPose = () => ({
  arms: Array.from({ length: 5 }, () => ({ side: 0, tip: 0, curl: 0, long: 1 })),
  size: 1, rise: 0, tiltX: 0, tiltY: 0, turn: 0, shift: 0,
  open: 1, shut: 0, asleep: false, lookX: 0, lookY: 0, smile: 1, oh: 0,
});

/** One arm that turns its tip up to have a look, now and then. */
function peek(time, k) {
  const beat = time / 2.6;
  const n = Math.floor(beat);
  const chosen = (n * 3 + 1) % 5;
  return chosen === k ? Math.sin(Math.PI * smooth(0.1, 0.75, beat - n)) : 0;
}

/** Closed for a moment, every few seconds. */
function blink(time) {
  const t = time % 3.7;
  return t < 0.16 ? Math.sin((Math.PI * t) / 0.16) : 0;
}

/**
 * @param {Pose} out @param {Mood} mood @param {number} time seconds, different for every starfish
 * @param {boolean} calm
 * @returns {Pose}
 */
export function starPose(out, mood, time, calm) {
  const { lift, asleep, drag, bump, wiggle, cheer } = mood;
  const live = calm ? 0 : 1;
  const speed = Math.hypot(drag[0], drag[1]);
  const trail = live * clamp(speed / FAST, 0, 1);
  const way = Math.atan2(drag[1], drag[0]);
  const jolt = Math.sin(Math.PI * bump) * live;
  const shake = Math.sin(wiggle * 22) * wiggle * live;
  const wave = Math.sin(Math.PI * clamp(cheer * 1.15, 0, 1));
  const breath = asleep ? Math.sin(time * 1.25) : Math.sin(time * 2.1);

  for (let k = 0; k < 5; k++) {
    const arm = out.arms[k];
    const angle = armAngle(k);
    const free = smooth(PEEL[k], PEEL[k] + 0.62, lift);
    // Holding on: flat, only a slow stir. Let go: the tip comes up.
    let side = live * (asleep ? 0.015 : 0.045) * Math.sin(time * 0.9 + k * 1.9) * (1 - free);
    let curl = free * 0.55 + live * free * 0.16 * Math.sin(time * 5.2 + k * 1.26);
    let long = 1 - 0.05 * free;
    // Seen from the front a lifted tip hardly shows, so a tip that comes free curls aside as well.
    let tip = free * (0.5 + live * 0.18 * Math.sin(time * 4.3 + k * 1.6));
    if (!asleep) {
      const look = live * (1 - lift) * peek(time, k);
      curl += 0.75 * look;
      tip += 0.5 * look;
    }
    if (trail > 0) {
      const lead = Math.cos(angle - way);
      // The arms beside her path bend back, the first one stretches out ahead.
      const back = wrap(way + Math.PI - angle) * trail * (1 - Math.max(0, lead) ** 2);
      side += back * 0.4;
      tip = tip * (1 - trail) + back * 0.45;
      long += trail * (0.2 * Math.max(0, lead) ** 3 + 0.12 * Math.max(0, -lead));
      curl += trail * (0.5 * Math.max(0, lead) ** 3 - 0.25 * Math.max(0, -lead));
    }
    if (mood.reach !== null && mood.reachFar > 0) {
      const off = wrap(mood.reach - angle);
      const near = Math.max(0, 1 - Math.abs(off) / 1.26) * mood.reachFar;
      side += clamp(off, -0.62, 0.62) * near;
      long += 0.38 * near;
      curl += 0.3 * near - 0.2 * mood.reachFar * (1 - near);
      tip = tip * (1 - near) + clamp(off, -0.5, 0.5) * near;
    }
    curl += jolt * 0.55;
    tip += jolt * 0.55;
    long -= jolt * 0.1;
    side += shake * 0.3 * (k % 2 ? -1 : 1);
    curl += live * wave * 0.45;
    tip += live * wave * 0.6 * Math.sin(cheer * 14 + k * 1.26);
    arm.side = side;
    arm.tip = clamp(tip, -0.7, 0.7);
    arm.curl = curl;
    arm.long = long;
  }

  out.size = (1 + 0.24 * lift) * (1 + live * (asleep ? 0.028 : 0.012) * breath * (1 - lift)) * (1 - 0.07 * jolt);
  out.rise = 0.22 * lift;
  // She leans into the way she goes, and towards the hole she reaches for.
  const leanX = live * drag[0] * 0.035 + (mood.reach === null ? 0 : Math.cos(mood.reach) * 0.22 * mood.reachFar);
  const leanY = live * drag[1] * 0.035 + (mood.reach === null ? 0 : Math.sin(mood.reach) * 0.22 * mood.reachFar);
  out.tiltY = clamp(leanX, -0.4, 0.4);
  out.tiltX = clamp(-leanY, -0.4, 0.4) - 0.12 * lift;
  out.turn = live * (asleep ? 0 : 0.02 * Math.sin(time * 0.6) - clamp(drag[0] * 0.03, -0.2, 0.2) * lift) + shake * 0.12;
  out.shift = shake * 0.07;

  const squint = bump > 0.25 ? 1 : 0;
  const shut = asleep || squint || wiggle * live > 0.3;
  out.asleep = asleep;
  out.shut = shut ? 1 : 0;
  out.open = shut ? 0 : 1 - 0.92 * live * blink(time) + 0.14 * lift;
  let lookX = live * 0.35 * Math.sin(time * 0.47) * Math.sin(time * 0.29);
  let lookY = 0;
  if (mood.look) {
    const long = Math.hypot(mood.look[0], mood.look[1]) || 1;
    lookX = mood.look[0] / long;
    lookY = mood.look[1] / long;
  }
  out.lookX = lookX;
  out.lookY = lookY;
  // A round mouth while she is swept along.
  const oh = lift > 0.3 && trail > 0.35 ? 1 : 0;
  out.oh = oh;
  out.smile = oh ? 0 : asleep ? 0.6 : 1 + 0.25 * wave;
  return out;
}
