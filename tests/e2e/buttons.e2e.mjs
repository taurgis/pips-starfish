/**
 * The buttons over the board in the built game: they are named, a finger goes
 * through them, and a screen reader's double tap moves once. Solving with them
 * is in `keys-*.e2e.mjs`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { key, serveGame, shot } from './game.mjs';
import { into, rest } from './keys.mjs';

const game = serveGame();

test('the buttons are named, a finger goes through them, and a double tap moves once', { timeout: 600_000 }, async () => {
  const { context, page, problems } = await into(game, 1);
  const [group, first] = [page.locator('.board-buttons'), page.locator('.board-button').first()];
  assert.equal(await group.getAttribute('aria-label'), 'Speelbord');
  assert.match(await first.getAttribute('aria-label'), /^Rij 2, plek 1: zeester met hout$/);
  const box = await first.boundingBox();
  assert.ok(box.width >= 48 && box.height >= 48);
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const under = () => page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, at);
  assert.equal(await under(), 'scene', 'a finger lands on the board');

  const { from, to } = LEVELS[0].plan[0];
  const button = (hole) => page.evaluate((target) => {
    const spot = window.__pip.screenOf({ hole: target });
    return [...document.querySelectorAll('.board-button')].findIndex((node) => {
      const own = node.getBoundingClientRect();
      return Math.hypot(own.x + own.width / 2 - spot.x, own.y + own.height / 2 - spot.y) < 6;
    });
  }, hole);
  const lifted = page.locator('.board-button[aria-label$="opgetild"]');
  // What a screen reader may send for one double tap: the click and the touch, at one moment. Twice
  // the same starfish would lift her and put her back. A slow runner may need longer between two
  // calls of a test, so the clock stands still for the pair.
  const spot = await page.evaluate((hole) => window.__pip.screenOf({ star: hole }), from);
  const star = page.locator('.board-button').nth(await button(from));
  await page.evaluate(() => {
    const now = performance.now();
    performance.now = () => now;
  });
  await star.evaluate((node) => node.click());
  await page.touchscreen.tap(spot.x, spot.y);
  await page.evaluate(() => { delete performance.now; });
  await rest(page);
  assert.equal(await lifted.count(), 1, 'one lift, and not put back again');
  assert.match(await page.locator('.board-status').textContent(), /^Opgetild\. Vrije gaten: \d+$/);

  // And what happened after a move is said, to somebody who pressed a button.
  await page.locator('.board-button').nth(await button(to)).focus();
  await shot(page, 'board-button');
  await page.keyboard.press('Enter');
  await rest(page);
  assert.equal(await page.locator('.board-status').textContent(), 'Verplaatst');
  for (const what of [{ star: LEVELS[0].plan[1].from }, { hole: LEVELS[0].plan[1].to }]) {
    await rest(page);
    const hole = what.star ?? what.hole;
    await page.locator('.board-button').nth(await button(hole)).press('Enter');
  }
  await page.waitForSelector('.play-card', { timeout: 90_000 });
  assert.equal(await page.locator('.board-status').textContent(), 'Weg: hout');
  assert.equal(await page.locator(key('next')).count(), 1);
  assert.deepEqual(problems, []);
  await context.close();
});
