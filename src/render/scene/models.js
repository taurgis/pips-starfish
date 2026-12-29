/**
 * @file What a level is made of on the screen: the place, the sea, the figures, the animal, Pip and
 * the things of ideas, all at the engine's quality, and made again when that changes.
 */

import { compiler } from 'pips-engine/world/prepare.js';
import { samePlace, where } from '../../core/shape.js';
import { createSea } from '../sea/index.js';
import { createCast } from './cast.js';
import { createEffects } from './effects.js';
import { createFarWhale } from './far-whale.js';
import { createFriend } from './friend.js';
import { createHost } from './host.js';
import { aheadSteps, prepareSteps } from './prepare.js';
import { createProps } from './props.js';
import { placeOf } from '../places/mist.js';
import { createScenery } from './scenery.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Place} Place */

/** A bubble rises from a piece of wood about this often, in seconds. */
const BREATH_S = 0.9;

/**
 * The first drawing of a skinned figure measures it bone by bone, which takes long on an old iPad.
 * All of them are always in view, so the size of the shape at rest does: it only orders the drawing.
 * @param {any} root
 */
function measured(root) {
  root.traverse((/** @type {any} */ node) => {
    if (!node.isSkinnedMesh) return;
    node.frustumCulled = false;
    if (node.boundingSphere) return;
    if (!node.geometry.boundingSphere) node.geometry.computeBoundingSphere();
    node.boundingSphere = node.geometry.boundingSphere.clone();
  });
}

/** The lines of the pieces and the starfish, and of who is only looked at. */
const PLAYED = new Set(['wood ink', 'iron ink', 'star bodies ink']);
const WATCHED = new Set(['pip ink', 'animal ink']);

/**
 * @param {import('../../contracts.js').Engine} engine @param {any} root
 * @param {ReturnType<typeof import('pips-engine/world/guard.js').createGuard>} guard
 */
export function createModels(engine, root, guard) {
  const { safely } = guard;
  let preset = engine.preset;
  let sea = createSea(preset);
  let extraClear = false;
  const cast = createCast(root, preset, engine.camera?.position);
  const friend = createFriend();
  const host = createHost();
  const effects = createEffects();
  const props = createProps(root, guard);
  const compile = compiler(engine, guard);
  const scenery = createScenery(root, compile);
  const farWhale = createFarWhale(root);
  root.add(sea.object, friend.object, effects.object);
  host.attach(root);

  /** @type {Level|null} */
  let level = null;
  /** @type {Place|null} */
  let place = null;
  let breath = 0;
  /** The level hangs on the board and nothing has happened on it: loading it again has nothing to do. */
  let untouched = false;

  /**
   * Who gets which line. The light edge is a second drawing of the dark one, so Pip and
   * the animal do not have it. Battery saver gives it to the pieces and the starfish
   * only, and draws Pip without a line.
   */
  function lines() {
    root.traverse((node) => {
      if (!node.userData.ink) return;
      node.userData.edge = PLAYED.has(node.name) || (preset !== 'saver' && !WATCHED.has(node.name));
      if (node.name === 'pip ink') node.visible = preset !== 'saver';
    });
  }

  /** The models of this level at the engine's quality. */
  function dress() {
    scenery.load(place, level, preset);
    farWhale.show(place.name, preset);
    sea.look(place);
    engine.setPlace?.(placeOf(place, preset, extraClear));
    cast.load(level);
    safely('friend', () => friend.load(level, preset));
    safely('host', () => { host.stand(level.window); host.ready(preset); });
    props.load(level, preset);
    lines();
    safely('measure', () => measured(root));
  }

  /** The quality may have changed: what was made in another one is made again. */
  function follow(calm) {
    if (engine.preset === preset) return false;
    preset = engine.preset;
    root.remove(sea.object);
    sea.dispose();
    sea = createSea(preset);
    sea.setExtraClear(extraClear);
    root.add(sea.object);
    cast.setPreset(preset);
    cast.setCalm(calm);
    // The quality can be set before there is a level.
    safely('host', () => { if (level) host.stand(level.window); host.ready(preset); });
    return true;
  }

  /** The steps that paint the far bottom of a place; asked late, for the sea may be another one by then. */
  const far = (/** @type {Place} */ where_) => sea.ahead(where_);

  return {
    cast,
    friend,
    host,
    effects,
    props,
    get sea() { return sea; },
    /** What goes on behind a level. @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      sea.update(dt, calm);
      farWhale.update(dt, calm);
    },
    /** @param {boolean} on */
    setExtraClear(on) {
      extraClear = on;
      sea.setExtraClear(on);
      farWhale.setExtraClear(on);
      if (place) engine.setPlace?.(placeOf(place, preset, on));
    },
    /** @param {Level} next @param {Place} where_ @param {boolean} calm */
    load(next, where_, calm) {
      const changed = follow(calm);
      if (changed || !untouched || next !== level || where_ !== place) {
        level = next;
        place = where_;
        dress();
      }
      untouched = false;
      // Only after: the picture may go up now, and the figures at the next level, when `ahead`
      // has made them for it.
      /** @type {any} */ (engine).nextLevel?.();
    },
    /** What was just loaded was only drawn behind another screen (`rehearse.js`). */
    keep() { untouched = true; },
    /** @param {import('../../contracts.js').QualityPreset} next @param {boolean} calm */
    setQuality(next, calm) {
      engine.setQuality(next);
      if (follow(calm) && level) dress();
    },
    /** @param {Level} next @param {Place} where_ */
    prepare: (next, where_) => prepareSteps(
      { host, scenery, cast, friend, props, compile, far, extras: () => [sea.object, effects.object] }, next, where_, preset,
    ),
    /** @param {Place} where_ @param {Level} [next] */
    // At the quality of the engine: that is the one the next level is loaded in.
    ahead: (where_, next) => aheadSteps({ scenery, cast, friend, props, compile, far, made: preset }, where_, next, engine.preset),
    /**
     * Wood that is under water gives off a small bubble now and then.
     * @param {number} dt @param {State} state
     */
    breathe(dt, state) {
      breath -= dt;
      if (breath > 0 || !level || !state) return;
      breath = BREATH_S * (0.6 + Math.random() * 0.8);
      if (state.sea !== 'flood') return;
      const wood = level.pieces.flatMap((piece, i) => (piece.kind === 'wood' && state.pieces[i] ? [i] : []));
      if (!wood.length) return;
      const i = wood[Math.floor(Math.random() * wood.length)];
      const piece = level.pieces[i];
      const point = where(piece, state.pieces[i], piece.holes[Math.floor(Math.random() * piece.holes.length)]);
      // Not over a face.
      if (!state.stars.some((hole) => samePlace(point, level.holes[hole]))) effects.breath(point[0], point[1] + 0.2);
    },
    dispose() {
      props.drop();
      friend.dispose();
      host.dispose();
      effects.dispose();
      scenery.dispose();
      farWhale.dispose();
      cast.dispose();
      sea.dispose();
    },
  };
}
