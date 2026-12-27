/** The hurry of a waiting finger and the party at the end, on the real board. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../src/levels/index.js';
import { frames, open, run } from './stage.mjs';

const level = LEVELS[2];
const places = (board) => JSON.stringify(board.picture.stars.map((star) => [star.x.toFixed(2), star.y.toFixed(2)]));

test('a turn that is hurried is over in half a second, with everybody in the same place', () => {
  const slow = open(level);
  slow.board.play(slow.session.play(level.plan[0]));
  run(slow.board);

  const quick = open(level);
  let over = false;
  quick.board.play(quick.session.play(level.plan[0])).then(() => { over = true; });
  quick.board.hurry();
  assert.equal(quick.board.hurrying, true);
  frames(quick.board, 32);
  assert.equal(quick.board.hurrying, false, 'the turn is over, and so is the hurry');
  run(quick.board);
  assert.equal(places(quick.board), places(slow.board));
  return Promise.resolve().then(() => assert.equal(over, true));
});

test('the party bursts stars and leans in; calm motion has neither', () => {
  for (const calm of [false, true]) {
    const at = open(level, { calm });
    const burst = at.engine.scene.getObjectByName('burst');
    at.board.party();
    frames(at.board, 40);
    assert.equal(burst.visible, !calm);
    assert.equal(at.engine.camera.zoom > 1.05, !calm);
    at.board.dispose();
  }
});

test('the camera comes back out when the card asks for room', () => {
  const at = open(level);
  at.board.party();
  frames(at.board, 40);
  at.board.setInsets({ top: 0, right: 0, bottom: 200, left: 0 });
  frames(at.board, 40);
  assert.equal(at.engine.camera.zoom, 1);
});
