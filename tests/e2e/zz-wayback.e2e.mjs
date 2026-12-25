/**
 * A level that is still there after a reload, and taps that a child does not
 * make as neatly as a browser wants them. Chromium only.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, quiet, serveGame, tap, PORTRAIT, LANDSCAPE } from './game.mjs';

const game = serveGame();
const upto = (n) => Array.from({ length: n }, (_, i) => i + 1);
const MOBILE = { isMobile: true };

const middle = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

test('a half-played level is still there after a reload', { timeout: 180_000 }, async () => {
  const level = LEVELS[12];
  const { context, page, problems } = await game.open(PORTRAIT, { solved: upto(12) });
  await page.click(key('play'));
  await arrived(page, level.id);
  const first = level.plan[0];
  if ('moon' in first) await page.click(key('moon'));
  else if ('pop' in first) await tap(page, { bubble: first.pop });
  else {
    await tap(page, { star: first.from });
    await tap(page, { hole: first.to });
  }
  await quiet(page);

  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('play'));
  await arrived(page, level.id);
  assert.equal(await page.locator(key('undo')).isDisabled(), false, 'it goes on where it was');
  await page.click(key('undo'));
  await quiet(page);
  assert.equal(await page.locator(key('undo')).isDisabled(), true);
  assert.deepEqual(problems, []);
  await context.close();
});

/** A finger that slides `by` pixels sideways while it taps. */
async function slidTap(page, selector, by) {
  const { x, y } = await middle(page, selector);
  const cdp = await page.context().newCDPSession(page);
  const send = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dx === null ? [] : [{ x: x + dx, y }] });
  await send('touchStart', -by / 2);
  await send('touchMove', 0);
  await send('touchMove', by / 2);
  await send('touchEnd', null);
}

test('a tap on a button that slides a little still counts', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(LANDSCAPE, { solved: upto(12) }, MOBILE);
  await slidTap(page, key('play'), 22);
  await arrived(page, 13);
  assert.deepEqual(problems, []);
  await context.close();
});

/** Three taps on one spot, as fast as a child drums: sent at once, so that a slow machine cannot
 * spread them out. */
async function drum(page, selector) {
  const at = await middle(page, selector);
  const cdp = await page.context().newCDPSession(page);
  const now = Date.now() / 1000;
  await Promise.all([0, 0.12, 0.24].flatMap((after) => [
    cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at], timestamp: now + after }),
    cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: now + after + 0.03 }),
  ]));
  await page.waitForTimeout(1000);
}

test('quick taps do not press what has just come in their place', { timeout: 180_000 }, async () => {
  // Without the guard these opened the languages from Home, and a level from the sea map.
  const small = await game.open(PORTRAIT, { solved: upto(12) }, MOBILE);
  await small.page.click(key('play'));
  await arrived(small.page, 13);
  await drum(small.page, key('home'));
  await small.page.waitForSelector(key('play'));
  assert.equal(await small.page.locator(key('lang-en')).count(), 0, 'no languages came up');
  assert.deepEqual(small.problems, []);
  await small.context.close();

  const wide = await game.open(LANDSCAPE, { solved: upto(12) }, MOBILE);
  await drum(wide.page, key('map'));
  await wide.page.waitForSelector(key('back'));
  assert.equal(await wide.page.evaluate(() => window.__pip.level()), null, 'still on the sea map');
  assert.deepEqual(wide.problems, []);
  await wide.context.close();
});
