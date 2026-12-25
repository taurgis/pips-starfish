/**
 * What fingers can do besides tapping one thing, and where the screens stand on
 * a small device. Chromium only, with its mobile viewport: Safari's own pinch
 * and its own way of rounding a finger to a button need a real device.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pinch, swipeUp } from './fingers.mjs';
import { arrived, key, serveGame, PORTRAIT } from './game.mjs';

const game = serveGame();
const upto = (n) => Array.from({ length: n }, (_, i) => i + 1);

/** A mobile browser: it zooms a page, and rounds a finger to a button that is near. */
const MOBILE = { isMobile: true };
/** The smallest iPhone in Safari: here the settings and the corner have to scroll. */
const SMALL = { width: 320, height: 454 };

const scale = (page) => page.evaluate(() => Math.round(window.visualViewport.scale * 100) / 100);

/** The middle of an element, to put a finger on. */
const middle = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Two fingers that land on two things and move apart. */
async function spreadOver(page, first, second) {
  await pinch(page, [await middle(page, first), await middle(page, second)], 2);
  await page.waitForTimeout(300);
}

test('two fingers on two buttons do not zoom the game', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { solved: upto(12) }, MOBILE);

  await spreadOver(page, key('map'), key('pool'));
  assert.equal(await scale(page), 1, 'the start screen');
  await page.click(key('pool'));
  await spreadOver(page, key('back'), key('moon'));
  assert.equal(await scale(page), 1, 'the tide pool');
  await page.click(key('back'));
  await page.click(key('settings'));
  await spreadOver(page, key('sound'), '.settings-grownups');
  assert.equal(await scale(page), 1, 'the settings');
  await page.keyboard.press('Escape');

  await page.click(key('play'));
  await arrived(page, 13);
  await spreadOver(page, key('undo'), key('restart'));
  assert.equal(await scale(page), 1, 'a level');
  await pinch(page, [{ x: 150, y: 300 }, { x: 220, y: 300 }], 3);
  assert.equal(await scale(page), 1, 'the board itself');

  assert.deepEqual(problems, []);
  await context.close();
});

test('a page that is zoomed all the same can be pinched back', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { solved: upto(12) }, MOBILE);
  const cdp = await context.newCDPSession(page);
  const zoomIn = async () => {
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-zoomed'));
  };
  const pinchBack = async () => {
    await pinch(page, [{ x: 10, y: 300 }, { x: 180, y: 300 }], 0.3);
    await page.waitForTimeout(300);
  };

  await zoomIn();
  await pinchBack();
  assert.equal(await scale(page), 1, 'on the start screen');

  await page.click(key('play'));
  await arrived(page, 13);
  await zoomIn();
  await pinchBack();
  assert.equal(await scale(page), 1, 'on the board of a level');
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-zoomed'));

  assert.deepEqual(problems, []);
  await context.close();
});

test('settings and grown-ups still scroll, and the corner and privacy page may zoom', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(SMALL, { solved: [1, 2, 3] }, MOBILE);
  const scrolled = () => page.evaluate(() => document.querySelector('.settings-card').scrollTop);
  const swipeCard = async () => {
    await swipeUp(page, { x: 160, y: 360 }, 220);
    await page.waitForTimeout(400);
  };

  await page.click(key('settings'));
  await swipeCard();
  assert.ok(await scrolled() > 0, 'the settings scroll under a finger');

  await page.evaluate(() => {
    window.__random = Math.random;
    Math.random = () => 0;
  });
  await page.click('.settings-grownups');
  await page.evaluate(() => { Math.random = window.__random; });
  // With a random of 0 the sum is always 6 times 6.
  for (const digit of ['3', '6', 'ok']) await page.click(key(`gate-${digit}`));
  await page.click(key('tab-about'));
  await swipeCard();
  assert.ok(await scrolled() > 0, 'the grown-ups corner scrolls under a finger');
  await pinch(page, [{ x: 100, y: 240 }, { x: 200, y: 240 }], 2);
  await page.waitForTimeout(300);
  assert.ok(await scale(page) > 1.2, 'a grown-up may zoom in the corner');

  await page.goto(new URL('privacy.html', game.url).href);
  await pinch(page, [{ x: 100, y: 240 }, { x: 200, y: 240 }], 2);
  await page.waitForTimeout(300);
  assert.ok(await scale(page) > 1.2, 'the privacy page zooms');

  assert.deepEqual(problems, []);
  await context.close();
});
