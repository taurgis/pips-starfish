/**
 * The tide pool (docs/plan.md, R1): there is a place for what was earned and for
 * nothing else, the full pool stays within the budget, and it lives. Counted from
 * the scene, without a renderer: the budget is draw calls and triangles, which is
 * not the same as frames per second on a device.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { FEATS } from '../../../src/core/feats.js';
import { FLOOR, moonSpot } from '../../../src/render/places/anchors.js';
import { poolLayout } from '../../../src/render/stage/pool-layout.js';
import { createPoolScene } from '../../../src/render/stage/pool.js';
import { ANIMALS, animalOfPart } from '../../../src/shared/animals.js';

const DT = 1 / 30;
/** The water of the pool screen at 375x667, 320x568, 667x375 and 1024x768, and the window on the card. */
const CANVASES = [[343, 475], [300, 372], [475, 281], [992, 550]];
/** Draw calls and triangles of docs/architecture.md section 5. */
const BUDGET = { high: [80, 200_000], balanced: [60, 100_000], saver: [40, 40_000] };
/** The twenty animals of the whole journey, the second of a kind small. */
const EVERYONE = Array.from({ length: 20 }, (_, i) => {
  const animal = animalOfPart(i + 1);
  return animal.small ? `${animal.name}:small` : animal.name;
});
const full = (sea = 'flood') => ({ animals: EVERYONE, treasures: [...FEATS], sea });

/** Updates until everyone is made. */
function settle(pool) {
  for (let n = 0; n < 3000; n++) {
    pool.update(DT);
    if (pool.settled) return;
  }
  throw new Error('never settled');
}
const run = (pool, seconds) => {
  for (let t = 0; t < seconds; t += DT) pool.update(DT);
};

/** What a renderer would draw: every mesh that shows, its ink lines included. */
function drawn(scene) {
  let calls = 0;
  let triangles = 0;
  const look = (node) => {
    if (!node.visible) return;
    if (node.isMesh) {
      const { index, attributes } = node.geometry;
      const copies = node.isInstancedMesh ? node.count : node.geometry.isInstancedBufferGeometry ? node.geometry.instanceCount : 1;
      calls += 1;
      triangles += (index ? index.count : attributes.position.count) / 3 * copies;
    }
    node.children.forEach(look);
  };
  look(scene);
  return { calls, triangles };
}

/** Where every bone of everyone is, as one list of numbers. */
function bones(scene) {
  const found = [];
  scene.traverse((node) => {
    if (node.isBone) found.push(...node.position.toArray(), ...node.quaternion.toArray());
  });
  return found;
}

test('every animal of the journey has its own name in the pool', () => {
  assert.equal(new Set(EVERYONE).size, 20);
  assert.equal(EVERYONE.filter((key) => key.endsWith(':small')).length, 20 - ANIMALS.length);
});

test('there is a place for what is there and for nothing else, and it is all in the picture', () => {
  for (const [width, height] of CANVASES) {
    for (let animals = 0; animals <= 20; animals++) {
      const treasures = Math.min(8, animals);
      const { view, spots, treasures: gold } = poolLayout(width / height, animals, treasures);
      const where = `${animals} on ${width}x${height}`;
      assert.equal(spots.length, animals, where);
      assert.equal(gold.length, treasures, where);
      for (const spot of spots) {
        assert.ok(Math.abs(spot.x) + 0.5 <= view.wide / 2, `${where}: x ${spot.x} of ${view.wide}`);
        assert.ok(spot.y >= FLOOR && spot.y + 1 <= view.top, `${where}: y ${spot.y} under ${view.top}`);
      }
      for (const [i, spot] of spots.entries()) {
        for (const other of spots.slice(i + 1)) {
          if (other.y === spot.y) assert.ok(Math.abs(other.x - spot.x) >= spot.wide - 1e-9, `${where}: two on one place`);
        }
      }
      for (const treasure of gold) assert.ok(Math.abs(treasure.x) + 0.4 * treasure.size <= view.wide / 2, where);
    }
  }
});

test('the full pool is within budget in every quality', () => {
  for (const [quality, [calls, triangles]] of Object.entries(BUDGET)) {
    const pool = createPoolScene();
    pool.setQuality(/** @type {any} */ (quality));
    pool.resize(343, 475);
    pool.show(full());
    settle(pool);
    const now = drawn(pool.scene);
    console.log(`the full pool, ${quality}: ${now.calls} draw calls, ${Math.round(now.triangles)} triangles`);
    assert.ok(now.calls <= calls, `${quality}: ${now.calls} draw calls of ${calls}`);
    assert.ok(now.triangles <= triangles, `${quality}: ${now.triangles} triangles of ${triangles}`);
    pool.dispose();
  }
});

