// src/core against docs/reference/rules: the same answer in every position.
import { test } from 'node:test';
import { EXAMPLES, FIRST } from '../../docs/reference/rules/levels.mjs';
import { board } from './boards.mjs';
import { compare } from './compare.mjs';

// All 2,000 boards take half a minute: CI runs them, `npm test` here a fifth unless PIP_ALL is set.
const BOARDS = process.env.CI || process.env.PIP_ALL ? 2000 : 400;

test('the levels of the reference', () => {
  for (const level of [...FIRST, ...EXAMPLES]) compare(level, level.id ?? level.example);
});

test(`${BOARDS} random boards without the sleeper, the current and the bubble`, () => {
  for (let seed = 1; seed <= BOARDS / 2; seed += 1) compare(board(seed, { ideas: false }), `board ${seed}`);
});

test(`${BOARDS} random boards with them`, () => {
  for (let seed = BOARDS / 2 + 1; seed <= BOARDS; seed += 1) compare(board(seed), `board ${seed}`);
});
