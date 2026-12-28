/**
 * @file What the map shows of each place, and Pip on it, for `npm run map` of
 * pips-engine (its docs/how-to.md, "A game's map walks through its places").
 * The pictures are the game's own drawing: a level of the place as it stands on
 * a tablet, with only the sea floor and what stands on it left: not the wreck
 * that holds the pieces, which stands in the way of the land behind it.
 */

import { Box3, Vector3 } from 'three';
import { start } from '../src/core/rules.js';
import { LEVELS } from '../src/levels/index.js';
import { createEngine } from '../src/render/engine/Engine.js';
import { createPip } from '../src/render/pip/diver.js';
import { placeFor } from '../src/render/places/index.js';
import { createBoard } from '../src/render/scene/BoardScene.js';

/** A level of each place: its light and what grows there stand for the whole stretch. */
const LEVEL_OF = { reef: 15, wreck: 35, kelp: 65, grotto: 95, deep: 125, ice: 155, harbour: 185 };
/** What stays in a picture of a place (render/places/kit.js). */
const LAND = new Set(['sand', 'solid', 'solid ink', 'plants']);

/** Narrower than the engine's own: the weed of the kelp forest weighs more than the rest. */
export const map = { folder: 'src/ui/home/places', places: Object.keys(LEVEL_OF), wide: 960 };

const drawn = (scene, seen) => scene.traverse((node) => {
  if (node.isMesh || node.isPoints || node.isLine || node.isSprite) node.visible = seen(node);
});

const hex = (colour) => `#${colour.toString(16).padStart(6, '0')}`;

/** @param {keyof typeof LEVEL_OF} name @param {HTMLCanvasElement} canvas */
export function place(name, canvas) {
  const engine = createEngine(canvas, { quality: 'high' });
  const board = createBoard(engine);
  const level = LEVELS[LEVEL_OF[name] - 1];
  if (level.place !== name) throw new Error(`level ${level.id} is not in ${name}`);
  const where = placeFor(level.place).bare();
  board.load(level, start(level), where);
  // Once with everything: the light is set as the board is drawn.
  board.update(0);
  engine.render(true);
  // No board is in the picture, so nothing has to step back for one.
  engine.setPlace?.(null);
  drawn(engine.scene, (node) => LAND.has(node.name));
  const { renderer, scene, camera } = engine;
  return { renderer, scene, camera, sky: hex(where.sea.shallow), behind: hex(where.sea.deep) };
}

/** Pip under water in his bubble, as he waits beside the lighthouse the child is at. @param {HTMLCanvasElement} canvas */
export function pip(canvas) {
  const engine = createEngine(canvas, { quality: 'high' });
  const { renderer, scene, camera } = engine;
  const fox = createPip({ preset: 'high' });
  scene.add(fox.group);
  // Before his first picture he is wet at once.
  fox.wet(1);
  fox.update(0);
  fox.group.updateMatrixWorld(true);
  const box = new Box3().setFromObject(fox.group);
  const size = box.getSize(new Vector3());
  const middle = box.getCenter(new Vector3());
  // Far enough that all of him is in the picture, seen a little from above.
  const away = (Math.max(size.y, size.x) * 0.75) / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(middle.x, middle.y + away * 0.12, middle.z + away);
  camera.lookAt(middle);
  camera.updateProjectionMatrix();
  return { renderer, scene, camera };
}
