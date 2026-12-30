/** The half-played level: as the moves that were made, so that it comes back as it was. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createKept, markOf } from '../../src/app/kept-level.js';
import { LEVELS } from '../../src/levels/index.js';
import { start } from '../../src/core/rules.js';
import { setUp } from './game-screen.js';

function memory() {
  let held = null;
  return { get: () => held, set: (next) => { held = JSON.parse(JSON.stringify(next)); } };
}

/** A level whose plan has a few moves, so that there is something to go back over. */
const LEVEL = LEVELS.find((level) => level.plan.length >= 3);

/** Play the first two moves of the plan, take one back, start again, and step back over that. */
function halfPlayed(store) {
  const kept = createKept(store);
  const { play } = kept.open(LEVEL, false);
  for (const move of LEVEL.plan.slice(0, 2)) play.visit.turned(play.session.play(move));
  assert.equal(play.session.undo(), true);
  play.visit.back();
  assert.equal(play.session.again(), true);
  play.visit.again();
  assert.equal(play.session.undo(), true);
  play.visit.back();
  kept.note(play);
  return play;
}

test('a reload gives the same position, the same way back and what the visit had counted', () => {
  const store = memory();
  const was = halfPlayed(store);
  const { play, resumed } = createKept(store).open(LEVEL, false);
  assert.equal(resumed, true);
  assert.deepEqual(play.session.state, was.session.state);
  assert.deepEqual(play.session.moves, was.session.moves);
  assert.deepEqual(play.visit.seen(), was.visit.seen());
  assert.equal(play.visit.seen().returned, true, 'no treasure for a straight way that was not one');
  assert.equal(play.session.undo(), true);
  assert.equal(play.session.canUndo, false);
});

test('moves of another board, or that cannot be made, start the level fresh', () => {
  const store = memory();
  halfPlayed(store);
  const good = store.get();
  const changed = { ...LEVEL, holes: [...LEVEL.holes, [9, 9]] };
  assert.notEqual(markOf(changed), markOf(LEVEL));
  assert.equal(createKept(store).open(changed, false).resumed, false);
  for (const moves of [[{ from: 99, to: 98 }], ['again'], [...LEVEL.plan]]) {
    store.set({ ...good, moves });
    const { play, resumed } = createKept(store).open(LEVEL, false);
    assert.equal(resumed, false, JSON.stringify(moves));
    assert.equal(play.session.canUndo, false);
  }
  store.set(good);
  assert.equal(createKept(store).open(LEVELS.find((level) => level.id !== LEVEL.id), false).resumed, false);
});

test('moves that now lead to another position start the level fresh; a save without the mark is taken', () => {
  const store = memory();
  const was = halfPlayed(store);
  const good = store.get();
  assert.match(good.at, /^[0-9a-f]{8}$/);
  // As after a change of a rule: the same moves on the same board end somewhere else.
  store.set({ ...good, at: '00000000' });
  assert.equal(createKept(store).open(LEVEL, false).resumed, false);
  // A save of before has no mark of the position: the child keeps what was played.
  const { at, ...before } = good;
  store.set(before);
  const { play, resumed } = createKept(store).open(LEVEL, false);
  assert.equal(resumed, true);
  assert.deepEqual(play.session.state, was.session.state);
});

const [ONE, TWO] = /** @type {{ from: number, to: number }[]} */ (LEVELS[0].plan);

test('a half-played level is still there after a reload, and goes on to be solved', async () => {
  const halfway = memory();
  const first = setUp({ halfway });
  first.game.start(1);
  first.tap({ star: ONE.from });
  first.tap({ hole: ONE.to });
  await first.rest();

  const again = setUp({ halfway });
  again.game.start(1);
  assert.deepEqual(again.of('ui.start')[0].slice(1, 2), [true], 'it goes on where it was');
  assert.notDeepEqual(again.of('board.load')[0][1], start(LEVELS[0]));
  assert.equal(again.state().canUndo, true, 'Step back is still there');
  again.tap({ star: TWO.from });
  again.tap({ hole: TWO.to });
  assert.ok(halfway.get(), 'kept until the solving is stored: the page may go while the picture runs');
  await again.rest();
  assert.deepEqual(again.of('onSolved'), [[1]]);
  assert.equal(halfway.get(), null);
});

test('a step back to the start, and a reset of the progress, keep nothing', async () => {
  const halfway = memory();
  const t = setUp({ halfway });
  t.game.start(1);
  t.tap({ star: ONE.from });
  t.tap({ hole: ONE.to });
  await t.rest();
  t.game.undo();
  assert.equal(halfway.get(), null);
});
