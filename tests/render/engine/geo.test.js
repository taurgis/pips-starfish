/** What this game adds to the shapes of the engine: flat plates on the coarsest quality, wound outwards too. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { box, DETAIL } from '../../../src/render/engine/geo.js';

/** Six times the enclosed volume; negative when the triangles wind inwards. */
function volume(geometry) {
  const at = geometry.attributes.position;
  const index = geometry.index;
  const [a, b, c, cross] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  let sum = 0;
  for (let i = 0; i < index.count; i += 3) {
    a.fromBufferAttribute(at, index.getX(i));
    b.fromBufferAttribute(at, index.getX(i + 1));
    c.fromBufferAttribute(at, index.getX(i + 2));
    sum += a.dot(cross.copy(b).cross(c));
  }
  return sum;
}

test('on the lowest quality a plate stays flat, and a small box stays round', () => {
  const plate = box({ c: [0, 0, 0], size: [3, 0.6, 0.2], radius: 0.1, detail: DETAIL.saver }, '#ffffff');
  assert.equal(plate.index.count / 3, 12);
  assert.ok(volume(plate) > 0);
  const knob = box({ c: [0, 0, 0], size: [0.3, 0.3, 0.2], radius: 0.1, detail: DETAIL.saver }, '#ffffff');
  assert.ok(knob.index.count / 3 > 12);
});
