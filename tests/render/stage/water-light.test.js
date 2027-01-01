/**
 * The light in the water of the start screen: one drawing that only adds light, still in calm motion, away on
 * Battery saver and on an old tablet, and weaker where it is deep.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AdditiveBlending, Scene } from 'three';
import { createStageScene } from '../../../src/render/stage/stageScene.js';
import { createWaterLight, LIGHT, lightGeometry } from '../../../src/render/stage/water-light.js';
import { webPixels } from '../../../src/render/stage/web-texture.js';

const VIEW = { place: 'reef', edges: { left: -2, right: 5, top: 4, bottom: -2 }, quiet: { side: 1, from: 2 }, floor: -0.03 };

/** The strongest of what a kind of corner adds: 0 shafts, 1 the sand, 2 motes. */
function strongest(geometry, kind) {
  const { tint, more } = geometry.attributes;
  let most = 0;
  for (let i = 0; i < tint.count; i++) {
    const is = more.getZ(i) > 1.5 ? 2 : Math.round(more.getZ(i));
    if (is === kind) most = Math.max(most, tint.getW(i));
  }
  return most;
}

function settle(content) {
  for (let n = 0; n < 900; n++) {
    content.update(1 / 30);
    if (content.settled) return;
  }
  throw new Error('never settled');
}

const lightIn = (content) => content.scene.children.find((node) => node.name === 'water light');

test('it is one drawing that only adds light, and in calm motion it stands still', () => {
  const scene = new Scene();
  const light = createWaterLight(scene, false);
  light.show(VIEW);
  const [mesh] = /** @type {any[]} */ (scene.children);
  assert.equal(scene.children.length, 1);
  assert.equal(mesh.material.blending, AdditiveBlending);
  assert.equal(mesh.material.depthWrite, false);
  light.update(12, false);
  const moving = mesh.material.uniforms.time.value;
  light.update(0, true);
  const still = mesh.material.uniforms.time.value;
  light.update(40, true);
  assert.notEqual(moving, still);
  assert.equal(mesh.material.uniforms.time.value, still);
  light.dispose();
  assert.equal(scene.children.length, 0);
});

test('it is weaker in the deep, and never stronger than in the sunny reef', () => {
  const reef = lightGeometry(VIEW);
  for (const place of Object.keys(LIGHT)) {
    const here = lightGeometry({ ...VIEW, place });
    for (const kind of [0, 1, 2]) {
      assert.ok(strongest(here, kind) <= strongest(reef, kind) + 1e-6, `${place} ${kind}`);
      assert.ok(strongest(here, kind) > 0, `${place} ${kind}`);
    }
  }
  const deep = lightGeometry({ ...VIEW, place: 'deep' });
  assert.ok(strongest(deep, 0) < strongest(reef, 0) / 3);
  assert.ok(strongest(deep, 1) < strongest(reef, 1) / 3);
});

test('the net of light repeats without a seam', () => {
  const pixels = webPixels();
  const size = Math.sqrt(pixels.length);
  // A step across the edge is no larger than the largest step inside.
  let inside = 0;
  let across = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 1; x < size; x++) inside = Math.max(inside, Math.abs(pixels[y * size + x] - pixels[y * size + x - 1]));
    across = Math.max(across, Math.abs(pixels[y * size] - pixels[y * size + size - 1]));
  }
  assert.ok(across <= inside, `${across} against ${inside}`);
});

test('it comes up only once the place is planted: drawn while it grows, it would slow the planting', () => {
  const content = createStageScene();
  content.resize(1024, 768, { x: 16, y: 16, width: 520, height: 736 });
  content.showPip('kelp', []);
  const drawn = () => {
    const names = [];
    content.scene.traverseVisible((node) => { if (/** @type {any} */ (node).isMesh) names.push(node.name); });
    return names;
  };
  const lit = () => lightIn(content).visible && lightIn(content).position.x === 0;
  for (let n = 0; n < 900 && !lit(); n++) content.update(1 / 30);
  assert.ok(lit());
  assert.ok(drawn().includes('solid') && drawn().includes('plants'), JSON.stringify(drawn()));
  content.dispose();
});

test('Battery saver and an old tablet have no light in the water', () => {
  const content = createStageScene();
  content.resize(1024, 768, { x: 16, y: 16, width: 520, height: 736 });
  content.showPip('reef', []);
  settle(content);
  assert.equal(lightIn(content).visible, true);
  content.setQuality('saver');
  content.resize(1024, 768, { x: 16, y: 16, width: 520, height: 736 });
  assert.equal(lightIn(content).visible, false);
  content.dispose();
  const old = createStageScene({ old: true });
  old.resize(1024, 768);
  old.showPip('reef', []);
  settle(old);
  assert.equal(lightIn(old), undefined);
  old.dispose();
});
