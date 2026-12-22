/** Every place keeps to the budgets, stays out of the way of the game and can be freed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { FIRST } from '../../../docs/reference/rules/levels.mjs';
import { actorInk, plainMaterial, sceneInk } from '../../../src/render/engine/materials.js';
import { DEPTH, FLOOR, PIP_SPOT, WALL } from '../../../src/render/places/anchors.js';
import { plantMaterial, sandMaterial, sceneryMaterial } from '../../../src/render/places/kit.js';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';
import { PARTS } from '../../../src/shared/campaign.js';

const NAMES = [...new Set(PARTS)];
const PRESETS = ['high', 'balanced', 'saver'];

/** docs/architecture.md section 5: draw calls and triangles, the ink pass included. */
const CALLS = { high: 8, balanced: 6, saver: 4 };
const TRIANGLES = { high: 60_000, balanced: 30_000, saver: 12_000 };

function meshes(object) {
  const found = [];
  object.updateMatrixWorld(true);
  object.traverse((node) => {
    if (node.isMesh) found.push(node);
  });
  return found;
}

/** What the engine draws of it in one frame at a quality (render/engine/Engine.js). */
function cost(objects, preset) {
  let calls = 0;
  let triangles = 0;
  for (const mesh of objects.flatMap(meshes)) {
    if (mesh.material === sceneInk && preset !== 'high') continue;
    const count = (mesh.geometry.index ?? mesh.geometry.attributes.position).count / 3;
    const passes = mesh.castShadow && preset !== 'saver' ? 2 : 1;
    calls += passes;
    triangles += count * passes;
  }
  return { calls, triangles };
}

/** The corners of a mesh, where they are in the world. */
function corners(mesh) {
  const at = mesh.geometry.attributes.position;
  return Array.from({ length: at.count }, (_, i) => new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
}

for (const name of NAMES) {
  const place = placeFor(name);

  for (const preset of PRESETS) {
    test(`${name}, ${preset}: within its draw calls and triangles at every level`, () => {
      const scenery = place.build(preset);
      for (const level of FIRST) {
        const front = place.front(level, preset);
        const { calls, triangles } = cost([scenery, front], preset);
        assert.ok(calls <= CALLS[preset], `${calls} calls`);
        assert.ok(triangles <= TRIANGLES[preset], `${triangles} triangles`);
        freeScenery(front);
      }
      freeScenery(scenery);
    });
  }

  test(`${name}: nothing stands in front of the board`, () => {
    for (const preset of PRESETS) {
      const made = [place.build(preset), ...FIRST.map((level) => place.front(level, preset))];
      const wrong = made.flatMap(meshes).filter((mesh) => !mesh.userData.ink).flatMap(corners)
        .filter(({ x, y, z }) => z > DEPTH.front + 1e-6 && Math.abs(x) < WALL.clear.x && y > WALL.clear.bottom);
      assert.equal(wrong.length, 0, `such as ${JSON.stringify(wrong[0])}`);
      made.forEach(freeScenery);
    }
  });
}

test('nothing stands where Pip does', () => {
  const scenery = placeFor('reef').build('high');
  const near = meshes(scenery).filter((mesh) => mesh.name === 'solid' || mesh.name === 'plants').flatMap(corners)
    .filter(({ x, y, z }) => y > FLOOR + 0.25 && z > 0.3 && Math.hypot(x - PIP_SPOT[0], z - PIP_SPOT[2]) < 0.45);
  assert.equal(near.length, 0, `such as ${JSON.stringify(near[0])}`);
  freeScenery(scenery);
});

test('a hole has a pale rim and is dark inside, over the porthole too', () => {
  const level = FIRST[3];
  const front = placeFor('reef').front(level, 'balanced');
  const [mesh] = meshes(front);
  const { color } = mesh.geometry.attributes;
  const points = corners(mesh);
  const light = (i) => 0.2126 * color.getX(i) + 0.7152 * color.getY(i) + 0.0722 * color.getZ(i);
  for (const [x, y] of level.holes) {
    const on = (radius) => points.flatMap((point, i) => (
      Math.abs(Math.hypot(point.x - x, point.y - y) - radius) < 0.001 && point.z >= DEPTH.hole - 1e-6 ? [light(i)] : []));
    assert.ok(on(0.285).every((value) => value > 0.6) && on(0.285).length > 8, 'the rim');
    assert.ok(on(0.2).every((value) => value < 0.03) && on(0.2).length > 8, 'the inside');
  }
  freeScenery(front);
});

test('a place that is not built yet keeps its own name and sea', () => {
  const deep = placeFor('deep');
  assert.equal(deep.name, 'deep');
  assert.equal(deep.sea.tides, false);
  assert.notDeepEqual(deep.sea, placeFor('reef').sea);
});

test('everything is freed after ten changes of place, and the shared materials stay', () => {
  const alive = new Set();
  const shared = [sceneryMaterial, sandMaterial, plantMaterial, sceneInk, actorInk, plainMaterial];
  let lost = 0;
  const count = () => { lost += 1; };
  for (const material of shared) material.addEventListener('dispose', count);
  for (let change = 0; change < 10; change++) {
    const place = placeFor(NAMES[change % NAMES.length]);
    const made = [place.build('high'), place.front(FIRST[change], 'high')];
    for (const mesh of made.flatMap(meshes)) {
      if (alive.has(mesh.geometry)) continue;
      alive.add(mesh.geometry);
      mesh.geometry.addEventListener('dispose', () => alive.delete(mesh.geometry));
    }
    assert.ok(alive.size > 0);
    made.forEach(freeScenery);
    assert.equal(alive.size, 0, `${alive.size} geometries left after change ${change}`);
  }
  assert.equal(lost, 0);
  for (const material of shared) material.removeEventListener('dispose', count);
});

test('built in steps for the warm-up, a place is the same as built at once', () => {
  const place = placeFor('reef');
  const shape = (object) => meshes(object).map((mesh) => `${mesh.name} ${mesh.geometry.attributes.position.count}`);
  for (const preset of PRESETS) {
    const atOnce = place.build(preset);
    let steps = 0;
    for (const step of place.steps(preset)) {
      step();
      steps += 1;
    }
    assert.ok(steps > 6, `${steps} steps`);
    const inSteps = place.build(preset);
    assert.deepEqual(shape(inSteps), shape(atOnce));
    for (const object of [atOnce, inSteps]) freeScenery(object);
  }
});
