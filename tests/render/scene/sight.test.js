/**
 * Every starfish is seen in the middle of the hole that she is in, and so is every ring round an
 * open one, though she and it are drawn well before the wall (`render/figures/sight.js`).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { samePlace, where } from '../../../src/core/shape.js';
import { LEVELS } from '../../../src/levels/index.js';
import { pieceDepth, THICK } from '../../../src/render/figures/layout.js';
import { faceAt, inSight } from '../../../src/render/figures/sight.js';
import { PER_STAR } from '../../../src/render/figures/star-bones.js';
import { open, PHONE, run } from './stage.mjs';

const TABLET = { width: 1024, height: 768 };
/** How far off the middle may be on the screen, in CSS pixels. */
const CLOSE = 0.5;

/** Where a point of the world is on the screen. */
function onScreen(camera, size, x, y, z) {
  camera.updateMatrixWorld(true);
  const at = new Vector3(x, y, z).project(camera);
  return [(at.x * size.width) / 2, (at.y * size.height) / 2];
}

const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The front of the highest piece with a hole on this hole of the wall, else the wall. */
function faceOf(level, state, hole) {
  let face = 0;
  state.pieces.forEach((pose, i) => {
    if (pose && level.pieces[i].holes.some((h) => samePlace(where(level.pieces[i], pose, h), level.holes[hole]))) {
      face = pieceDepth(i) + THICK;
    }
  });
  return face;
}

function starsSeen({ engine, session, level }, size, note) {
  let bodies = null;
  engine.scene.traverse((node) => { if (node.name === 'star bodies') bodies = node; });
  session.state.stars.forEach((hole, i) => {
    const head = bodies.skeleton.bones[i * PER_STAR].position;
    const star = onScreen(engine.camera, size, head.x, head.y, head.z);
    const middle = onScreen(engine.camera, size, ...level.holes[hole], faceOf(level, session.state, hole));
    assert.ok(apart(star, middle) < CLOSE, `${note}: starfish ${i} is seen ${apart(star, middle).toFixed(1)} px off hole ${hole}`);
  });
}

test('a starfish at rest is seen in the middle of her hole, on a phone and on a tablet', () => {
  for (const level of LEVELS.filter((each) => each.id % 10 === 1)) {
    for (const size of [PHONE, TABLET]) {
      const at = open(level, { calm: true, size });
      at.board.update(1 / 60);
      starsSeen(at, size, `level ${level.id} at ${size.width}`);
      const turn = at.session.play(level.plan[0]);
      at.board.play(turn);
      run(at.board);
      starsSeen(at, size, `level ${level.id} at ${size.width}, after a move`);
      at.board.dispose();
    }
  }
});

test('the ring round an open hole is seen round that hole', () => {
  const level = LEVELS[0];
  const at = open(level, { calm: true, size: TABLET });
  const free = level.holes.map((_, hole) => hole).filter((hole) => !level.stars.includes(hole) && !faceOf(level, at.session.state, hole));
  assert.ok(free.length > 0);
  at.board.lift(level.stars[0], free);
  at.board.update(1 / 60);
  let marks = null;
  at.engine.scene.traverse((node) => { if (node.name === 'mark squares') marks = node; });
  const matrix = new Matrix4();
  const spot = new Vector3();
  const rings = Array.from({ length: marks.count }, (_, i) => {
    marks.getMatrixAt(i, matrix);
    spot.setFromMatrixPosition(matrix);
    return onScreen(at.engine.camera, TABLET, spot.x, spot.y, spot.z);
  });
  for (const hole of free) {
    const middle = onScreen(at.engine.camera, TABLET, ...level.holes[hole], 0);
    assert.ok(rings.some((ring) => apart(ring, middle) < CLOSE), `no ring round hole ${hole}`);
  }
  at.board.dispose();
});

test('what shows at a place is the highest piece there, and it fades out past the edge', () => {
  const pieces = [{ kind: 'wood', holes: [[0, 0], [1, 0]] }, { kind: 'wood', holes: [[0, 0], [0, 1]] }];
  const shown = [{ there: true, pose: [0, 0, 0] }, { there: true, pose: [0, 0, 0] }];
  assert.equal(faceAt(pieces, shown, 0, 0), pieceDepth(1) + THICK);
  assert.equal(faceAt(pieces, shown, 1, 0), pieceDepth(0) + THICK);
  assert.equal(faceAt(pieces, shown, 2, 2), 0);
  const edge = faceAt(pieces, shown, 1.44, 0);
  assert.ok(edge > 0 && edge < pieceDepth(0) + THICK);
  shown[1].there = false;
  assert.equal(faceAt(pieces, shown, 0, 0), pieceDepth(0) + THICK);
});

test('without a camera everything is drawn where it is said to be', () => {
  assert.deepEqual(inSight(null, 2, 3, 0.5), [2, 3]);
  // From ten units away, what is halfway is drawn halfway to the middle.
  assert.deepEqual(inSight({ x: 1, y: 1, z: 10 }, 3, -1, 5), [2, 0]);
});
