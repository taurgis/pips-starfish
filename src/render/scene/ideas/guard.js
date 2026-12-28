/**
 * @file The guard on the board: she wears a sailor's cap while she holds on. A tap on her makes her
 * shake her head, kindly, and look at the pieces that have to go first. When the last of those has
 * left, her cap flies off and she hops. In calm motion she only looks, and the cap is simply gone.
 */

import { Group } from 'three';
import { createCap } from '../../figures/guard.js';
import { starDepth } from '../../figures/layout.js';
import { inSight } from '../../figures/sight.js';
import { waits } from '../../../core/ideas/guard.js';
import { middleOf } from '../picture.js';

/** Seconds: her "not yet", the cap's flight, her hop. */
const NO_S = 0.9;
const FLY_S = 0.85;
const HOP_S = 0.55;
/** How far to each side she shakes her head, and how often. */
const SHAKE = 0.085;
const SHAKES = 2.5;
/** How far in front of the middle of a starfish the cap sits: in front of her raised arm. */
const FRONT = 0.14;

/** Whether a piece that she waits for can still be seen. */
const stillThere = (picture, level) => picture.pieces.some((piece, i) => piece.there && i !== level.guard.piece && i !== level.lamp);

/** @param {import('../../../contracts.js').Level} level */
function createWatch(level) {
  const object = new Group();
  const cap = createCap();
  object.add(cap.object);
  const depth = starDepth(level.pieces.length);
  /** 0 to 1 while it runs, else -1. */
  let no = -1;
  let fly = -1;
  let hop = -1;
  /** Whether she had the cap on in the last picture; null before the first. */
  let worn = null;
  let calmed = false;

  const run = (t, seconds, dt) => (t < 0 || t + dt / seconds >= 1 ? -1 : t + dt / seconds);

  return {
    object,
    /** She answers a tap herself: no wiggle of the board's own. @param {{ star: number } | { piece: number }} what */
    refuse(what) {
      if (!('star' in what) || what.star !== level.guard.hole || worn !== true) return false;
      no = 0;
      return true;
    },
    /** Her shake and her hop, laid over the picture. @param {import('../picture.js').Picture} picture @param {number} i her number */
    dress(picture, i) {
      const star = picture.stars[i];
      if (!star) return;
      if (hop >= 0) star.lift = Math.max(star.lift, 0.55 * Math.sin(Math.PI * hop));
      if (no < 0) return;
      const other = picture.pieces.findIndex((piece, p) => piece.there && p !== level.guard.piece && p !== level.lamp);
      if (other >= 0) star.look = middleOf(level, other, picture.pieces[other].pose);
      if (!calmed) star.x += SHAKE * Math.sin(no * SHAKES * Math.PI * 2) * (1 - no);
    },
    /**
     * @param {import('../picture.js').Picture} picture
     * @param {import('../../../contracts.js').State} state @param {number} dt @param {boolean} calm
     */
    update(picture, state, dt, calm) {
      calmed = calm;
      // She keeps the cap on until the last piece that she waits for has left the picture.
      const wears = waits(level, state) || stillThere(picture, level);
      if (worn === true && !wears && !calm) {
        fly = 0;
        hop = 0;
      }
      if (wears) fly = -1;
      worn = wears;
      no = wears ? run(no, NO_S, dt) : -1;
      hop = run(hop, HOP_S, dt);
      const i = state.stars.indexOf(level.guard.hole);
      const star = picture.stars[i];
      if (wears && star) {
        const lean = no >= 0 && !calm ? Math.sin(no * SHAKES * Math.PI * 2 - 0.9) * (1 - no) : 0;
        const z = (star.z ?? depth) + FRONT;
        // On her head as she is drawn: she and the cap are both before what they are seen on.
        const [x, y] = inSight(picture.eye, star.x + 0.02 * lean, star.y, z, star.face);
        cap.object.position.set(x, y, z);
        cap.object.rotation.z = 0.08 - 0.2 * lean;
        cap.object.scale.setScalar(1);
      } else if (fly >= 0) {
        fly = run(fly, FLY_S, dt);
        if (fly >= 0) {
          cap.object.position.x += dt * 0.7;
          cap.object.position.y += dt * (2.6 - 4 * fly);
          cap.object.rotation.z -= dt * 7;
          cap.object.scale.setScalar(1 - fly ** 3);
        }
      }
      cap.object.visible = Boolean(wears && star) || fly >= 0;
      return no >= 0 || fly >= 0 || hop >= 0;
    },
    dispose: () => cap.dispose(),
  };
}

/** @type {import('./index.js').BoardIdea} */
export const guard = {
  name: 'guard',
  uses: (level) => !!level.guard,
  *steps(_preset, compile) {
    /** @type {ReturnType<typeof createCap>[]} */
    const spare = [];
    yield () => { spare.push(createCap()); };
    for (const cap of spare) yield* compile(cap.object);
    yield () => { for (const cap of spare) cap.dispose(); };
  },
  props: createWatch,
  dress(picture, state, level, prop) {
    prop?.dress(picture, state.stars.indexOf(level.guard.hole));
  },
};
