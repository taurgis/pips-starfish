/** Fingers on the board: what is under one, lifting, carrying to a hole, letting go, refusing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST } from '../../../docs/reference/rules/levels.mjs';
import { frames, open, run } from './stage.mjs';

const SCREENS = [{ width: 375, height: 667 }, { width: 320, height: 568 }, { width: 667, height: 375 }, { width: 1024, height: 768 }];
const star = (board, i) => /** @type {any} */ (board).picture.stars[i];

test('a finger counts for the nearest starfish or hole, on every screen', () => {
  for (const size of SCREENS) {
    for (const level of FIRST) {
      const { board, session } = open(level, { size });
      level.holes.forEach((_, hole) => {
        const want = session.state.stars.includes(hole) ? { star: hole } : { hole };
        const spot = board.screenOf(want);
        // Beside the middle too: a finger never has to aim.
        for (const [dx, dy] of [[0, 0], [14, 0], [0, -14], [-10, 10]]) {
          assert.deepEqual(board.at(spot.x + dx, spot.y + dy), want, `${level.id} at ${size.width}, hole ${hole}`);
        }
      });
      const pip = board.screenOf('pip');
      assert.equal(board.at(pip.x, pip.y), 'pip', `${level.id} at ${size.width}`);
      assert.equal(board.at(-500, -500), null);
      board.dispose();
    }
  }
});

test('a lifted starfish follows the finger, leans to an open hole and goes back', () => {
  const level = FIRST[0];
  const { board, session } = open(level);
  const hole = session.state.stars[0];
  const { open: free } = session;
  board.lift(hole, free);
  frames(board, 30);
  assert.ok(star(board, 0).lift > 0.9, 'she is up');
  const to = board.screenOf({ hole: free[0] });
  let over = null;
  for (let i = 0; i < 40; i += 1) {
    over = board.carry(to.x + 8, to.y + 6);
    board.update(1 / 60);
  }
  assert.equal(over, free[0]);
  const [x, y] = level.holes[free[0]];
  assert.ok(Math.hypot(star(board, 0).x - x, star(board, 0).y - y) < 0.5, 'near the hole');
  const nowhere = board.screenOf('pip');
  assert.equal(board.carry(nowhere.x, nowhere.y), null);
  board.drop();
  run(board);
  const [hx, hy] = level.holes[hole];
  assert.ok(Math.hypot(star(board, 0).x - hx, star(board, 0).y - hy) < 1e-6, 'back where she was');
  assert.equal(star(board, 0).lift, 0);
  board.dispose();
});

test('what cannot move shakes and ends where it was, also in calm motion', () => {
  for (const calm of [false, true]) {
    const level = FIRST[1];
    const { board, session } = open(level, { calm });
    const before = JSON.stringify(/** @type {any} */ (board).picture.pieces.map((piece) => piece.pose));
    board.refuse({ piece: 0 });
    board.refuse({ star: session.state.stars[0] });
    frames(board, 1);
    assert.ok(board.lively, 'something answers');
    run(board);
    const after = /** @type {any} */ (board).picture.pieces.map((piece) => piece.pose);
    after.flat().forEach((value, i) => assert.ok(Math.abs(value - JSON.parse(before).flat()[i]) < 0.15, 'it is back'));
    board.dispose();
  }
});

test('the three steps of help show, and end', () => {
  const { board, session } = open(FIRST[0]);
  for (const step of [1, 2]) {
    const help = session.help();
    if (!('step' in help)) continue;
    board.help(help);
    frames(board, 2);
    const { picture } = /** @type {any} */ (board);
    if (help.step === 1) assert.notEqual(picture.glow, null, `step ${step}: a piece lights up`);
    if (help.step === 2) assert.notEqual(picture.halo, null, `step ${step}: a ring shows the place`);
    board.help(null);
    frames(board, 2);
    assert.equal(picture.glow, null);
    assert.equal(picture.halo, null);
  }
  board.dispose();
});
