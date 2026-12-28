/**
 * @file Plays a Turn. The starfish goes, the pieces swing and leave, the sea goes out or comes in,
 * each with its cue at the moment it is seen. The picture is painted from the state after the turn,
 * and this lays over it what has not happened yet. So ending it early is dropping it.
 */

import { createTimeline } from 'pips-engine/world/timeline.js';
import { TIDE } from '../sea/index.js';
import { clamp01, smooth, swingCurve, travel, turnAbout, unsmooth } from './motion.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').Cue} Cue */
/** @typedef {import('../../contracts.js').CueDetail} CueDetail */
/** @typedef {import('./picture.js').Picture} Picture */

/** Seconds the sea takes to go out or come in. */
const TIDE_S = 1.35;
const CALM_TIDE_S = 0.4;
/** Seconds to come up from a hole, and to lie down on the next. */
const RISE_S = 0.12;
const LAND_S = 0.2;

/**
 * The height of the water on its way, kept to what the screen can show, so that the change is seen
 * at once.
 * @param {number} from @param {number} to @param {number} top the upper edge of the picture
 */
export function tideRange(from, to, top) {
  const high = Math.min(TIDE.flood, top + 0.25);
  return [Math.min(from, high), Math.min(to, high)];
}

/**
 * @param {Object} deps
 * @param {Level} deps.level @param {Turn} deps.turn
 * @param {boolean} deps.calm
 * @param {number} deps.top the upper edge of the view in world units
 * @param {{ x: number, y: number, lift: number } | null} deps.from where the starfish that moves is now,
 *   when a finger had her
 * @param {(cue: Cue, detail?: CueDetail) => void} deps.cue
 * @param {(piece: number, to: 'up'|'down'|'left'|'right') => void} deps.depart a piece leaves now
 * @param {(star: number) => void} deps.bump a piece knocked against her
 * @param {(piece: number) => void} [deps.burst] a bubble popped
 */
