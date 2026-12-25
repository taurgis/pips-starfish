/** Where the bubble and the button over Pip go. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bubbleSpot, pipSpot, sideways } from '../../../src/ui/play/place.js';

const upright = { width: 375, height: 667, sides: false, leftHanded: false, tablet: false, under: 62, floor: 571, measure: () => 48 };

test('the bubble stands beside Pip, above the buttons', () => {
  const spot = bubbleSpot({ ...upright, pip: { x: 40, y: 480 } });
  assert.deepEqual(spot, { left: 80, right: null, top: 468, maxWidth: 287 });
});

test('without room beside him it stands under Home and the level', () => {
  const low = bubbleSpot({ ...upright, pip: { x: 40, y: 600 } });
  assert.deepEqual(low, { left: 8, right: 8, top: 70, maxWidth: 359, over: true });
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

test('a tablet on its side has its buttons at the sides, and the bubble beside Pip', () => {
  assert.equal(sideways(667, 375), true);
  assert.equal(sideways(1024, 698), true);
  assert.equal(sideways(1180, 820), true);
  assert.equal(sideways(768, 1024), false);
  assert.equal(sideways(375, 667), false);
  const spot = bubbleSpot({ ...upright, width: 1024, height: 768, sides: true, tablet: true, under: 0, pip: { x: 200, y: 640 } });
  assert.equal(spot.left, 260);
  assert.ok(spot.left + spot.maxWidth <= 1024 - 188, 'short of the column with the buttons');
});

test('on a phone on its side the button begins at his head, clear of the holes above him', () => {
  const at = { width: 568, height: 320, tablet: false };
  assert.deepEqual(pipSpot({ ...at, pip: { x: 193, y: 279 } }), { x: 193, y: 272 });
  assert.deepEqual(pipSpot({ ...at, pip: { x: 193, y: 250 } }), { x: 193, y: 250 });
});

test('a notch and a round corner push the bubble in', () => {
  const side = { ...upright, width: 874, height: 402, sides: true, pip: { x: 270, y: 320 }, under: 0, safe: { left: 62, right: 62, bottom: 21 } };
  const spot = bubbleSpot(side);
  assert.equal(spot.left, 62);
  assert.equal(spot.top, 402 - 21 - 48);
  assert.equal(bubbleSpot({ ...side, leftHanded: true }).right, 62);
});
