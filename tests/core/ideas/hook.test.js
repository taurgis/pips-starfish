// Hooks and wheels against the sketch rules of the level research, on 1,000 boards that nobody drew.
// They have no rule of their own: the rules of the game read the body of a piece.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawPieces } from '../../../tools/levels/boards.js';
import { dress } from '../../../tools/levels/dress.js';
import { rng } from '../../../tools/levels/rng.js';
import { compare } from './sketch.mjs';

/** A random board with a hook or a wheel among its pieces, with or without the moon.
 *  @yields {import("../../../src/contracts.js").Level} */
function* boards() {
  for (let seed = 1; ; seed += 1) {
    const R = rng(seed);
    const pieces = drawPieces(2 + Math.floor(R() * 2), R);
    if (!pieces) continue;
    const level = dress(pieces, { id: 31, role: 'use', ideas: R() < 0.5 ? ['hook'] : ['moon', 'hook'], turn: seed }, R);
    if (!level) continue;
    // Both kinds of both shapes: the finder itself draws iron hooks and wooden wheels.
    const kind = () => (R() < 0.5 ? 'wood' : 'iron');
    yield { ...level, pieces: level.pieces.map((piece) => (piece.body ? { ...piece, kind: kind() } : piece)) };
  }
}

test('1,000 boards with a hook or a wheel give the answers of the sketch rules', () => {
  const next = boards();
  const shapes = { 1: 0, 3: 0 };
  let positions = 0;
  for (let count = 1; count <= 1000; count += 1) {
    const level = next.next().value;
    for (const piece of level.pieces) if (piece.body) shapes[piece.body.line.length] += 1;
    positions += compare(level, `board ${count}`, process.env.CI || process.env.PIP_ALL ? 600 : 120);
  }
  assert.ok(positions > 10_000, `${positions} positions`);
  assert.ok(shapes[1] > 200 && shapes[3] > 400, `${shapes[1]} wheels, ${shapes[3]} hooks`);
});
