/** The lamp on a board without a screen: where it hangs, how it flares, goes out and leaves its mark. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { HANG } from '../../../../src/core/ideas/lamp.js';
import { lamp } from '../../../../src/render/scene/ideas/lamp.js';
import { frames, open, run } from '../stage.mjs';
import { withinBudget } from './budget.mjs';

const LEVEL = /** @type {any} */ ({
  id: 61, place: 'kelp',
  holes: [[-1, 1.5], [1, 1.5], [-1, -1], [0, -1], [2, -1]],
  stars: [0, 1, 2, 3],
  pieces: [
    { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    { kind: 'iron', holes: [[-1, -1], [0, -1]] },
  ],
  lamp: 0, window: [-1.2, 0.2, 0.8], animal: 'seahorse',
});
const WIN = [{ from: 2, to: 4 }, { from: 3, to: 2 }];
const LOSE = [{ from: 0, to: 4 }, { from: 1, to: 0 }];
const SIDEWAYS = { width: 667, height: 375 };

function parts(engine) {
  const all = engine.scene.getObjectByName('lamp');
  const find = (name) => all.getObjectByName(name);
  return { hung: find('lamp body').parent, fire: find('lamp flame'), glow: find('lamp glow'), mark: find('lamp mark') };
}

function play(at, moves, heard = []) {
  for (const move of moves) {
    at.board.play(at.session.play(move), (cue) => heard.push(cue));
    run(at.board);
  }
  frames(at.board, 90);
  return heard;
}

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`the others go, ${name}: it flares and is heard`, () => {
    const at = open(LEVEL, size ? { size } : {});
    frames(at.board, 10);
    const { hung, fire, glow, mark } = parts(at.engine);
    // Its middle hangs under the piece, between two holes.
    assert.ok(Math.abs(Math.abs(hung.position.x) - 0.5) < 1e-6 && Math.abs(hung.position.y - HANG - (1.5 - HANG)) < 1e-6);
    const small = glow.scale.x;
    const heard = play(at, WIN);
    assert.equal(at.session.solved, true);
    assert.ok(fire.visible && hung.visible && !mark.visible);
    assert.ok(glow.scale.x > small * 1.5, `${glow.scale.x}`);
    assert.ok(heard.includes('shine') && !heard.includes('douse'));
    at.board.dispose();
  });
}

test('its piece leaves: it goes along, out, and a ring marks where it hung until a step back', () => {
  const at = open(LEVEL);
  frames(at.board, 10);
  const { hung, fire, mark } = parts(at.engine);
  at.board.play(at.session.play(LOSE[0]));
  run(at.board);
  assert.ok(fire.visible && !mark.visible, 'it swings with its piece and burns on');
  const hungAt = hung.position.clone();
  const heard = play(at, [LOSE[1]]);
  assert.ok(heard.includes('douse') && !heard.includes('shine'));
  assert.ok(!hung.visible && !fire.visible && mark.visible);
  assert.ok(Math.abs(mark.position.x - hungAt.x) < 0.05 && Math.abs(mark.position.y - (hungAt.y - HANG)) < 0.05);
  at.session.undo();
  at.board.show(at.session.state);
  frames(at.board, 90);
  assert.ok(hung.visible && fire.visible && !mark.visible);
  at.board.dispose();
});

test('a move cut short ends the same way', () => {
  const at = open(LEVEL);
  for (const move of LOSE) {
    at.board.play(at.session.play(move));
    at.board.finish();
    frames(at.board, 2);
  }
  frames(at.board, 300);
  const { hung, fire, mark } = parts(at.engine);
  assert.ok(!hung.visible && !fire.visible && mark.visible);
  at.board.dispose();
});

test('in calm motion nothing flickers, sways or pulses', () => {
  const at = open(LEVEL, { calm: true });
  frames(at.board, 20);
  const { hung, fire, glow, mark } = parts(at.engine);
  const pose = () => [hung.rotation.z, fire.scale.y, glow.scale.x, mark.scale.x];
  const then = pose();
  frames(at.board, 37);
  assert.deepEqual(pose(), then);
  play(at, LOSE);
  const lost = pose();
  frames(at.board, 23);
  assert.deepEqual(pose(), lost);
  at.board.dispose();
});

test('it can be made before the level is there', () => {
  const compiled = [];
  for (const step of lamp.steps('balanced', (object) => [() => compiled.push(object.name)])) step();
  assert.deepEqual(compiled, ['lamp']);
});

test('the fullest draft with a lamp stays within budget', (t) => {
  withinBudget((level) => level.lamp !== undefined, (name) => name === 'lamp', (text) => t.diagnostic(text));
});
