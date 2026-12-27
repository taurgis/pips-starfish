/**
 * The place around Pip on the start screen (render/stage/garden.js): nothing
 * stands inside him or an animal, in all places, on a phone and on a tablet; the
 * sea over this screen is up only while it is drawn; everything is freed; and the
 * screen keeps to its budget (docs/architecture.md section 5).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { createAnimal, KINDS } from '../../../src/render/animals/index.js';
import { createPip } from '../../../src/render/pip/diver.js';
import { TIDE, water } from '../../../src/render/sea/water.js';
import { settleThing } from '../../../src/render/stage/garden.js';
import { KEEP, SLOTS } from '../../../src/render/stage/layout.js';
import { createStageScene } from '../../../src/render/stage/stageScene.js';
import { PARTS } from '../../../src/shared/campaign.js';

const DT = 1 / 30;
const PLACES = [...new Set(PARTS)];
const GUESTS = ['octopus', 'turtle', 'crab'];
/** The three with the most triangles. */
const HEAVIEST = ['turtle', 'lobster', 'crab'];
/** The canvas and Pip's room in it, as the start screen lays them out. */
const SCREENS = {
  phone: [375, 667, { x: 16, y: 200, width: 343, height: 250 }],
  tablet: [1024, 768, { x: 16, y: 16, width: 520, height: 736 }],
};

/** Every mesh that is on the canvas, with the parts of it: those far to the left are being made. */
function shown(scene) {
  scene.updateMatrixWorld(true);
  const found = [];
  const look = (node) => {
    if (!node.visible) return;
    if (node.isMesh && node.matrixWorld.elements[12] > -100) found.push(node);
    node.children.forEach(look);
  };
  look(scene);
  return found;
}

const things = (scene) => shown(scene).filter((mesh) => mesh.parent.name === 'garden' || mesh.name.endsWith(' ink') && mesh.parent.parent?.name === 'garden');

function settle(content) {
  for (let n = 0; n < 900; n++) {
    content.update(DT);
    if (content.settled) return;
  }
  throw new Error('never settled');
}

