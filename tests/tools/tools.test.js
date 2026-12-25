/** The drafts, the written form, the pictures and the two searches. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { IDEAS } from '../../src/core/ideas/index.js';
import { analyse, play } from '../../tools/levels/analyse.js';
import { loadDrafts } from '../../tools/levels/drafts.js';
import { askFor, find } from '../../tools/levels/find.js';
import { formatFile } from '../../tools/levels/format.js';
import { listOf, ROOT } from '../../tools/levels/load.js';
import { outputDir } from '../../tools/levels/output.js';
import { sheetOf, stepsOf } from '../../tools/levels/picture.js';
import { TOOL_IDEAS, toolIdeasOf } from '../../tools/levels/ideas/index.js';
import { PLAIN as FIRST } from '../helpers/plain-levels.mjs';

const folder = mkdtempSync(join(tmpdir(), 'starfish-levels-test-'));
test.after(() => rmSync(folder, { recursive: true, force: true }));

test('the 200 drafts are read, and their plans win where the game has the rules', () => {
  const { levels } = loadDrafts();
  assert.deepEqual(levels.map((level) => level.id), Array.from({ length: 200 }, (_, i) => i + 1));
  const rules = new Set(['moon', ...IDEAS.map((idea) => idea.name)]);
  const playable = levels.filter((level) => !level.pieces.some((piece) => piece.body || piece.kind === 'float')
    && !level.anemones && toolIdeasOf(level).every((idea) => rules.has(idea.name)));
  assert.ok(playable.length >= 40, `only ${playable.length}`);
  const lost = playable.filter((level) => !play(level, level.plan).turns.at(-1)?.won);
  assert.deepEqual(lost.map((level) => level.id), []);
});

test('a written level reads back as it was', async () => {
  const file = join(folder, 'levels.mjs');
  writeFileSync(file, formatFile(FIRST, ['the first one']));
  assert.deepEqual(await listOf(file), FIRST);
});

test('a picture holds every step, and the bare one the start alone', () => {
  const steps = stepsOf(FIRST[3]);
  for (const words of ['after 1: 0&gt;2', 'after 2: moon', 'after 3: 1&gt;0']) assert.ok(steps.includes(words.replaceAll('&gt;', '>')), words);
  assert.ok(steps.includes('puffer'));
  assert.ok(!stepsOf(FIRST[3], { bare: true }).includes('after 1'));
  assert.ok(sheetOf(FIRST).includes('10 · part 1 · reef · feast'));
  assert.ok(!sheetOf(FIRST, { bare: true }).includes('0>2'));
});

test('pictures and finds stay out of the repository', () => {
  assert.throws(() => outputDir(join(ROOT, 'docs')), /outside/);
  assert.equal(outputDir(folder), folder);
});

const limits = { count: 3, boards: 2000, seconds: 60, others: [] };

test('find fills a place, and the same seed gives the same answer', async () => {
  const ask = () => askFor(11, { ideas: ['sleeper'], seed: 4 });
  const one = await find(ask(), limits);
  const two = await find(ask(), limits);
  assert.equal(one.candidates.length, 3);
  assert.deepEqual(two.candidates.map((c) => c.level), one.candidates.map((c) => c.level));
  for (const { level } of one.candidates) {
    assert.equal(level.asleep.length, 1);
    assert.ok(level.guard, 'somebody keeps the animal in');
    assert.deepEqual(analyse(level).failures, []);
  }
});

test('around keeps the pieces that were drawn', async () => {
  const pieces = [{ holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] }, { holes: [[0, 0.5], [0, -0.5], [0, -1.5]] }];
  const found = await find(askFor(11, { ideas: ['sleeper'], drawing: { pieces } }), limits);
  assert.ok(found.candidates.length);
  for (const { level } of found.candidates) {
    // The guard's piece over the porthole comes on top of the drawing.
    const drawn = level.pieces.filter((_, i) => i !== level.guard?.piece);
    assert.deepEqual(drawn.map((piece) => piece.holes), pieces.map((piece) => piece.holes));
  }
});

test('an idea that cannot be searched for yet says so', () => {
  // whichever still waits for its `put`; none when every idea has one
  const waiting = TOOL_IDEAS.find((idea) => !idea.put);
  if (waiting) assert.throws(() => askFor(21, { ideas: [waiting.name] }), new RegExp(`cannot put "${waiting.name}"`));
  assert.throws(() => askFor(21, { ideas: ['kite'] }), /no tool knows/);
});

test('the command line refuses an unknown command and a number that is none', () => {
  const run = (...args) => execFileSync(process.execPath, [join(ROOT, 'tools/levels.mjs'), ...args], { encoding: 'utf8', stdio: 'pipe' });
  assert.match(run('draft', '3'), /id: 3, place: 'reef'/);
  assert.throws(() => run('paint'), /unknown command/);
  assert.throws(() => run('draft', '201'), /not a level/);
});
