/** The quality can be set before the board has a level: the app does so when it starts. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBoard } from '../../../src/render/scene/BoardScene.js';
import { fakeEngine } from './stage.mjs';

test('setting the quality before the first level breaks no part of the board', (t) => {
  const wrong = t.mock.method(console, 'error', () => {});
  const board = createBoard(/** @type {any} */ (fakeEngine('high')));
  board.setQuality('saver');
  assert.deepEqual(wrong.mock.calls.map((call) => call.arguments.join(' ')), []);
  board.dispose();
});
