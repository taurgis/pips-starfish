/** The guard's piece is not the same in two levels after one another (docs/level-plan.md, rule 13). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';

/** How the piece of a guard looks: how it lies, how long it is, of what, and from which side. */
function look(level) {
  if (!level.guard) return null;
  const piece = level.pieces[level.guard.piece];
  const held = level.holes[level.guard.hole];
  const [a, b] = [piece.holes[0], piece.holes.at(-1)];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const steep = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
  const lie = steep > 90 ? 180 - steep : steep;
  const way = lie < 15 ? 'level' : lie > 75 ? 'upright' : 'slanted';
  const size = long > 2.6 ? 'long' : long < 2.1 ? 'short' : 'middle';
  const [x] = level.window;
  const side = held[0] < x - 0.3 ? 'left' : held[0] > x + 0.3 ? 'right' : 'middle';
  return [way, size, piece.kind, side].join(' ');
}

test('two levels after one another do not have the same guard piece', () => {
  const twice = LEVELS.slice(1).filter((level, i) => look(level) && look(level) === look(LEVELS[i])).map((level) => level.id);
  assert.deepEqual(twice, []);
});

test('the guard\'s piece is long and level in few of them', () => {
  const guards = LEVELS.filter((level) => level.guard);
  const flat = guards.filter((level) => look(level).startsWith('level long'));
  assert.ok(flat.length < guards.length / 4, `${flat.length} of ${guards.length}`);
});
