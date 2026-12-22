/**
 * The penguin, the seal, the dolphin and the flounder, beyond what every animal
 * is held to in animals.test.js.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createAnimal } from '../../../src/render/animals/index.js';
import { path, room } from '../../../src/render/animals/long-body.js';
import { FLAT } from '../../../src/render/animals/motion.js';

const NAMES = ['penguin', 'seal', 'dolphin', 'flounder'];
const point = new Vector3();

/** The lowest and the highest any vertex is, in the animal's own space. */
function reach(animal) {
  animal.object.updateMatrixWorld(true);
  const mesh = /** @type {any} */ (animal.object.getObjectByName('animal'));
  mesh.skeleton.update();
  let low = Infinity;
  let high = -Infinity;
  for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
    const { y } = mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
    low = Math.min(low, y);
    high = Math.max(high, y);
  }
  return { low, high };
}

test('a board that gives the porthole as the middle keeps them out of the sand', () => {
  for (const name of NAMES) {
    for (const height of [-1.6, -0.6, 0, 1.5]) {
      const floor = -4 - height;
      const animal = createAnimal(name, { at: [0, 0, 0], floor });
      for (let t = 0; t <= 7; t += 1 / 10) {
        animal.pose('out', t);
        const { low } = reach(animal);
        assert.ok(low >= floor - 0.02, `${name} from ${height} at ${t.toFixed(1)}: ${low}`);
      }
    }
  }
});

test('the dolphin goes up to breathe before it does anything else', () => {
  const animal = createAnimal('dolphin', { at: [0, -1.4, 0], floor: -4 });
  animal.pose('out', 0);
  const waiting = reach(animal).high;
  animal.pose('out', 2.05);
  assert.ok(reach(animal).high > waiting + 2.5);
  assert.ok(animal.sounds.some(([t, sound]) => sound === 'puff' && t > 1.5 && t < 2.5));
});

test('the flounder ends up lying on the sand', () => {
  const animal = createAnimal('flounder', { at: [0, 0.6, 0], floor: -4 });
  animal.pose('out', animal.long);
  const { low, high } = reach(animal);
  assert.ok(low < -3.6 && high < -2, `${low} to ${high}`);
});

test('a way keeps its length, and goes on straight past its end', () => {
  const way = path([[0, 0, 0], [0, 1, 0], [0, 3, 0]]);
  assert.ok(Math.abs(way.total - 3) < 0.01);
  assert.ok(Math.abs(way.to(1) - 1) < 0.05);
  assert.deepEqual(way.at(4).p.map((v) => Math.round(v * 100) / 100), [0, 4, 0]);
  assert.ok(Math.abs(way.at(2).a) < 1e-6, 'heading up is no turn');
});

test('near the glass a body is flat, and further out it is round', () => {
  assert.equal(room(0, 0.5), FLAT);
  assert.equal(room(2, 0.5), 1);
});
