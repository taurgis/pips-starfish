/**
 * @file The ship's bell on the board. It hangs dull until a swinging piece comes to rest against it;
 * then it turns golden, swings and rings, and stays golden. A later knock only sets it swinging. When
 * a level is lost because it never rang, a halo lies round it. In calm motion nothing swings, and the
 * lines of the ring stand still for a moment.
 */

import { createBell } from '../../figures/bell.js';
import { topDepth } from '../../figures/layout.js';
import { soak } from '../../sea/index.js';

/** Seconds it swings after a ring, and the lines that show the ring. */
const SWING_S = 1.6;
const LINES_S = 0.9;
/** How far it swings out: when it rings, and at a later knock. */
const RING = 0.55;
const KNOCK = 0.2;

/**
 * What `turn` tells the bell of a level: whether the ring is still to come, and how many knocks it
 * has had. @type {WeakMap<import('../../../contracts.js').Level, { waiting: boolean, knocks: number }>}
 */
const marks = new WeakMap();

function marksOf(/** @type {import('../../../contracts.js').Level} */ level) {
  let mark = marks.get(level);
  if (!mark) marks.set(level, mark = { waiting: false, knocks: 0 });
  return mark;
}

/** @param {import('../../../contracts.js').Level} level @param {'high'|'balanced'|'saver'} preset */
function createProp(level, preset) {
  const bell = createBell(preset, topDepth(level.pieces.length) + 0.04);
  const [x, y] = /** @type {[number, number]} */ (level.bell);
  bell.object.position.set(x, y, 0);
  const mark = marksOf(level);
  mark.waiting = false;
  let heard = mark.knocks;
  /** Seconds since it was struck, or -1; and whether that was the ring. */
  let since = -1;
  let ringing = false;

  return {
    object: bell.object,
    /**
     * @param {import('../picture.js').Picture} _picture
     * @param {import('../../../contracts.js').State} state @param {number} dt @param {boolean} calm
     */
    update(_picture, state, dt, calm) {
      const rung = Boolean(state.more?.bell) && !mark.waiting;
      if (mark.knocks !== heard) {
        heard = mark.knocks;
        ringing = rung && !bell.golden;
        since = 0;
      }
      bell.setGold(rung);
      if (since >= 0) since += dt;
      if (since >= SWING_S || !rung) since = -1;
      const far = ringing ? RING : KNOCK;
      bell.swing(since < 0 || calm ? 0 : far * Math.sin(since * 11) * (1 - since / SWING_S) ** 2);
      const lines = ringing && since >= 0 && since < LINES_S;
      bell.waves(!lines ? 0 : calm ? 1 : Math.min(1, 0.2 + since * 3));
      return since >= 0;
    },
    dispose: () => bell.dispose(),
  };
}

/** @type {import('./index.js').BoardIdea} */
export const bell = {
  name: 'bell',
  uses: (level) => !!level.bell,
  *steps(preset, compile) {
    /** @type {ReturnType<typeof createBell>[]} */
    const spare = [];
    yield () => {
      spare.push(createBell(preset, 0.3));
      soak(spare[0].object);
    };
    for (const one of spare) yield* compile(one.object);
    yield () => { for (const one of spare) one.dispose(); };
  },
  props: createProp,
  dress(picture, state, level) {
    // Every piece is gone and it never rang: show what is missing.
    if (state.more?.bell || state.pieces.some(Boolean) || picture.pieces.some((piece) => piece.there)) return;
    const [x, y] = /** @type {[number, number]} */ (level.bell);
    picture.halo = { x, y };
  },
  turn(turn, story, level) {
    const hits = turn.swings.filter((swing) => swing.against === 'bell');
    if (!hits.length) return;
    const mark = marksOf(level);
    const rings = turn.events.find((event) => event.idea === 'bell');
    if (rings) mark.waiting = true;
    for (const swing of hits) {
      // Kept when a finger does not wait: the ring is what the child did, and is heard all the same.
      /** @type {any} */ (story.at)(story.knock(swing.piece) ?? story.lands, () => {
        mark.knocks += 1;
        if (swing.piece !== rings?.piece) return;
        mark.waiting = false;
        story.cue('bell');
      }, { keep: true });
    }
  },
};
