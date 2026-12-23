/**
 * A hole of a piece has to lie on its picture. A bent piece says where it goes with `body`; without
 * it the piece is drawn straight from its first hole to its last, and a hole off that line floats
 * beside it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { distance, atStart, HALF } from '../../src/core/shape.js';
import { LEVELS } from '../../src/levels/index.js';

test('every hole of every piece of a live level lies on that piece', () => {
  for (const level of LEVELS) {
    for (const piece of level.pieces) {
      for (const hole of piece.holes) {
        const off = distance(hole, piece, atStart(piece));
        assert.ok(off < -HALF / 2, `level ${level.id}: hole ${JSON.stringify(hole)} lies beside its piece`);
      }
    }
  }
});
