/** The humpback far off in the deep (render/scene/far-whale.js): only there, swims, rests and hides. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group } from 'three';
import { createFarWhale } from '../../../src/render/scene/far-whale.js';

function shown(name, preset = 'high') {
  const root = new Group();
  const whale = createFarWhale(root);
  whale.show(name, /** @type {any} */ (preset));
  return { root, whale };
}

function meshes(root) {
  const found = [];
  root.traverse((node) => {
    if (node.isMesh) found.push(node);
  });
  return found;
}

test('it swims in the deep only', () => {
  assert.equal(shown('reef').root.children.length, 0);
  assert.equal(shown('deep').root.children.length, 1);
});

test('it swims on, rests in calm motion and hides in "Extra clear"', () => {
  const { root, whale } = shown('deep');
  const one = root.children[0];
  whale.update(5, false);
  const x = one.position.x;
  whale.update(5, false);
  assert.ok(one.position.x > x);
  whale.update(0.1, true);
  const still = one.position.x;
  whale.update(5, true);
  assert.equal(one.position.x, still);
  assert.equal(one.visible, true);
  whale.setExtraClear(true);
  whale.update(5, false);
  assert.equal(one.visible, false);
  whale.setExtraClear(false);
  assert.equal(one.visible, true);
  whale.dispose();
  assert.equal(root.children.length, 0);
});

test('it stays behind the wreck, at four draw calls and a few triangles', () => {
  for (const preset of ['high', 'balanced', 'saver']) {
    const { root, whale } = shown('deep', preset);
    const all = meshes(root);
    assert.equal(all.length, 4);
    const triangles = all.reduce((sum, mesh) => sum + mesh.geometry.index.count / 3, 0);
    assert.ok(triangles <= 3000, `${preset}: ${triangles} triangles`);
    assert.ok(root.children[0].position.z < -3);
    whale.dispose();
  }
});