/** The corners of a mesh, where they are in the world. */
function corners(mesh) {
  const at = mesh.geometry.attributes.position;
  return Array.from({ length: at.count }, (_, i) => new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
}

test('the floor that is kept free covers Pip and every animal in every place beside him', () => {
  const inside = (box, what) => {
    assert.ok(box.min.x >= -KEEP.x && box.max.x <= KEEP.x, `${what} to a side: ${box.min.x} ${box.max.x}`);
    assert.ok(box.min.z >= KEEP.back && box.max.z <= KEEP.front, `${what} back and front: ${box.min.z} ${box.max.z}`);
  };
  const pip = createPip({ preset: 'high' });
  pip.group.rotation.y = 0.15;
  pip.group.updateMatrixWorld(true);
  inside(new Box3().setFromObject(pip.group), 'Pip');
  pip.dispose();
  for (const name of Object.keys(KINDS)) {
    const animal = createAnimal(name, { preset: 'balanced', at: [0, 0, 0], floor: 0 });
    animal.pose('sit', animal.long, true);
    animal.object.updateMatrixWorld(true);
    const box = new Box3().setFromObject(animal.object);
    const size = box.getSize(new Vector3());
    for (const slot of SLOTS) {
      const fit = Math.min(slot.wide / size.x, slot.tall / size.y);
      const deep = (size.z * fit) / 2;
      inside(new Box3(new Vector3(slot.x - (size.x * fit) / 2, 0, slot.z - deep), new Vector3(slot.x + (size.x * fit) / 2, size.y * fit, slot.z + deep)), name);
    }
    animal.dispose();
  }
});

for (const [screen, [width, height, room]] of Object.entries(SCREENS)) {
  test(`${screen}: in every place nothing stands where Pip and the animals are, or tall in front of them`, () => {
    const content = createStageScene();
    content.resize(width, height, room);
    for (const place of PLACES) {
      content.showPip(place, GUESTS);
      settle(content);
      const found = things(content.scene);
      assert.ok(found.length >= 2, `${place}: the place is there`);
      assert.ok(!found.some((mesh) => ['wall', 'front'].includes(mesh.name)), 'no wall and no holes');
      for (const mesh of found) {
        for (const { x, y, z } of corners(mesh)) {
          if (Math.abs(x) >= KEEP.x - 0.01 || z <= KEEP.back + 0.01) continue;
          // What is left in front of them lies flat on the sand.
          assert.ok(z >= KEEP.front - 0.01 && y < 0.25, `${place} ${mesh.name}: a thing at ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`);
        }
      }
    }
    content.dispose();
  });
}

test('a thing is moved out of the way, or left out when it would float beyond the sand', () => {
  const quiet = { side: 0, from: 2 };
  const box = (x, z, high) => ({ min: { x: x - 0.3, y: 0, z: z - 0.3 }, max: { x: x + 0.3, y: high, z: z + 0.3 } });
  assert.deepEqual(settleThing(box(8, 1, 2), quiet), { dx: 0, dz: 0, k: 1 });
  assert.equal(settleThing(box(8, -6, 2), quiet), null);
  const tall = settleThing(box(1, 1, 2), quiet);
  assert.ok(tall.dz < 0, 'something tall goes behind them');
  const flat = settleThing(box(1, 1, 0.2), quiet);
  assert.ok(flat.dz > 0, 'something flat goes before them');
  assert.ok(settleThing(box(8, 1, 2), { side: 1, from: 2 }).k < 1, 'behind the name it is kept low');
  assert.equal(settleThing(box(-8, 1, 2), { side: 1, from: 2 }).k, 1);
});

test('the sea is over the start screen only while it is drawn: a level at ebb stays at ebb', () => {
  const content = createStageScene();
  content.resize(375, 667, SCREENS.phone[2]);
  water.uSeaY.value = TIDE.ebb;
  water.uSeaTint.value.setHex(0x123456);
  content.showPip('grotto', []);
  settle(content);
  assert.equal(water.uSeaY.value, TIDE.ebb);
  content.scene.onBeforeRender();
  assert.equal(water.uSeaY.value, TIDE.flood);
  assert.notEqual(water.uSeaTint.value.getHex(), 0x123456);
  content.scene.onAfterRender();
  assert.equal(water.uSeaY.value, TIDE.ebb);
  assert.equal(water.uSeaTint.value.getHex(), 0x123456);
  content.dispose();
});

test('on Battery saver there is the painted land and the sand, and no things', () => {
  const content = createStageScene();
  content.resize(375, 667, SCREENS.phone[2]);
  content.setQuality('saver');
  content.showPip('reef', []);
  settle(content);
  const names = shown(content.scene).map((mesh) => mesh.name);
  assert.ok(names.includes('seabed') && names.includes('sand'));
  assert.equal(things(content.scene).length, 0);
  content.setQuality('balanced');
  settle(content);
  assert.ok(things(content.scene).length >= 2);
  content.dispose();
});

test('a change of place, also half way, and leaving the screen free what was made', () => {
  const content = createStageScene();
  content.resize(375, 667, SCREENS.phone[2]);
  const alive = new Set();
  const watch = () => content.scene.traverse((node) => {
    const { geometry, parent } = /** @type {any} */ (node);
    if (!geometry || alive.has(geometry) || !['sand', 'seabed', 'solid', 'plants'].includes(node.name) || !parent) return;
    alive.add(geometry);
    geometry.addEventListener('dispose', () => alive.delete(geometry));
  });
  content.showPip('reef', []);
  settle(content);
  watch();
  assert.ok(alive.size >= 4, `${alive.size}`);
  // Another place, and yet another before that one is ready.
  content.showPip('ice', []);
  for (let n = 0; n < 12; n++) {
    content.update(DT);
    watch();
  }
  content.showPip('wreck', []);
  settle(content);
  watch();
  assert.equal(alive.size, 4, 'only what is up');
  content.leave();
  assert.equal(alive.size, 0);
  assert.equal(things(content.scene).length, 0);
  assert.equal(content.settled, false, 'coming back, it is made again');
  content.showPip('wreck', []);
  settle(content);
  assert.ok(things(content.scene).length >= 2);
  content.dispose();
});

test('with the three heaviest guests on Balanced: at most 16 draws and 65,000 triangles', () => {
  for (const [width, height, room] of Object.values(SCREENS)) {
    const content = createStageScene();
    content.resize(width, height, room);
    for (const place of PLACES) {
      content.showPip(place, HEAVIEST);
      settle(content);
      const meshes = shown(content.scene).filter((mesh) => !mesh.parent.name.startsWith('passer'));
      // What is drawn: an ink line stops short of the face it does not go round.
      const triangles = meshes.reduce((sum, { geometry }) => sum + Math.min((geometry.index ?? geometry.attributes.position).count, geometry.drawRange.count) / 3, 0);
      assert.ok(meshes.length <= 16, `${place}: ${meshes.length} draws: ${meshes.map((mesh) => mesh.name).join(', ')}`);
      assert.ok(triangles <= 65_000, `${place}: ${triangles} triangles`);
    }
    content.dispose();
  }
});
