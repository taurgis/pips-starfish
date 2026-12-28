/**
 * @file The starfish, pieces and signs of F1, under the water, set from the picture of each frame.
 */

import { createMarks, createPieces, createStars } from '../figures/index.js';
import { faceAt } from '../figures/sight.js';
import { soak } from '../sea/index.js';
import { BOARD_IDEAS } from './ideas/index.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('./picture.js').Picture} Picture */

/** The most of a level, with room to spare. */
const STARS = 12;
const PIECES = 8;

/** The looks that ideas bring for their own kind of piece. */
const LOOKS = Object.assign({}, ...BOARD_IDEAS.map((idea) => idea.looks ?? {}));

/**
 * @param {any} root
 * @param {import('../../contracts.js').QualityPreset} preset
 * @param {import('../figures/sight.js').Eye} [eye] the camera: the starfish and the signs are drawn
 *   so that they are seen in the middle of their holes
 */
export function createCast(root, preset, eye) {
  const pieces = createPieces(PIECES, { preset, looks: LOOKS });
  const stars = createStars(STARS, { preset });
  const marks = createMarks({ preset });
  root.add(pieces.group, stars.group, marks.group);
  if (eye) {
    stars.seenFrom(eye);
    marks.seenFrom(eye);
  }

  /** How each piece is set, filled again each frame. */
  const hows = Array.from({ length: PIECES }, () => ({ z: undefined, scale: 1 }));
  // Two, so that the signs can tell what was there before.
  const signs = [{ rings: [], halo: null, glow: null, hand: null }, { rings: [], halo: null, glow: null, hand: null }];
  let turn = 0;
  let signed = false;
  /** @type {Level|null} */
  let level = null;

  /** How deep lies what is seen at a place of the picture (`figures/sight.js`). */
  const face = (pic, at) => faceAt(level.pieces, pic.pieces, at.x, at.y);
  const laid = (pic, sign) => (sign ? { x: sign.x, y: sign.y, over: sign.over, r: sign.r, face: face(pic, sign) } : null);

  return {
    pieces,
    stars,
    marks,
    /** A new level. @param {Level} next */
    load(next) {
      level = next;
      pieces.load(next.pieces);
      stars.load(next.stars.length, next.pieces.length);
      marks.load(next.pieces.length);
      marks.prepare(); // the hand too, when Play was tapped before it was made ahead
      signed = false;
      soak(pieces.group);
      soak(stars.group);
    },
    /** Write one picture. @param {Picture} pic */
    write(pic) {
      // For the ideas too, which draw things on a starfish.
      pic.eye = eye;
      for (let i = 0; i < pic.stars.length; i += 1) {
        pic.stars[i].face = face(pic, pic.stars[i]);
        stars.set(i, pic.stars[i]);
      }
      for (let i = 0; i < pic.pieces.length; i += 1) {
        const shown = pic.pieces[i];
        const how = hows[i];
        how.z = shown.z;
        how.scale = shown.scale;
        pieces.set(i, shown.there ? shown.pose : null, how);
      }
      const marked = pic.rings.length > 0 || pic.halo !== null || pic.glow !== null || pic.hand !== null;
      if (!marked && !signed) return;
      signed = marked;
      turn = 1 - turn;
      const next = signs[turn];
      next.rings = pic.rings.map((ring) => laid(pic, ring));
      next.halo = laid(pic, pic.halo);
      next.hand = laid(pic, pic.hand);
      next.glow = pic.glow === null ? null : { piece: level.pieces[pic.glow], pose: pic.pieces[pic.glow].pose, index: pic.glow };
      marks.set(next);
    },
    update(dt) {
      stars.update(dt);
      pieces.update(dt);
      marks.update(dt);
    },
    setCalm(calm) {
      stars.setCalm(calm);
      pieces.setCalm(calm);
      marks.setCalm(calm);
    },
    /** @param {import('../../contracts.js').QualityPreset} next */
    setPreset(next) {
      stars.setPreset(next);
      pieces.setPreset(next);
      marks.setPreset(next);
      if (!level) return;
      stars.load(level.stars.length, level.pieces.length);
      soak(pieces.group);
      soak(stars.group);
    },
    /**
     * What a level needs, in small steps, and the shader programs one a step.
     * @param {Level} next @param {(object: any) => (() => void)[]} compile
     * @yields {() => unknown}
     */
    *steps(next, compile) {
      yield* stars.prepare();
      yield () => soak(stars.group);
      yield () => marks.prepare();
      yield* pieces.ahead(next.pieces);
      // Read only now, when the steps before have run: one program a step.
      /** @type {(() => void)[]|null} */
      let programs = null;
      for (let i = 0; i < 6; i += 1) {
        yield () => {
          programs ??= [stars.group, pieces.group, marks.group].flatMap(compile);
          programs.shift()?.();
        };
      }
    },
    dispose() {
      pieces.dispose();
      stars.dispose();
      marks.dispose();
      root.remove(pieces.group, stars.group, marks.group);
    },
  };
}
