/** The cave and the deep sea leave Pip his spot, and the cave leaves the moon free. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { FLOOR, moonSpot, PIP_SPOT } from '../../../src/render/places/anchors.js';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';
import { createFit } from '../../../src/render/scene/fit.js';

/** Where the camera of the board stands on a screen of this size, with room for the buttons. */
function cameraAt(width, height) {
  const camera = { fov: 22, position: new Vector3(), lookAt() {} };
  camera.position.set = camera.position.set.bind(camera.position);
  const fit = createFit(/** @type {any} */ ({ camera, canvas: null, width, height }));
  fit.setInsets({ top: 64, right: 0, bottom: 96, left: 0 });
  return camera.position;
}

function points(object) {
  const found = [];
  object.updateMatrixWorld(true);
  object.traverse((mesh) => {
    if (!mesh.isMesh || mesh.userData.ink) return;
    const at = mesh.geometry.attributes.position;
    for (let i = 0; i < at.count; i++) found.push(new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
  });
  return found;
}

for (const name of /** @type {const} */ (['grotto', 'deep'])) {
  test(`${name}: nothing stands where Pip does`, () => {
    const scenery = placeFor(name).build('high');
    const near = points(scenery).filter(({ x, y, z }) => y > FLOOR + 0.25 && z > 0.3 && Math.hypot(x - PIP_SPOT[0], z - PIP_SPOT[2]) < 0.45);
    assert.equal(near.length, 0, `such as ${JSON.stringify(near[0])}`);
    freeScenery(scenery);
  });
}

test('the cave leaves the moon free, on a phone, a long phone and a screen on its side', () => {
  const scenery = placeFor('grotto').build('high');
  const all = points(scenery);
  for (const [width, height] of [[375, 667], [320, 568], [390, 844], [1024, 768], [667, 375]]) {
    const camera = cameraAt(width, height);
    const [mx, my, r] = moonSpot(width / height);
    // As seen on the plane of the board, where the moon is laid out.
    const over = all.filter((point) => {
      const k = camera.z / (camera.z - point.z);
      return Math.hypot(camera.x + (point.x - camera.x) * k - mx, camera.y + (point.y - camera.y) * k - my) < r;
    });
    assert.equal(over.length, 0, `${width}x${height}: such as ${JSON.stringify(over[0])}`);
  }
  freeScenery(scenery);
});
