/**
 * Levels 1 to 10 from the first tap to the sea map, upright and on a phone on
 * its side: by tapping, one of them by dragging, stuck and a step back, Again,
 * the moon, Home, a reload, and taps as fast as a program can make them.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, PORTRAIT, quiet, serveGame, shot, solve, solved, tap } from './game.mjs';

const game = serveGame();
const SIDEWAYS = { width: 667, height: 375 };
const numbers = (to) => Array.from({ length: to }, (_, i) => i + 1);

const where = (page, what) => page.evaluate((target) => window.__pip.screenOf(target), what);
const move = async (page, { from, to }) => {
  await tap(page, { star: from });
  await tap(page, { hole: to });
  await quiet(page);
};

/** A finger that takes the starfish along. */
async function drag(page, { from, to }) {
  const start = await where(page, { star: from });
  const end = await where(page, { hole: to });
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 8 });
  await page.mouse.up();
  await quiet(page);
}

/** The card is up; on to the next level. */
async function next(page, id) {
  await page.click(key('next'));
  await arrived(page, id);
}

async function won(page, upTo) {
  await page.waitForSelector('.play-card');
  assert.deepEqual(await solved(page), numbers(upTo));
}

for (const [name, viewport] of [['upright', PORTRAIT], ['on its side', SIDEWAYS]]) {
  test(`ten levels, ${name}`, { timeout: 300_000 }, async () => {
    const { context, page, problems } = await game.open(viewport);
    await page.click(key('play'));
    await arrived(page, 1);
    await solve(page, LEVELS[0]);
    await won(page, 1);

    await next(page, 2);
    const [first, ...rest] = LEVELS[1].plan;
    await drag(page, first);
    await solve(page, { ...LEVELS[1], plan: rest });
    await won(page, 2);

    // Level 3 can get stuck: the way out is Step back.
    await next(page, 3);
    await move(page, LEVELS[2].plan[0]);
    await move(page, { from: 4, to: 0 });
    await page.waitForSelector(`${key('undo')}.is-glowing`);
    await shot(page, `stuck-${viewport.width}`);
    await page.click(key('undo'));
    await page.waitForSelector(`${key('undo')}.is-glowing`, { state: 'detached' });
    await solve(page, { ...LEVELS[2], plan: LEVELS[2].plan.slice(1) });
    await won(page, 3);

    await next(page, 4);
    await solve(page, LEVELS[3]);
    await won(page, 4);

    // Again puts everything back.
    await next(page, 5);
    await solve(page, { ...LEVELS[4], plan: LEVELS[4].plan.slice(0, 1) });
    await page.click(key('restart'));
    await quiet(page);
    await solve(page, LEVELS[4]);
    await won(page, 5);

    // Home, and after a reload the game goes on where the child was.
    await next(page, 6);
    await page.click(key('home'));
    await page.waitForSelector(key('play'));
    await page.reload();
    await page.waitForFunction(() => window.__pip);
    await page.click(key('play'));
    await arrived(page, 6);
    await solve(page, LEVELS[5]);
    await won(page, 6);

    for (const id of [7, 8, 9, 10]) {
      await next(page, id);
      await solve(page, LEVELS[id - 1]);
      await won(page, id);
    }
    // The sea map is where level 10 leads while there is no level 11.
    await page.click(key('next'));
    await page.waitForSelector(key('back'));
    assert.deepEqual(problems, []);
    await context.close();
  });
}

test('taps as fast as a program can make them are all answered', { timeout: 120_000 }, async () => {
  for (const id of [2, 6, 9, 10]) {
    const { context, page, problems } = await game.open(PORTRAIT, { solved: numbers(id - 1) });
    await page.click(key('play'));
    await arrived(page, id);
    const level = LEVELS[id - 1];
    // Where everything is, asked beforehand: nothing waits between two taps.
    const moves = [];
    for (const step of level.plan) {
      moves.push('moon' in step ? null : [await where(page, { hole: step.from }), await where(page, { hole: step.to })]);
    }
    for (const step of moves) {
      if (!step) await page.click(key('moon'));
      else for (const at of step) await page.touchscreen.tap(at.x, at.y);
    }
    await won(page, id);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('level 10, the fullest, stays within the budget in every quality', { timeout: 120_000 }, async () => {
  for (const [quality, calls, triangles] of [['high', 80, 200_000], ['balanced', 60, 100_000], ['saver', 40, 40_000]]) {
    const { context, page, problems } = await game.open(PORTRAIT, { solved: numbers(9), quality });
    await page.click(key('play'));
    await arrived(page, 10);
    await shot(page, `level-10-${quality}`);
    const drawn = await page.evaluate(() => window.__pip.drawn());
    console.log(`level 10, ${quality}: ${drawn.calls} draw calls, ${drawn.triangles} triangles`);
    assert.equal(drawn.quality, quality);
    assert.ok(drawn.calls <= calls && drawn.triangles <= triangles, JSON.stringify(drawn));
    assert.deepEqual(problems, []);
    await context.close();
  }
});
