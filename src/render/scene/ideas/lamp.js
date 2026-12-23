/**
 * @file The lamp on the board: it hangs under its piece and goes wherever that goes. When the others
 * are gone it flares up. When its piece leaves it goes out, and a ring glows where it hung, for as
 * long as the level is lost. In calm motion nothing flickers, sways or pulses.
 */

import { lamp as rule, lampAt, lampSpot, HANG } from '../../../core/ideas/lamp.js';
import { createLamp } from '../../figures/lamp.js';
import { ringDepth, topDepth } from '../../figures/layout.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** Seconds the others take to get away before it flares, and how long it takes to flare. */
const WAIT_S = 0.6;
const FLARE_S = 0.8;

/** @param {Level} level @param {import('../../../contracts.js').QualityPreset} preset */
function createLight(level, preset) {
  const made = createLamp(preset);
  const index = level.lamp ?? 0;
  const piece = level.pieces[index];
  const spot = lampSpot(level);
  const z = topDepth(level.pieces.length) + 0.016;
  let clock = 0;
  /** Seconds since the level was solved. */
  let solved = 0;
  /** Where it last hung and how its piece lay, while the piece was there. */
  const last = { x: 0, y: 0, pose: /** @type {number[]} */ ([]) };

  /** Its piece is as it was left: the move that takes it has not reached it yet. */
  const unmoved = (shown) => shown.scale === 1 && shown.pose.every((v, i) => Math.abs(v - last.pose[i]) < 1e-3);

  return {
    object: made.object,
    update(picture, state, dt, calm) {
      if (!calm) clock += dt;
      const shown = picture.pieces[index];
      const held = !!state.pieces[index];
      solved = rule.won(level, state) ? solved + dt : 0;
      const flare = calm ? Number(solved > 0) : Math.max(0, Math.min(1, (solved - WAIT_S) / FLARE_S));
      const lit = held || (!!shown?.there && unmoved(shown));

      made.hung.visible = !!shown?.there;
      if (shown?.there) {
        const [x, y] = lampAt(piece, shown.pose, spot, shown.scale);
        made.hung.position.set(x, y + HANG * shown.scale, z);
        made.hung.scale.set(shown.scale, shown.scale, 1);
        // It hangs on a chain: it swings a little by itself.
        made.hung.rotation.z = calm ? 0 : Math.sin(clock * 1.5) * 0.05;
        if (held) {
          last.x = x;
          last.y = y;
          last.pose = [...shown.pose];
        }
      }
      made.fire.visible = lit;
      made.halo.visible = lit;
      const flicker = calm ? 0 : Math.sin(clock * 9) * 0.05 + Math.sin(clock * 23) * 0.03;
      // A little swell at the top of the flare, then it stays large.
      const swell = 1 + 0.9 * flare + 0.25 * Math.sin(Math.PI * flare);
      made.fire.scale.set(1 + 0.3 * flare, 1 + flicker * 2 + 0.3 * flare, 1);
      made.halo.scale.setScalar((1 + flicker) * swell);

      const lost = rule.lost(level, state) && !lit;
      made.spot.visible = lost;
      if (lost) {
        made.spot.position.set(last.x, last.y, ringDepth(level.pieces.length) + 0.01);
        made.spot.scale.setScalar(calm ? 1 : 1 + 0.16 * Math.sin(clock * 4));
      }
      return flare > 0 && flare < 1;
    },
    dispose: () => made.dispose(),
  };
}

/** @type {import('./index.js').BoardIdea} */
export const lamp = {
  name: 'lamp',
  uses: (level) => level.lamp !== undefined,
  *steps(preset, compile) {
    /** @type {ReturnType<typeof createLamp>[]} */
    const spare = [];
    yield () => { spare.push(createLamp(preset)); };
    for (const one of spare) yield* compile(one.object);
    yield () => { for (const one of spare) one.dispose(); };
  },
  props: createLight,
  turn(turn, story, level) {
    if (turn.freed.some(({ piece }) => piece === level.lamp)) story.at(story.lands, () => story.cue('douse'));
    else if (turn.won) story.at(story.lands + WAIT_S, () => story.cue('shine'));
  },
};
