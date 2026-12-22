/**
 * @file Pieces that no starfish holds any more. Wood drifts up out of sight, iron sinks and comes to
 * rest in the sand, and while the sea is out everything falls. They are gone from the state the
 * moment they come loose, so they go on by themselves, also when the next move has been made.
 */

import { middle, outline } from '../../core/shape.js';
import { FLOOR } from '../places/anchors.js';
import { clamp01, smooth, turnAbout } from './motion.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('./picture.js').Picture} Picture */

/** Seconds a piece lies in the sand before it has sunk into it. */
const SINK_S = 0.55;
const CALM_S = 0.35;

/** The angle nearest to `angle` that lays the line of a piece flat. */
function flat(/** @type {number} */ angle, /** @type {number} */ lie) {
  return Math.round((angle + lie) / Math.PI) * Math.PI - lie;
}

/**
 * @param {Object} deps
 * @param {(cue: import('../../contracts.js').Cue, detail: import('../../contracts.js').CueDetail) => void} deps.cue
 * @param {(what: 'splash'|'sand'|'glug', x: number, y: number) => void} deps.effect
 */
export function createLeaving({ cue, effect }) {
  /** @type {any[]} */
  let going = [];

  return {
    get busy() { return going.length > 0; },
    clear() { going = []; },
    /**
     * @param {Level} level @param {number} piece @param {[number, number, number]} pose where it was
     * @param {'up'|'down'|'left'|'right'} to @param {{ water: boolean, calm: boolean, top: number }} how
     */
    start(level, piece, pose, to, { water, calm, top }) {
      const shape = level.pieces[piece];
      const [ox, oy] = shape.holes[0];
      const [mx, my] = middle(shape);
      const off = [mx - ox, my - oy];
      const about = [0, 0];
      turnAbout(off[0], off[1], [0, 0], pose[0], about);
      const end = shape.holes[shape.holes.length - 1];
      const lie = Math.atan2(end[1] - oy, end[0] - ox);
      const side = pose[1] + about[0] >= 0 ? 1 : -1;
      going.push({
        piece, off, to, water, calm, top, side,
        kind: shape.kind,
        r: outline(shape).r,
        x: pose[1] + about[0],
        y: pose[2] + about[1],
        a: pose[0],
        lie: flat(pose[0], lie),
        vx: to === 'left' ? -0.6 : to === 'right' ? 0.6 : side * 0.18,
        vy: to === 'down' ? (water ? -0.4 : 0.9) : 0.5,
        t: 0,
        landed: -1,
        bounced: false,
      });
      // Sand thuds when it arrives; the rest is heard as it goes.
      if (water) {
        cue(to === 'down' ? 'down' : 'up', { kind: shape.kind, piece });
        effect('splash', pose[1] + about[0], pose[2] + about[1]);
      }
    },
    /** @param {number} dt */
    update(dt) {
      for (const it of going) {
        it.t += dt;
        if (it.calm) continue;
        if (it.landed >= 0) {
          it.a += (it.lie - it.a) * Math.min(1, dt * 14);
          continue;
        }
        if (it.to === 'down') {
          // In water it soon falls at one speed; in the air it keeps speeding up.
          it.vy = it.water ? Math.max(-5.2, it.vy - 9 * dt) : it.vy - 19 * dt;
          it.x += it.vx * dt;
          it.a += it.water ? Math.sin(it.t * 7) * 0.9 * dt : it.side * -1.6 * dt;
          // It lies flat by the time it arrives.
          const near = clamp01(1 - (it.y - FLOOR - it.r) / 1.6);
          it.a += (it.lie - it.a) * Math.min(1, dt * 9 * near);
        } else {
          const sideways = it.to !== 'up';
          it.vy = Math.min(sideways ? 1.3 : 5.5, it.vy + (sideways ? 1.4 : 5.5) * dt);
          it.vx += (sideways ? (it.to === 'left' ? -7 : 7) : 0) * dt;
          it.x += (it.vx + Math.sin(it.t * 6.5 + it.piece) * 0.45) * dt;
          it.a += (Math.cos(it.t * 6.5 + it.piece) * 0.9 + it.side * 0.35) * dt;
        }
        it.y += it.vy * dt;
        const floor = FLOOR + it.r;
        if (it.to === 'down' && it.y <= floor) {
          it.y = floor;
          effect(it.water ? 'glug' : 'sand', it.x, FLOOR);
          if (!it.water && !it.bounced) {
            it.bounced = true;
            it.vy = -it.vy * 0.18;
            it.vx *= 0.4;
            cue('sand', { kind: it.kind, piece: it.piece });
          } else if (!it.water || !it.bounced) {
            it.landed = it.t;
          }
        }
      }
      going = going.filter((it) => {
        if (it.calm) return it.t < CALM_S;
        if (it.landed >= 0) return it.t < it.landed + SINK_S;
        return it.to === 'down' ? it.t < 4 : it.y < it.top + 2 && Math.abs(it.x) < 8 && it.t < 4;
      });
    },
    /** @param {Picture} out */
    apply(out) {
      for (const it of going) {
        const shown = out.pieces[it.piece];
        if (!shown) continue;
        let { x, y } = it;
        let scale = 1;
        if (it.calm) {
          // A short even way, growing smaller: it shows where it goes, and nothing more.
          const k = smooth(it.t / CALM_S);
          y += (it.to === 'down' ? -1.6 : it.to === 'up' ? 1.6 : 0) * k;
          x += (it.to === 'left' ? -1.6 : it.to === 'right' ? 1.6 : 0) * k;
          scale = 1 - k;
        } else if (it.landed >= 0) {
          const k = clamp01((it.t - it.landed - 0.15) / (SINK_S - 0.15));
          y -= k * k * it.r * 2;
          scale = 1 - 0.5 * k * k;
        }
        const first = [0, 0];
        turnAbout(x - it.off[0] * scale, y - it.off[1] * scale, [x, y], it.a, first);
        shown.there = true;
        shown.scale = scale;
        shown.pose[0] = it.a;
        [shown.pose[1], shown.pose[2]] = first;
      }
    },
  };
}
