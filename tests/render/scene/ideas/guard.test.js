/** The guard on a board without a screen: her cap, her "not yet", and the moment she may go. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { frames, open, run } from '../stage.mjs';

/** One plank to take off, and under it the guard's, which she holds in its middle. */
const LEVEL = {
  id: 1, place: 'reef', role: 'show', dots: 1, animal: 'octopus', window: [0, 1.2, 1],
  holes: [[-1.25, 1], [-1, -0.5], [1, -0.5], [-1, -2.5], [1, -2.5]], stars: [0, 1, 2],
  pieces: [
    { kind: 'wood', holes: [[-2.75, 1], [-1.25, 1], [0.25, 1]] },
    { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
  ],
  guard: { piece: 0, hole: 0 },
  plan: [{ from: 1, to: 3 }, { from: 2, to: 1 }, { from: 0, to: 2 }],
};

const cap = (engine) => engine.scene.getObjectByName('guard cap');

/** Plays a move and lets it run out. */
function step(at, move) {
  at.board.play(at.session.play(move));
  run(at.board);
  frames(at.board, 90);
}

test('she wears her cap until the last other piece has gone, and again after a step back', () => {
  const at = open(LEVEL);
  frames(at.board, 2);
  assert.ok(cap(at.engine).visible);
  const [star] = at.board.picture.stars;
  assert.ok(Math.hypot(cap(at.engine).position.x - star.x, cap(at.engine).position.y - star.y) < 0.05, 'on her head');
  step(at, LEVEL.plan[0]);
  assert.ok(cap(at.engine).visible, 'the other plank still hangs');
  step(at, LEVEL.plan[1]);
  assert.equal(cap(at.engine).visible, false);
  at.session.undo();
  at.board.show(at.session.state);
  run(at.board);
  assert.ok(cap(at.engine).visible);
  at.board.dispose();
});

test('when the last one leaves, the cap flies and she hops', () => {
  const at = open(LEVEL);
  step(at, LEVEL.plan[0]);
  at.board.play(at.session.play(LEVEL.plan[1]));
  let flew = 0;
  let hopped = 0;
  const home = LEVEL.holes[0];
  for (let i = 0; i < 300; i += 1) {
    frames(at.board, 1);
    const { visible, position } = cap(at.engine);
    if (visible) flew = Math.max(flew, position.y - home[1]);
    hopped = Math.max(hopped, at.board.picture.stars[0].lift);
  }
  assert.ok(flew > 0.2, `the cap went up ${flew}`);
  assert.ok(hopped > 0.4);
  assert.equal(cap(at.engine).visible, false);
  at.board.dispose();
});

test('a tap on her before her turn: she shakes her head and looks at what has to go first', () => {
  const at = open(LEVEL);
  frames(at.board, 90);
  at.board.refuse({ star: 0 });
  const sway = [];
  for (let i = 0; i < 40; i += 1) {
    frames(at.board, 1);
    const [star] = at.board.picture.stars;
    sway.push(star.x - LEVEL.holes[0][0]);
    assert.ok(star.look && star.look[1] < 0, 'at the plank below her');
  }
  assert.ok(Math.max(...sway) > 0.03 && Math.min(...sway) < -0.03, 'to both sides');
  frames(at.board, 60);
  assert.ok(Math.abs(at.board.picture.stars[0].x - LEVEL.holes[0][0]) < 1e-9, 'and she is back');
  at.board.dispose();
});

test('in calm motion she only looks, and the cap is simply gone', () => {
  const at = open(LEVEL);
  at.board.setCalm(true);
  frames(at.board, 30);
  at.board.refuse({ star: 0 });
  frames(at.board, 8);
  assert.equal(at.board.picture.stars[0].x, LEVEL.holes[0][0]);
  assert.ok(at.board.picture.stars[0].look);
  step(at, LEVEL.plan[0]);
  at.board.play(at.session.play(LEVEL.plan[1]));
  run(at.board);
  frames(at.board, 1);
  assert.equal(cap(at.engine).visible, false);
  assert.equal(at.board.picture.stars[0].lift, 0);
  at.board.dispose();
});
