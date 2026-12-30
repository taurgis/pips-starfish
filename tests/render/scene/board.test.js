/**
 * The board without a screen: what is drawn when a move has come to rest is what the state says,
 * also when a finger does not wait for it and when a movement breaks (package B1 in docs/plan.md).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES, FIRST } from '../../../docs/reference/rules/levels.mjs';
import { wrap } from '../../../src/core/shape.js';
import { LEVELS as CAMPAIGN } from '../../../src/levels/index.js';
import { moonSpot } from '../../../src/render/places/anchors.js';
import { frames, open, random, run } from './stage.mjs';
import { casesOf } from 'pips-engine/testing/part.mjs';

const LEVELS = casesOf(import.meta.url, [...FIRST, ...EXAMPLES], 4);
const name = (level) => level.id ?? level.example;

/**
 * @param {ReturnType<typeof open>} at
 * @param {{ sway?: number, gone?: boolean, note: string }} how `gone`: what left is out of sight too
 */
function same({ board, session, level }, { sway = 0.025, gone = true, note }) {
  const { state } = session;
  const { picture } = /** @type {any} */ (board);
  state.stars.forEach((hole, i) => {
    const star = picture.stars[i];
    const [x, y] = level.holes[hole];
    assert.ok(Math.hypot(star.x - x, star.y - y) < 1e-6, `${note}: starfish ${i} is at ${star.x},${star.y}, not in hole ${hole}`);
    assert.equal(star.asleep, state.asleep.includes(hole), `${note}: starfish ${i} asleep`);
  });
  state.pieces.forEach((pose, i) => {
    const shown = picture.pieces[i];
    if (!pose) {
      if (gone) assert.equal(shown.there, false, `${note}: piece ${i} is still drawn`);
      return;
    }
    assert.ok(shown.there, `${note}: piece ${i} is missing`);
    assert.ok(Math.abs(wrap(shown.pose[0] - pose[0])) <= sway, `${note}: piece ${i} turned ${shown.pose[0]}, not ${pose[0]}`);
    const off = Math.hypot(shown.pose[1] - pose[1], shown.pose[2] - pose[2]);
    assert.ok(off <= sway * 6 + 1e-6, `${note}: piece ${i} lies ${off} off`);
  });
}

test('every plan of the reference levels comes to rest where the state says', () => {
  for (const level of LEVELS) {
    const at = open(level);
    level.plan.forEach((move, step) => {
      const turn = at.session.play(move);
      assert.ok(turn, `${name(level)}: move ${step} is a move`);
      at.board.play(turn);
      run(at.board);
      same(at, { note: `${name(level)}, move ${step}` });
    });
    at.board.dispose();
  }
});

test('a finger that does not wait finds everything where the state says', () => {
  for (let seed = 1; seed <= 6; seed += 1) {
    const chance = random(seed * 991);
    for (const level of LEVELS) {
      const at = open(level);
      level.plan.forEach((move, step) => {
        const note = `${name(level)}, seed ${seed}, move ${step}`;
        const turn = at.session.play(move);
        at.board.play(turn);
        frames(at.board, Math.floor(chance() * 150));
        // What the game does when a finger lands while something moves: finish, then the tap.
        at.board.finish();
        same(at, { gone: false, note });
        at.session.state.stars.forEach((hole, i) => {
          const spot = at.board.screenOf({ star: hole });
          assert.deepEqual(at.board.at(spot.x, spot.y), { star: hole }, `${note}: starfish ${i} under the finger`);
        });
      });
      run(at.board);
      same(at, { note: `${name(level)}, seed ${seed}, at rest` });
      at.board.dispose();
    }
  }
});

test('a movement that breaks still ends in the right state', (t) => {
  const logged = t.mock.method(console, 'error', () => {});
  const level = FIRST[0];
  const spoils = [
    // Fails when it is made, and fails on its way.
    (turn) => ({ ...turn, swings: [{ piece: 9, about: 99, by: 1, hits: null }] }),
    (turn) => ({ ...turn, freed: [{ piece: 9, to: 'up' }] }),
  ];
  for (const spoil of spoils) {
    const at = open(level);
    for (const move of level.plan) {
      at.board.play(spoil(at.session.play(move)), () => { throw new Error('a sound that fails'); });
      run(at.board);
      same(at, { gone: false, note: 'broken' });
    }
    at.board.dispose();
  }
  assert.ok(logged.mock.callCount() > 0, 'nothing broke, so nothing was tested');
});

test('in calm motion nothing sways, and the board comes to rest', () => {
  for (const level of LEVELS) {
    const at = open(level, { calm: true });
    for (const move of level.plan) {
      at.board.play(at.session.play(move));
      run(at.board);
    }
    frames(at.board, 200);
    same(at, { sway: 1e-9, note: `${name(level)}, calm` });
    assert.equal(at.board.lively, false, `${name(level)} still moves`);
    at.board.dispose();
  }
});

test('the way out, watched or ended by a tap, then the feast and the next level', async () => {
  for (const calm of [false, true]) {
    for (const tap of [false, true]) {
      const at = open(LEVELS[3], { calm });
      for (const move of at.level.plan) at.board.play(at.session.play(move));
      const heard = [];
      let ended = false;
      const out = at.board.free((cue) => heard.push(cue)).then(() => { ended = true; });
      if (tap) {
        frames(at.board, 30);
        at.board.skip();
      } else run(at.board, 6);
      await Promise.resolve();
      frames(at.board, 2);
      await out;
      assert.ok(ended);
      if (!tap) assert.ok(heard.includes('out'), `${heard}`);
      at.board.party();
      frames(at.board, 30);
      const next = open(LEVELS[0], { calm });
      const arrived = next.board.arrive();
      const rested = next.board.rest();
      run(next.board);
      await Promise.all([arrived, rested]);
      at.board.dispose();
      next.board.dispose();
    }
  }
});

test('the moon in the sky can be tapped, in a level that has the moon', () => {
  const [plain, tidal] = [CAMPAIGN.find((level) => !level.moon), CAMPAIGN.find((level) => level.moon)];
  for (const [level, found] of [[plain, null], [tidal, 'moon']]) {
    const at = open(level);
    const [x, y] = moonSpot(at.engine.width / at.engine.height);
    const spot = at.board.screenOf('moon');
    assert.deepEqual(at.board.at(spot.x, spot.y), found, `level ${level.id}, the moon at ${x}, ${y}`);
    at.board.dispose();
  }
});

test('the animal behind the porthole is found under a finger, and waves', () => {
  for (const level of [CAMPAIGN[0], CAMPAIGN[3], CAMPAIGN[109]]) {
    const at = open(level);
    const middle = at.board.screenOf('friend');
    // Somewhere on the glass nothing that moves the level is near.
    const found = [];
    for (let dx = -40; dx <= 40; dx += 8) for (let dy = -40; dy <= 40; dy += 8) found.push(at.board.at(middle.x + dx, middle.y + dy));
    assert.ok(found.includes('friend'), name(level));
    run(at.board);
    at.board.greet();
    at.board.update(1 / 60);
    assert.equal(at.board.lively, true, `${name(level)} draws while it waves`);
    run(at.board);
    assert.equal(at.board.lively, false, `${name(level)} rests again`);
    at.board.dispose();
  }
});
