/**
 * What stands still on the start screen is drawn once (render/stage/print.js), and
 * a guest comes in from off the screen (render/stage/arrival.js). Counted without
 * a renderer: whether the copy looks like what it copies is not measured here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, PerspectiveCamera, Scene, Vector3 } from 'three';
import { createPrint, LAYER } from '../../../src/render/stage/print.js';
import { createStageScene } from '../../../src/render/stage/stageScene.js';

const DT = 1 / 30;

/** A renderer that only writes down what it is asked to draw. */
function fake() {
  const drawn = [];
  const renderer = {
    autoClear: true,
    copies: 0,
    render(scene, camera) {
      drawn.push({ scene, layers: camera.layers.mask, clears: this.autoClear });
    },
    clear() {},
    getDrawingBufferSize: (to) => to.set(64, 48),
    copyFramebufferToTexture() { this.copies++; },
  };
  return { renderer, drawn };
}

const only = (layer) => 1 << layer;

test('what stands still is copied once, and only the rest is drawn over it', () => {
  const { renderer, drawn } = fake();
  const print = createPrint(/** @type {any} */ (renderer));
  const [scene, camera] = [new Scene(), new PerspectiveCamera()];
  camera.layers.enableAll();
  const all = camera.layers.mask;

  print.draw({ scene, camera, still: null });
  assert.deepEqual([drawn.length, drawn[0].layers, renderer.copies], [1, all, 0], 'while it comes, everything');

  drawn.length = 0;
  print.draw({ scene, camera, still: 'reef 1' });
  print.draw({ scene, camera, still: 'reef 1' });
  assert.equal(renderer.copies, 1, 'copied once');
  const mine = drawn.filter((each) => each.scene === scene);
  assert.deepEqual(mine.map((each) => each.layers), [only(LAYER.painted), only(LAYER.moving), only(LAYER.moving)]);
  // Nothing wipes the copy that was just laid down.
  assert.ok(mine.slice(1).every((each) => each.clears === false));
  assert.deepEqual([camera.layers.mask, renderer.autoClear], [all, true]);

  print.draw({ scene, camera, still: 'reef 2' });
  print.reset();
  print.draw({ scene, camera, still: 'reef 2' });
  assert.equal(renderer.copies, 3, 'again after a change, and after another size');

  // The tide pool says nothing about standing still: it is drawn as it is.
  drawn.length = 0;
  print.draw({ scene, camera });
  assert.equal(drawn.length, 1);
  print.dispose();
});

/** The mesh of an animal in the scene, and where its middle is. */
function middles(scene) {
  scene.updateMatrixWorld(true);
  const found = [];
  scene.traverse((node) => {
    if (node.name !== 'animal' || !node.parent.parent.visible) return;
    node.skeleton.update();
    node.computeBoundingBox();
    const middle = new Box3().copy(node.boundingBox).applyMatrix4(node.matrixWorld).getCenter(new Vector3());
    if (middle.x > -100) found.push(middle);
  });
  return found;
}

test('a guest comes in from off the screen, and the still picture is named only when all has grown', () => {
  for (const guest of ['turtle', 'crab']) {
    const content = createStageScene();
    content.resize(343, 260);
    content.showPip('reef', [guest]);
    assert.equal(content.still, null, 'nothing is painted yet');
    let first = null;
    for (let n = 0; n < 900 && !first; n++) {
      content.update(DT);
      [first] = middles(content.scene).filter((at) => Math.abs(at.x) > 0.1 || at.y > 0.1);
    }
    for (let n = 0; n < 900 && !content.settled; n++) content.update(DT);
    const [last] = middles(content.scene);
    const way = first.distanceTo(last);
    assert.ok(way > 1.5, `${guest} set out ${way.toFixed(1)} from its place`);
    if (guest === 'turtle') assert.ok(first.x < -343 / 2 / 87, 'from off the side of the room');
    const still = content.still;
    assert.ok(still, 'all stands still');
    content.update(DT);
    assert.equal(content.still, still, 'and stays the same picture while they move');
    content.resize(375, 300);
    assert.notEqual(content.still, still, 'another canvas, another picture');
    content.leave();
    assert.equal(content.still, null);
    content.dispose();
  }
});
