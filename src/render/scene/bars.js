/**
 * @file The planks over the porthole while a level is played (docs/design.md section 7). The pieces
 * hold them: each piece that leaves takes its share of the halves with it, so that the last one goes
 * with the last piece. Wood and ice float up under water and fall in the air. A step back puts them
 * back. Now and then whoever waits pushes against them.
 */

import { boardsFor, createPlanks } from '../figures/index.js';
import { FLOOR } from '../places/anchors.js';
import { soak } from '../sea/index.js';

/** @typedef {import('../../contracts.js').Level} Level */

/** A half that lets go is clear of the porthole after this many seconds. */
const CLEAR_S = 0.6;
const CALM_S = 0.35;
/** A half that fell lies this long, then shrinks away. */
const LIE_S = 0.35;
const FADE_S = 0.3;
/** Seconds between two pushes, how long one takes, and when the first comes. */
const PUSH = { every: 6.5, long: 0.8, first: 2.5 };

/**
 * How many halves are off when `gone` of the `leaving` pieces have left, with `boards` planks. The
 * halves of all planks but the last are shared out over the pieces before the last; the last plank
 * goes whole, with the last piece.
 */
export const halvesOff = (gone, leaving, boards) => {
  if (!leaving || gone <= 0) return 0;
  if (gone >= leaving) return 2 * boards;
  return Math.ceil((gone * 2 * (boards - 1)) / (leaving - 1) - 1e-9);
};

/** The number of pieces that can leave: all but one that has to stay. @param {Level} level */
export const leavingOf = (level) => level.pieces.length - (level.lamp === undefined ? 0 : 1);

/** @param {any} root */
export function createBars(root) {
  /** @type {ReturnType<typeof createPlanks>|null} */
  let planks = null;
  /** @type {Level|null} */
  let level = null;
  /** How many halves are off, or null before the first picture. @type {number|null} */
  let off = null;
  /** The halves on their way, by their number. @type {Map<number, any>} */
  const going = new Map();
  /** When this level came in, on the clock of the board. */
  let since = null;
  /** Seconds since a half came back, by its number. @type {Map<number, number>} */
  const back = new Map();

  function drop() {
    if (planks) {
      root.remove(planks.group);
      planks.dispose();
    }
    planks = null;
    off = null;
    going.clear();
    back.clear();
    since = null;
  }

  function home(i, size = 1) {
    const at = planks.rest[i];
    planks.set(i, at.x, at.y, at.angle, size);
  }

  function release(i, { water, calm, top }) {
    const at = planks.rest[i];
    back.delete(i);
    going.set(i, {
      t: 0, calm, water, top, x: at.x, y: at.y, a: at.angle, lain: -1,
      vx: at.side * (water ? 0.35 : 0.8), vy: water ? 0.8 : 1.4,
      va: at.side * (water ? 0.9 : -2.4),
      low: FLOOR + at.high * 1.2,
    });
  }

  /** One step of a half on its way. Whether it is still there. */
  function fly(i, it, dt) {
    it.t += dt;
    if (it.calm) {
      home(i, 1 - it.t / CALM_S);
      return it.t < CALM_S;
    }
    let size = 1;
    if (it.lain >= 0) {
      it.lain += dt;
      it.a += (Math.round(it.a / Math.PI) * Math.PI - it.a) * Math.min(1, dt * 16);
      size = 1 - Math.max(0, it.lain - LIE_S) / FADE_S;
    } else {
      it.vy = it.water ? Math.min(6, it.vy + 7 * dt) : it.vy - 17 * dt;
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.a += it.va * dt;
      if (!it.water) {
        // It lies flat by the time it arrives.
        const near = Math.max(0, Math.min(1, 1 - (it.y - it.low) / 1.6));
        it.a += (Math.round(it.a / Math.PI) * Math.PI - it.a) * Math.min(1, dt * 12 * near);
        if (it.y <= it.low) {
          it.y = it.low;
          it.lain = 0;
        }
      }
    }
    // Never into the sand, however it is turned.
    const reach = Math.abs(Math.sin(it.a)) * planks.rest[i].long / 2 + planks.rest[i].high;
    planks.set(i, it.x, Math.max(it.y, FLOOR + reach), it.a, size);
    return it.lain >= 0 ? size > 0 : it.y < it.top + 1.5 && it.t < 3;
  }

  /** The plank that whoever waits pushes against: the last to come off, while it is still on. */
  const pushed = () => (planks && off !== null && off < planks.rest.length ? planks.rest.length - 2 : null);

  return {
    /** @param {Level} next */
    load(next) {
      drop();
      level = next;
      planks = createPlanks({ window: next.window, boards: boardsFor(leavingOf(next)), look: next.place === 'ice' ? 'ice' : 'wood', animal: next.animal });
      soak(planks.group);
      root.add(planks.group);
    },
    /**
     * What the picture shows now: so many pieces that can leave are gone.
     * @param {number} gone @param {{ water: boolean, calm: boolean, top: number }} how
     */
    want(gone, how) {
      if (!planks) return;
      const next = halvesOff(gone, leavingOf(level), planks.rest.length / 2);
      if (next === off) return;
      if (off === null) {
        for (let i = 0; i < planks.rest.length; i += 1) home(i, i < next ? 0 : 1);
      } else if (next > off) {
        for (let i = off; i < next; i += 1) release(i, how);
      } else {
        for (let i = next; i < off; i += 1) {
          going.delete(i);
          if (how.calm) home(i);
          else back.set(i, 0);
        }
      }
      off = next;
    },
    /**
     * @param {number} dt @param {number} clock @param {boolean} still whether nobody pushes
     * @returns {number} how far whoever waits is in a push, 0 to 1
     */
    update(dt, clock, still) {
      if (!planks) return 0;
      since ??= clock;
      for (const [i, it] of going) if (!fly(i, it, dt)) { going.delete(i); home(i, 0); }
      for (const [i, t] of back) {
        const k = Math.min(1, (t + dt) / 0.25);
        home(i, k + 0.25 * Math.sin(Math.PI * k));
        if (k < 1) back.set(i, t + dt);
        else back.delete(i);
      }
      const i = pushed();
      const t = (clock - since - PUSH.first) % PUSH.every;
      if (i === null || back.size) return 0;
      const k = still || clock - since < PUSH.first || t > PUSH.long ? 1 : t / PUSH.long;
      // Two knocks, and the plank shakes on its nails and holds.
      const shake = Math.sin(k * Math.PI * 5) * (1 - k);
      for (const half of [i, i + 1]) {
        const at = planks.rest[half];
        planks.set(half, at.x, at.y + Math.abs(shake) * 0.035, at.angle + at.side * shake * 0.05, 1);
      }
      return k < 1 ? Math.abs(shake) : 0;
    },
    /** Seconds until what is on its way is clear of the porthole. */
    get clearIn() {
      let most = 0;
      for (const it of going.values()) most = Math.max(most, (it.calm ? CALM_S : CLEAR_S) - it.t);
      return most;
    },
    get busy() { return going.size > 0 || back.size > 0; },
    dispose: drop,
  };
}
