/** Where the bubble and the button over Pip go. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bubbleSpot, pipSpot } from '../../../src/ui/play/place.js';

const upright = { width: 375, height: 667, sides: false, leftHanded: false, tablet: false, under: 62, floor: 571, measure: () => 48 };

test('the bubble stands beside Pip, above the buttons', () => {
  const spot = bubbleSpot({ ...upright, pip: { x: 40, y: 480 } });
  assert.deepEqual(spot, { left: 80, right: null, top: 468, maxWidth: 287 });
});

test('without room beside him it stands under Home and the level', () => {
  const low = bubbleSpot({ ...upright, pip: { x: 40, y: 600 } });
  assert.deepEqual(low, { left: 8, right: 8, top: 70, maxWidth: 359 });
  assert.equal(bubbleSpot({ ...upright, pip: { x: 300, y: 480 } }).top, 70);
  assert.equal(bubbleSpot({ ...upright, pip: null }).top, 70);
});

test('on its side it takes the column without buttons', () => {
  const side = { ...upright, width: 667, height: 375, sides: true, pip: { x: 170, y: 300 }, under: 0 };
  assert.deepEqual(bubbleSpot(side), { left: 8, right: null, top: 319, maxWidth: 130 });
  assert.deepEqual(bubbleSpot({ ...side, leftHanded: true }), { left: null, right: 8, top: 319, maxWidth: 180 });
});

test('the button over Pip stays on the screen', () => {
  assert.deepEqual(pipSpot({ pip: { x: 100, y: 500 }, width: 375, height: 667, tablet: false }), { x: 100, y: 500 });
  assert.deepEqual(pipSpot({ pip: { x: 0, y: 900 }, width: 1024, height: 768, tablet: true }), { x: 52, y: 702 });
});
