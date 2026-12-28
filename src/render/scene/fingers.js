/**
 * @file The starfish that a finger has: she comes up, follows, leans towards an open hole and goes
 * back. And what cannot move gives a short shake. It never decides what is allowed: the game does.
 */

import { clamp01, smooth } from './motion.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('./picture.js').Picture} Picture */

/** How near a carried starfish has to be to an open hole to reach for it, in world units. */
const SNAP = 0.62;
/** She is held a little above the finger, so that the finger does not cover her face. */
const ABOVE = 0.3;
/** The ring round her is wider than a hole's, so that it shows round her arms. */
const ROUND = 0.62;
/** Seconds: up, back to her hole, a shake. */
const UP_S = 0.14;
const BACK_S = 0.24;
const SHAKE_S = 0.38;

export function createFingers() {
  /** @type {Level|null} */
  let level = null;
  /** @type {{ star: number, hole: number, open: number[], x: number, y: number, lift: number,
   *            to: [number, number] | null, over: number | null } | null} */
  let up = null;
  /** Starfish on their way back to their hole. @type {{ star: number, x: number, y: number, lift: number, home: [number, number], t: number }[]} */
  let back = [];
  /** @type {{ piece: number, t: number } | null} */
  let shake = null;

  function clear() {
    up = null;
    back = [];
    shake = null;
  }

  return {
    load(next) {
      level = next;
      clear();
    },
    clear,
    /** The hole of the starfish that is up, or null. */
    get lifted() { return up ? up.hole : null; },
    /** The star that is up and where she is, or null. */
    get held() { return up; },
    get busy() { return Boolean(up) || back.length > 0 || Boolean(shake); },
    /** @param {number} star @param {number} hole @param {number[]} open */
    lift(star, hole, open) {
      this.drop();
      const [x, y] = level.holes[hole];
      const returning = back.find((item) => item.star === star);
      back = back.filter((item) => item.star !== star);
      up = {
        star, hole, open: open.slice(), over: null,
        // Lifted again while on her way, or carried: she goes back over her hole.
        to: returning ? [x, y] : null,
        x: returning?.x ?? x,
        y: returning?.y ?? y,
        // Seen at once: she is off the wall in the same frame.
        lift: Math.max(returning?.lift ?? 0, 0.35),
      };
    },
    /**
     * The finger moved: she goes with it, and reaches for an open hole that is near.
     * @param {number} bx @param {number} by the finger, on the board
     * @returns {number | null} the open hole under the finger
     */
    carry(bx, by) {
      if (!up) return null;
      let best = null;
      let near = SNAP;
      for (const hole of up.open) {
        const [hx, hy] = level.holes[hole];
        const off = Math.min(Math.hypot(hx - bx, hy - by), Math.hypot(hx - bx, hy - by - ABOVE));
        if (off < near) {
          near = off;
          best = hole;
        }
      }
      up.over = best;
      up.to = [bx, by + ABOVE];
      if (best !== null) {
        const [hx, hy] = level.holes[best];
        up.to = [up.to[0] + (hx - up.to[0]) * 0.65, up.to[1] + (hy - up.to[1]) * 0.65];
      }
      return best;
    },
    /** Put her back in her hole. */
    drop() {
      if (!up) return;
      back.push({ star: up.star, x: up.x, y: up.y, lift: up.lift, home: level.holes[up.hole], t: 0 });
      up = null;
    },
    /** A move takes this starfish from where she is now. @param {number} star */
    take(star) {
      const mine = up?.star === star ? up : back.find((item) => item.star === star);
      const from = mine ? { x: mine.x, y: mine.y, lift: mine.lift } : null;
      if (up?.star === star) up = null;
      back = back.filter((item) => item.star !== star);
      this.drop();
      return from;
    },
    /** @param {number} piece that lies in the way */
    shake(piece) {
      shake = { piece, t: 0 };
    },
    /** @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      if (up) {
        up.lift = Math.min(1, up.lift + dt / UP_S);
        if (up.to) {
          // She follows the finger on a short spring, so that she trails her arms.
          const k = calm ? 1 : 1 - Math.exp(-28 * dt);
          up.x += (up.to[0] - up.x) * k;
          up.y += (up.to[1] - up.y) * k;
        }
      }
      for (const item of back) item.t += dt;
      back = back.filter((item) => item.t < BACK_S);
      if (shake) {
        shake.t += dt;
        if (shake.t >= SHAKE_S) shake = null;
      }
    },
    /** @param {Picture} out @param {number} clock @param {boolean} calm */
    apply(out, clock, calm) {
      for (const item of back) {
        const star = out.stars[item.star];
        if (!star) continue;
        const k = smooth(item.t / BACK_S);
        // She keeps the place she had, on a small arc home, and lays her arms down at the end.
        item.lift = Math.min(item.lift, 1 - clamp01((item.t / BACK_S - 0.4) / 0.6));
        star.x = item.x + (item.home[0] - item.x) * k;
        star.y = item.y + (item.home[1] - item.y) * k + (calm ? 0 : Math.sin(Math.PI * k) * 0.12);
        star.lift = item.lift;
      }
      if (up) {
        const star = out.stars[up.star];
        if (star) {
          star.x = up.x;
          star.y = up.y + (calm || up.to ? 0 : Math.sin(clock * 3.2) * 0.035);
          star.lift = up.lift;
          if (up.over !== null) star.reach = level.holes[up.over];
          // Round her too: the same ring as her holes, so that the two belong together.
          out.rings.push({ x: star.x, y: star.y, over: false, r: ROUND });
        }
        for (const hole of up.open) {
          const [x, y] = level.holes[hole];
          out.rings.push({ x, y, over: hole === up.over });
        }
      }
      if (shake && !calm) {
        const shown = out.pieces[shake.piece];
        const k = shake.t / SHAKE_S;
        if (shown?.there) shown.pose[1] += Math.sin(k * Math.PI * 7) * 0.07 * (1 - k);
      }
    },
    /** The piece that is being shown to lie in the way, or null. */
    get blocked() { return shake?.piece ?? null; },
  };
}
