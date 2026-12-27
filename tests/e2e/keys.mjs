/**
 * Solving the built game with Tab and Enter alone: one level of every idea,
 * shared out over the `keys-*.e2e.mjs` files so that no runner does them all.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, quiet, serveGame, PORTRAIT } from './game.mjs';

/** The first level of every idea: what it teaches is new there. */
const IDEAS = [...new Map(LEVELS.filter((level) => level.lesson).reverse().map((level) => [level.lesson.idea, level])).values()]
  .sort((a, b) => a.id - b.id);

const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);

/** On a fresh device into level `id`, as somebody who has solved all before it.
 *  @param {ReturnType<typeof serveGame>} game @param {number} id */
export async function into(game, id) {
  // The smallest picture to draw: what the keys can do does not depend on the size.
  const device = await game.open(PORTRAIT, { solved: upTo(id - 1), calm: true });
  await device.page.locator(key('play')).first().press('Enter');
  await arrived(device.page, id);
  // The buttons are looked at ten times a second.
  await device.page.waitForSelector('.board-button');
  return device;
}

/** Whether the focus is on the button that lies over this place. */
const focusedOn = (page, what) => page.evaluate((target) => {
  const node = document.activeElement;
  if (!node?.classList.contains('board-button')) return false;
  const box = node.getBoundingClientRect();
  const at = window.__pip.screenOf(target);
  return Math.hypot(box.x + box.width / 2 - at.x, box.y + box.height / 2 - at.y) < 6;
}, what);

/** The board is at rest, and the buttons have looked at it since. */
export async function rest(page) {
  await quiet(page);
  // They look every 0.1 s of the game's time, in which a slow frame counts for 0.1 s at most.
  await page.evaluate(() => new Promise((done) => {
    let frames = 0;
    const from = performance.now();
    const tick = () => (++frames >= 8 && performance.now() - from > 500 ? done(null) : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  }));
  await quiet(page);
}

/** Tab to the button over a place, and Enter. */
async function pressWithKeys(page, what) {
  await rest(page);
  for (let tabs = 0; tabs < 40; tabs++) {
    if (await focusedOn(page, what)) return page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
  }
  return assert.fail(`Tab does not reach ${JSON.stringify(what)}`);
}

async function solveWithKeys(page, level) {
  for (const move of level.plan) {
    if ('moon' in move) {
      await rest(page);
      await page.locator(key('moon')).press('Enter');
    } else if ('pop' in move) await pressWithKeys(page, { bubble: move.pop });
    else {
      await pressWithKeys(page, { star: move.from });
      await pressWithKeys(page, { hole: move.to });
    }
  }
}

/** One test for every `parts`th idea, from the `part`th on.
 *  @param {number} part @param {number} parts */
export function keysTest(part, parts) {
  const game = serveGame();
  test('every idea is solved with Tab and Enter alone', { timeout: 900_000 }, async () => {
    for (const level of IDEAS.filter((_, i) => i % parts === part)) {
      const { context, page, problems } = await into(game, level.id);
      await solveWithKeys(page, level).catch((error) => assert.fail(`level ${level.id} (${level.lesson.idea}): ${error.message}`));
      await page.waitForSelector('.play-card', { timeout: 90_000 })
        .catch(() => assert.fail(`level ${level.id} (${level.lesson.idea}) is not solved with the keys`));
      // No button stays over a solved board.
      await page.waitForSelector('.board-button', { state: 'detached' });
      assert.deepEqual(problems, []);
      await context.close();
    }
  });
}
