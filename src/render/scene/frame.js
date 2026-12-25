/**
 * @file The picture of one frame: the state is painted, what moves is laid over it in a fixed order,
 * and everyone looks at what happens.
 */

import { smooth } from './motion.js';
import { leavingOf } from './bars.js';
import { middleOf, paint, stir } from './picture.js';
import { RISE_S } from './friend.js';

/** @typedef {import('./picture.js').Picture} Picture */

/**
 * What the board is doing now, in one object that the board and this file share.
 * @typedef {{ level: import('../../contracts.js').Level | null, shown: import('../../contracts.js').State | null,
 *             turning: ReturnType<typeof import('./turning.js').createTurning> | null,
 *             rise: { from: number, to: number, t: number } | null,
 *             hanging: (import('../../contracts.js').Point | null)[], calmed: number, calm: boolean,
 *             clock: number, flash: [number, number] | null }} Now
 */

/**
 * @param {Now} now
 * @param {Object} parts
 */
export function createFrame(now, { picture, guard, glide, fingers, leaving, props, help, teach, targets, fit, friend, bars, host, cast, sea }) {
  const { safely } = guard;
  /** What moves and is watched, or null. @type {import('../../contracts.js').Point | null} */
  let watched = null;

  /** Where help points, or null. @returns {[number, number] | null} */
  function hinted() {
    if (picture.halo) return [picture.halo.x, picture.halo.y];
    if (picture.glow === null) return null;
    return middleOf(now.level, picture.glow, picture.pieces[picture.glow].pose);
  }

  /** The planks over the porthole go with the pieces: told what is gone before it is seen to leave. */
  function planks() {
    const { level, calm } = now;
    let gone = 0;
    for (let i = 0; i < picture.pieces.length; i += 1) if (!picture.pieces[i].there && i !== level.lamp) gone += 1;
    safely('bars', () => bars.want(Math.min(gone, leavingOf(level)), { water: picture.sea > level.window[1], calm, top: fit.top }));
  }

  /** Everyone looks at the starfish that is up, at what moves, at the animal, or at the hint. */
  function attend() {
    const held = fingers.held;
    const at = held ? /** @type {[number, number]} */ ([held.x, held.y]) : friend.spot ?? watched ?? hinted();
    for (let i = 0; i < picture.stars.length; i += 1) {
      const star = picture.stars[i];
      if (star.asleep || held?.star === i || !at) continue;
      // Not at herself.
      if (Math.hypot(star.x - at[0], star.y - at[1]) > 0.3) star.look = at;
    }
    safely('host', () => {
      host.water(picture.sea);
      host.look(at);
    });
  }

  return function compose() {
    const { level, shown, turning, rise, calm } = now;
    if (!level || !shown) return;
    paint(level, shown, picture);
    watched = null;
    if (turning) safely('turning', () => { watched = turning.apply(picture); });
    else if (!calm) stir(level, shown, now.hanging, now.clock, smooth(now.calmed), picture);
    glide.apply(picture, fit.top + 0.25);
    if (rise) picture.sea = rise.from + (rise.to - rise.from) * smooth(rise.t / RISE_S);
    planks();
    fingers.apply(picture, now.clock, calm);
    leaving.apply(picture);
    props.dress(picture, shown);
    safely('help', () => { help.droop(picture, now.clock, calm); help.apply(level, picture, fit.aspect); });
    safely('teach', () => teach.apply(picture, targets.spot));
    if (now.flash) picture.halo = { x: now.flash[0], y: now.flash[1] };
    attend();
    cast.write(picture);
    sea().set(picture.sea);
  };
}