test('nobody is a statue: at flood they swim and at ebb they still move', () => {
  const pool = createPoolScene();
  pool.resize(343, 475);
  for (const sea of /** @type {const} */ (['flood', 'ebb'])) {
    pool.show(full(sea));
    settle(pool);
    run(pool, 4);
    const before = bones(pool.scene);
    run(pool, 0.4);
    assert.ok(bones(pool.scene).some((value, i) => Math.abs(value - before[i]) > 0.01), sea);
  }
  pool.dispose();
});

test('nobody sinks into the rock behind, at ebb and at flood', () => {
  const point = new Vector3();
  const pool = createPoolScene();
  const [width, height] = [992, 550];
  pool.resize(width, height);
  const { spots } = poolLayout(width / height, EVERYONE.length, FEATS.length);
  // The rock of the next row, as pool-rocks.js makes it: its middle, half its depth and its bumps.
  const rock = -0.4 - 0.2 + 0.75 * 1.1;
  for (const sea of /** @type {const} */ (['ebb', 'flood'])) {
    pool.show(full(sea));
    settle(pool);
    for (let n = 0; n < 12; n++) {
      run(pool, 0.7);
      pool.scene.updateMatrixWorld(true);
      EVERYONE.forEach((key, i) => {
        const mesh = /** @type {any} */ (pool.scene.getObjectByName(key).getObjectByName('animal'));
        mesh.skeleton.update();
        let back = Infinity;
        for (let v = 0; v < mesh.geometry.attributes.position.count; v++) {
          back = Math.min(back, mesh.getVertexPosition(v, point).applyMatrix4(mesh.matrixWorld).z);
        }
        assert.ok(back > spots[i].z + rock, `${key} at ${sea}: ${(back - spots[i].z).toFixed(2)}`);
      });
    }
  }
  pool.dispose();
});

test('the moon takes the water out: the animals come down to their rocks, and go up again', () => {
  const pool = createPoolScene();
  pool.resize(343, 475);
  const shown = { animals: ['octopus'], treasures: [], sea: /** @type {'flood'|'ebb'} */ ('flood') };
  pool.show(shown);
  settle(pool);
  run(pool, 2);
  const holder = () => pool.scene.getObjectByName('octopus');
  const rock = poolLayout(343 / 475, 1, 0).spots[0];
  assert.ok(holder().position.y > rock.y + 0.3, 'it swims above its rock');
  pool.show({ ...shown, sea: 'ebb' });
  assert.equal(pool.lively, true);
  run(pool, 2);
  assert.equal(pool.lively, false);
  assert.ok(Math.abs(holder().position.y - rock.y) < 0.01, 'it sits on its rock');
  pool.show(shown);
  run(pool, 2);
  assert.ok(holder().position.y > rock.y + 0.3);
  pool.dispose();
});

test('a finger finds an animal and a treasure, and each then does something', () => {
  const pool = createPoolScene();
  pool.resize(343, 475);
  pool.show({ animals: ['octopus', 'crab'], treasures: ['shortest', 'moon'], sea: 'ebb' });
  settle(pool);
  run(pool, 3);
  const point = new Vector3();
  const onCanvas = (x, y, z) => {
    point.set(x, y, z).project(pool.camera);
    return [(point.x + 1) / 2 * 343, (1 - point.y) / 2 * 475];
  };
  const layout = poolLayout(343 / 475, 2, 2);
  const [crab, treasure] = [layout.spots[1], layout.treasures[0]];
  assert.equal(pool.at(...onCanvas(crab.x, crab.y + 0.6, crab.z)), 'crab');
  assert.equal(pool.at(...onCanvas(treasure.x, treasure.y + 0.4, treasure.z)), 'treasure:shortest');
  assert.equal(pool.at(5, 5), null);
  const [mx, my] = moonSpot(343 / 475);
  assert.equal(pool.at(...onCanvas(mx, my, 0)), 'moon', 'the moon in the sky');
  for (const name of ['crab', 'treasure:shortest']) {
    pool.dance(name);
    assert.equal(pool.lively, true, name);
    run(pool, 3);
    assert.equal(pool.lively, false, name);
  }
  pool.dispose();
});

test('the newcomer swims in from the side, and in calm motion is simply there', () => {
  for (const calm of [false, true]) {
    const pool = createPoolScene();
    pool.setCalm(calm);
    pool.resize(330, 180);
    pool.show({ animals: ['octopus'], treasures: [], sea: 'flood', arriving: 'octopus' });
    settle(pool);
    pool.update(DT);
    const holder = pool.scene.getObjectByName('octopus');
    assert.equal(holder.position.x < -2, !calm, `calm ${calm}: ${holder.position.x}`);
    run(pool, 4);
    assert.ok(Math.abs(holder.position.x) < 0.1);
    pool.dispose();
  }
});
