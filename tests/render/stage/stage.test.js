/**
 * The canvas of the start screen (docs/plan.md, H1): where things stand, and
 * that they are made one mesh at a time. Counted from the scene, without a
 * renderer. How long a step takes on a device is not measured here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { framing, onCanvas, SCENE, slotAt, SLOTS } from '../../../src/render/stage/layout.js';
import { createStageScene } from '../../../src/render/stage/stageScene.js';

const DT = 1 / 30;
/** The canvas at 375x667, 320x568, 667x375 and 1024x768, and two extremes. */
const CANVASES = [[343, 260], [304, 200], [340, 350], [540, 740], [200, 500], [900, 200]];

/** The meshes on the canvas: those far to the left are being made and not seen. */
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

/** Every mesh that would be drawn, also off the canvas. */
function drawn(scene) {
  const found = [];
  const look = (node) => {
    if (!node.visible) return;
    if (node.isMesh) found.push(node);
    node.children.forEach(look);
  };
  look(scene);
  return found;
}

/** Updates until the figures are in. @returns {number} how many it took */
function settle(content, each = () => {}) {
  for (let n = 1; n <= 300; n++) {
    content.update(DT);
    each(n);
    if (content.settled) return n;
  }
  throw new Error('never settled');
}

test('Pip and the three animals fit on every canvas', () => {
  for (const [width, height] of CANVASES) {
    const frame = framing(width, height);
    assert.ok(frame.unit * SCENE.width <= width + 1e-9 && frame.unit * SCENE.height <= height + 1e-9);
    const feet = onCanvas(frame, 0, 0, 0);
    assert.ok(Math.abs(feet.x - width / 2) < 1e-9 && feet.y > height / 2 && feet.y < height, `${width}x${height}`);
    for (const slot of SLOTS) {
      for (const x of [slot.x - slot.wide / 2, slot.x + slot.wide / 2]) {
        for (const y of [slot.y, slot.y + slot.tall]) {
          const at = onCanvas(frame, x, y, slot.z);
          assert.ok(at.x >= 0 && at.x <= width && at.y >= 0 && at.y <= height, `${width}x${height} slot ${x} ${y}`);
        }
      }
    }
  }
});

test('a finger finds the animal it is on, and no animal where Pip sits', () => {
  for (const [width, height] of CANVASES.slice(0, 4)) {
    const frame = framing(width, height);
    SLOTS.forEach((slot, i) => {
      const at = onCanvas(frame, slot.x, slot.y + slot.tall / 2, slot.z);
      assert.equal(slotAt(frame, 3, at.x, at.y), i);
    });
    const face = onCanvas(frame, 0, 1.3, 0);
    assert.equal(slotAt(frame, 3, face.x, face.y), -1);
    assert.equal(slotAt(frame, 0, 10, 10), -1);
  }
});

test('Pip is made after the screen is up, one mesh a step; he shows with the land, then the place, then the animals together', () => {
  const content = createStageScene();
  content.resize(343, 260);
  content.showPip('wreck', ['octopus', 'crab']);
  assert.equal(content.settled, false);
  assert.equal(content.lively, true);
  assert.deepEqual(drawn(content.scene).map((mesh) => mesh.name), ['shades'], 'nothing half made: the water of the style sheet until Pip is there');

  let before = 1;
  const arrivals = [];
  let seen = shown(content.scene).length;
  settle(content, (n) => {
    const all = drawn(content.scene).length;
    // A step sends at most one new mesh to the graphics chip, on or off the canvas.
    const visible = shown(content.scene).length;
    assert.ok(all - before <= 1 || visible > seen, `step ${n} makes ${all - before} meshes at once`);
    if (visible !== seen) arrivals.push([n, visible - seen, shown(content.scene).map((mesh) => mesh.name)]);
    before = all;
    seen = visible;
  });
  // Land, sand, Pip and his shade at once; then the things; then both animals with theirs.
  assert.equal(arrivals.length, 3, JSON.stringify(arrivals));
  assert.ok(arrivals[0][0] > 3, 'the screen is up before the first figure is made');
  assert.ok(arrivals[0][2].includes('seabed') && arrivals[0][2].includes('sand'), JSON.stringify(arrivals[0]));
  assert.ok(arrivals[1][2].includes('solid') && arrivals[1][2].includes('plants'), JSON.stringify(arrivals[1]));
  assert.ok(arrivals[2][1] >= 4, JSON.stringify(arrivals));
  for (let i = 0; i < 30; i++) content.update(DT);
  assert.equal(content.lively, false);
});

test('a later visit shows everyone at once, and only who belongs there', () => {
  const content = createStageScene();
  content.resize(343, 260);
  content.showPip('reef', ['octopus']);
  settle(content);
  const one = shown(content.scene).length;
  content.showPip('reef', []);
  const none = shown(content.scene).length;
  assert.ok(none < one);
  assert.equal(content.settled, true);
  content.showPip('reef', ['octopus']);
  content.update(1);
  assert.equal(content.settled, true);
  assert.equal(shown(content.scene).length, one);
});

test('a new animal joins without Pip leaving the screen', () => {
  const content = createStageScene();
  content.resize(343, 260);
  content.showPip('reef', ['octopus']);
  settle(content);
  const before = shown(content.scene).length;
  content.showPip('reef', ['turtle', 'octopus']);
  assert.equal(content.settled, false);
  assert.ok(shown(content.scene).length >= 3, 'Pip stays while the new animal is made');
  settle(content);
  assert.ok(shown(content.scene).length > before);
});

test('a tap names the animal, and an animal hops and comes down again', () => {
  const content = createStageScene();
  content.resize(343, 260);
  content.showPip('reef', ['octopus', 'crab']);
  const frame = framing(343, 260);
  const second = onCanvas(frame, SLOTS[1].x, SLOTS[1].tall / 2, SLOTS[1].z);
  assert.equal(content.at(second.x, second.y), null, 'not before it is there');
  settle(content);
  assert.equal(content.at(second.x, second.y), 'crab');
  content.dance('crab');
  assert.equal(content.lively, true);
  for (let i = 0; i < 60; i++) content.update(DT);
  assert.equal(content.lively, false);
  content.dance();
  assert.equal(content.lively, true);
  // Pip leaps twice, and slowly: he is under water.
  for (let i = 0; i < 150; i++) content.update(DT);
  assert.equal(content.lively, false);
});

test('in calm motion everyone is there at once and the picture stands still', () => {
  const content = createStageScene();
  content.resize(343, 260);
  content.setCalm(true);
  content.showPip('ice', ['octopus']);
  settle(content);
  content.update(DT);
  assert.equal(content.update(DT), false);
  content.dance();
  content.dance('octopus');
  assert.equal(content.lively, false);
  assert.equal(content.update(DT), false);
  content.dispose();
});
