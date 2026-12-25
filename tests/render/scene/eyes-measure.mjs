/** @file How much of each eye of an animal the child sees as a level opens, on the real board. */
import { start } from '../../../src/core/rules.js';
import { distance } from '../../../src/core/shape.js';
import { pieceDepth, starDepth } from '../../../src/render/figures/layout.js';
import { VIEW } from '../../../src/render/scene/fit.js';
import { vertices } from './meshes.mjs';
import { frames, open, random } from './stage.mjs';

/** The camera of a board that just fits (scene/fit.js, engine/Engine.js). */
const AWAY = (VIEW.top - VIEW.bottom) / 2 / Math.tan((22 / 2) * (Math.PI / 180));
const MIDDLE = (VIEW.top + VIEW.bottom) / 2;
/** How far from her middle a starfish hides what is behind her. */
const STAR = 0.34;

/** The crab's eyes are on the part it looks with. */
const isEye = (bone, animal) => bone.startsWith(animal === 'crab' ? 'look' : 'eye');

const middle = (all, k) => (Math.min(...all.map((v) => v[k])) + Math.max(...all.map((v) => v[k]))) / 2;

/**
 * The vertices of each of the two eyes of a waiting animal, where they are now.
 * @param {any} mesh the skinned mesh of the animal
 * @returns {number[][][]}
 */
export function eyesOfMesh(mesh, animal) {
  mesh.skeleton.update();
  const all = vertices(mesh);
  const bone = mesh.geometry.attributes.skinIndex;
  const of = (i) => mesh.skeleton.bones[bone.getX(i)].name;
  const found = all.filter((_, i) => isEye(of(i), animal));
  // The flounder has a part for each eye, the others one part for both.
  if (animal === 'flounder') return ['eyeR', 'eyeL'].map((name) => all.filter((_, i) => of(i) === name));
  const split = middle(found, 0);
  return [found.filter((v) => v[0] < split), found.filter((v) => v[0] >= split)];
}

/**
 * @param {import('../../../src/contracts.js').Level} level
 * @returns {number[]} for each eye, the share of it that lies behind a piece or a starfish
 */
export function eyesHidden(level) {
  const chance = Math.random;
  Math.random = random(11);
  try {
    const at = open(level, { preset: 'high' });
    frames(at.board, 20);
    at.engine.scene.updateMatrixWorld(true);
    const eyes = eyesOfMesh(at.engine.scene.getObjectByName('friend').getObjectByName('animal'), level.animal);
    const state = start(level);
    const hidden = eyes.map((points) => {
      // The front half is what the camera sees.
      const front = points.filter((v) => v[2] >= middle(points, 2));
      const behind = front.filter(([x, y, z]) => {
        const on = (depth) => {
          const k = (AWAY - depth) / (AWAY - z);
          return /** @type {[number, number]} */ ([x * k, MIDDLE + (y - MIDDLE) * k]);
        };
        const [sx, sy] = on(starDepth(level.pieces.length));
        return state.pieces.some((pose, i) => pose && distance(on(pieceDepth(i)), level.pieces[i], pose) <= 0)
          || state.stars.some((h) => Math.hypot(level.holes[h][0] - sx, level.holes[h][1] - sy) < STAR);
      });
      return behind.length / front.length;
    });
    at.board.dispose();
    return hidden;
  } finally {
    Math.random = chance;
  }
}
