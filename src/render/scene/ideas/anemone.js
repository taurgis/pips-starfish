/**
 * @file The anemone on the board. She follows the water: while it covers her she is open, and when
 * the waterline has passed her she draws in, quickly, and unfolds again more slowly when it is back.
 * A starfish that is in her then lies held under her arms; a tap on that starfish makes them grip.
 * In calm motion nothing waves and she changes at once.
 */

import { distance } from '../../../core/shape.js';
import { createAnemones } from '../../figures/anemone.js';
import { starDepth } from '../../figures/layout.js';
import { inSight } from '../../figures/sight.js';

/** Seconds: to close, to open, to change in calm motion, and one squeeze. */
const CLOSE_S = 0.6;
const OPEN_S = 1.1;
const CALM_S = 0.15;
const SQUEEZE_S = 0.6;
/** How far in front of the middle of a starfish the ends of the holding arms lie. */
const OVER = 0.16;
/** A hole this far inside the edge of a piece: it lies over the knob, which then stays flat. */
const UNDER = -0.04;

const step = (now, target, by) => (now < target ? Math.min(target, now + by) : Math.max(target, now - by));

/** @param {import('../../../contracts.js').Level} level @param {'high'|'balanced'|'saver'} preset */
function createGrowth(level, preset) {
  const figure = createAnemones(level.anemones.length, preset);
  const holdZ = starDepth(level.pieces.length) + OVER;
  /** @type {{ hole: number, open: number | null, hold: number, squeeze: number }[]} */
  const all = level.anemones.map((hole) => ({ hole, open: null, hold: 0, squeeze: -1 }));
  let time = 0;

  return {
    object: figure.object,
    /** @param {{ star: number } | { piece: number }} what */
    refuse(what) {
      if (!('star' in what)) return;
      const one = all.find((each) => each.hole === what.star);
      if (one && one.hold > 0.5) one.squeeze = 0;
    },
    /**
     * @param {import('../picture.js').Picture} picture
     * @param {import('../../../contracts.js').State} _state @param {number} dt @param {boolean} calm
     */
    update(picture, _state, dt, calm) {
      time += dt;
      let busy = false;
      all.forEach((one, i) => {
        const [x, y] = level.holes[one.hole];
        const target = picture.sea > y ? 1 : 0;
        const inside = () => picture.stars.some((star) => Math.hypot(star.x - x, star.y - y) < 0.05 && star.lift < 0.05);
        const first = one.open === null;
        const open = first ? target : step(one.open, target, dt / (calm ? CALM_S : target ? OPEN_S : CLOSE_S));
        const holds = open < 0.4 && inside() ? 1 : 0;
        const hold = first ? holds : step(one.hold, holds, dt / (calm ? CALM_S : 0.35));
        if (open !== target || hold !== holds) busy = true;
        one.open = open;
        one.hold = hold;
        let squeeze = 0;
        if (one.squeeze >= 0) {
          one.squeeze += dt / SQUEEZE_S;
          if (one.squeeze >= 1) one.squeeze = -1;
          else squeeze = Math.sin(Math.PI * one.squeeze);
          busy = true;
        }
        const covered = picture.pieces.some((piece, p) => piece.there && distance([x, y], level.pieces[p], piece.pose) < UNDER);
        // The arms lie over her far before the wall: they close round her as she is seen.
        const [hx, hy] = inSight(picture.eye, x, y, holdZ);
        figure.set(i, { x, y, open, covered, hold, holdX: hx - x, holdY: hy - y, holdZ, squeeze, wave: calm ? -1 : time });
      });
      return busy;
    },
    dispose: () => figure.dispose(),
  };
}

/** @type {import('./index.js').BoardIdea} */
export const anemone = {
  name: 'anemone',
  uses: (level) => !!level.anemones?.length,
  *steps(preset, compile) {
    /** @type {ReturnType<typeof createAnemones>[]} */
    const spare = [];
    yield () => { spare.push(createAnemones(1, preset)); };
    for (const figure of spare) yield* compile(figure.object);
    yield () => { for (const figure of spare) figure.dispose(); };
  },
  props: createGrowth,
  turn(turn, story) {
    // One sound for one change of the water, when it has reached the middle of the board.
    if (turn.before.sea !== turn.state.sea) story.at(story.lands + (story.calm ? 0.1 : 0.55), () => story.cue('anemone'));
  },
};