export function createTurning({ level, turn, calm, top, from, cue, depart, bump, burst = () => {} }) {
  const { before, state: after, move } = turn;
  const line = createTimeline();
  const kind = (/** @type {number} */ i) => level.pieces[i].kind;
  const water = after.sea === 'flood';
  /** When the pieces start to move: at once, or when she has landed. */
  let lands = 0;

  /** @type {{ i: number, hole: number, from: { x: number, y: number, lift: number }, arc: number,
   *           rise: number, long: number } | null} */
  let walk = null;
  if ('to' in move) {
    const i = before.stars.indexOf(move.from);
    const start = from ?? { x: level.holes[move.from][0], y: level.holes[move.from][1], lift: 0 };
    const [bx, by] = level.holes[move.to];
    const far = Math.hypot(bx - start.x, by - start.y);
    const way = travel(far, calm);
    const rise = calm ? 0 : RISE_S * (1 - clamp01(start.lift));
    walk = { i, hole: move.to, from: start, arc: way.arc, rise, long: far < 0.25 ? 0.08 : way.long };
    lands = rise + walk.long + (calm ? 0 : LAND_S * 0.4);
    line.at(lands, () => cue('land', { hole: move.to }));
    line.until(rise + walk.long + (calm ? 0 : LAND_S));
  }

  /** The sea on its way, or null. */
  let tide = null;
  if (before.sea !== after.sea) {
    const [a, b] = tideRange(before.sea === 'flood' ? TIDE.flood : TIDE.ebb, water ? TIDE.flood : TIDE.ebb, top);
    tide = { a, b, long: calm ? CALM_TIDE_S : TIDE_S };
    cue(water ? 'flood' : 'ebb');
    line.until(tide.long);
  }
  if ('pop' in move) {
    cue('pop', { piece: move.pop });
    burst(move.pop);
    lands = calm ? 0 : 0.12;
  }

  /** When the waterline passes this height, so that wood starts then. */
  const passes = (/** @type {number} */ y) => {
    if (!tide || tide.a === tide.b) return lands;
    return lands + tide.long * unsmooth((y - tide.a) / (tide.b - tide.a)) + 0.04;
  };

  /** Starfish that a knock wakes, by their hole, until it has. */
  const sleeping = new Set(turn.woken);
  const swings = turn.swings.map((swing) => {
    const about = level.holes[swing.about];
    const rests = swing.hits !== null || Boolean(swing.against);
    const curve = swingCurve(swing.by, { rests, water: water && (kind(swing.piece) !== 'iron' || after.air[swing.piece]), calm });
    const start = passes(about[1]);
    line.at(start, () => cue('swing', { kind: kind(swing.piece), piece: swing.piece }));
    if (curve.knock !== null) {
      line.at(start + curve.knock, () => {
        cue('knock', { kind: kind(swing.piece), piece: swing.piece });
        if (swing.hits === null) return;
        if (sleeping.delete(swing.hits)) cue('wake', { hole: swing.hits });
        bump(after.stars.indexOf(swing.hits));
      });
    }
    line.until(start + curve.long);
    return { ...swing, about, curve, start, pose: /** @type {number[]} */ (before.pieces[swing.piece]) };
  });

  const waiting = turn.freed.map(({ piece, to }) => {
    const entry = { piece, gone: false };
    line.at(lands, () => {
      entry.gone = true;
      depart(piece, to);
    }, { keep: true });
    // The turn is over once it is well on its way.
    line.until(lands + (calm ? 0.35 : 0.9));
    return entry;
  });

  /** @param {Picture} out painted from `turn.state` */
  function starOnHerWay(out) {
    const { i, hole, from: a, arc, rise, long } = walk;
    const shown = out.stars[i];
    const t = line.time - rise;
    const [bx, by] = level.holes[hole];
    if (t <= 0) {
      shown.x = a.x;
      shown.y = a.y;
      shown.lift = rise ? a.lift + (1 - a.lift) * smooth(line.time / rise) : a.lift;
      return;
    }
    const k = smooth(t / long);
    shown.x = a.x + (bx - a.x) * k;
    shown.y = a.y + (by - a.y) * k + arc * Math.sin(Math.PI * k);
    shown.lift = calm ? 0 : 1 - smooth((t - long) / LAND_S);
    if (t < long) shown.reach = level.holes[hole];
  }

  return {
    get done() { return line.done; },
    /** Seconds it takes in all. */
    get long() { return line.long; },
    get lands() { return lands; },
    /** When this swinging piece comes to rest against something, or null. @param {number} piece */
    knock(piece) {
      const swing = swings.find((one) => one.piece === piece);
      return swing && swing.curve.knock !== null ? swing.start + swing.curve.knock : null;
    },
    /** When the last swing is over. */
    get still() { return Math.max(lands, ...swings.map((swing) => swing.start + swing.curve.long)); },
    /** For what an idea adds to a turn. */
    timeline: line,
    /** @param {number} dt */
    update(dt) {
      line.update(dt);
    },
    /** To the end: what leaves still leaves. */
    finish() {
      line.finish();
    },
    /** Lay over the picture of the state after the turn what is still on its way. @param {Picture} out */
    apply(out) {
      if (walk) starOnHerWay(out);
      for (const hole of sleeping) {
        const star = out.stars[after.stars.indexOf(hole)];
        if (star) star.asleep = true;
      }
      for (const swing of swings) {
        const shown = out.pieces[swing.piece];
        if (!shown.there) continue;
        const by = swing.curve.angle(line.time - swing.start);
        shown.pose[0] = swing.pose[0] + by;
        turnAbout(swing.pose[1], swing.pose[2], swing.about, by, shown.pose, 1);
      }
      for (const { piece, gone } of waiting) {
        if (gone) continue;
        const shown = out.pieces[piece];
        const pose = before.pieces[piece];
        shown.there = true;
        [shown.pose[0], shown.pose[1], shown.pose[2]] = pose;
      }
      if (tide) out.sea = line.time >= tide.long ? out.sea : tide.a + (tide.b - tide.a) * smooth(line.time / tide.long);
      // Everyone watches what moves.
      const watched = walk && line.time < lands ? level.holes[walk.hole] : null;
      const swinging = swings.find((swing) => line.time >= swing.start && line.time < swing.start + swing.curve.long);
      return watched ?? (swinging ? swinging.about : null);
    },
  };
}
