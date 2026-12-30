/**
 * What fingers can do besides tapping one thing, and where the screens stand on
 * a small device. Chromium only, with its mobile viewport: Safari's own pinch
 * and its own way of rounding a finger to a button need a real device.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pinch, swipeUp, tapBeside } from './fingers.mjs';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, quiet, serveGame, tap, PORTRAIT } from './game.mjs';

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
  // The longest part of the corner: the others fit a small phone or nearly do.
  await page.click(key('tab-access'));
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

/** The sizes of a phone on its side where the lowest holes come down to Pip. */
const SIDEWAYS = [{ width: 568, height: 320 }, { width: 667, height: 331 }];

/** A finger as wide as a child's, put down and lifted. */
async function finger(page, { x, y }, radius = 18) {
  const cdp = await page.context().newCDPSession(page);
  const points = [{ x, y, id: 0, radiusX: radius, radiusY: radius, force: 0.5 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points });
  await page.waitForTimeout(60);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(100);
}

const screenOf = (page, what) => page.evaluate((target) => window.__pip.screenOf(target), what);

test('on a phone on its side the hole beside Pip gets the tap that is meant for it', { timeout: 300_000 }, async () => {
  // The first level whose first move goes to the hole that comes down to Pip.
  const level = LEVELS.find(({ holes, plan }) => String(holes[plan[0].to]) === '-2,-2.5');
  const { from, to: hole } = level.plan[0];
  for (const size of SIDEWAYS) {
    for (const off of [-4, 0, 6]) {
      const { context, page, problems } = await game.open(size, { solved: upto(level.id - 1) }, MOBILE);
      await page.click(key('play'));
      await arrived(page, level.id);
      await finger(page, await screenOf(page, { star: from }), 8);
      const at = await screenOf(page, { hole });
      await finger(page, { x: at.x, y: at.y + off });
      await quiet(page);
      assert.equal(await page.locator(key('undo')).isDisabled(), false, `${size.width}x${size.height}, ${off} px off: the starfish went`);
      assert.deepEqual(problems, []);
      await context.close();
    }
  }
});

test('on a phone on its side no hole of any level comes near Pip’s button', { timeout: 120_000 }, async () => {
  for (const size of SIDEWAYS) {
    const { context, page, problems } = await game.open(size, { solved: upto(20) }, MOBILE);
    await page.click(key('play'));
    await arrived(page, 21);
    // Every level is drawn the same way: two holes of this one give the measure of all.
    const { holes } = LEVELS[20];
    const other = holes.findIndex(([x]) => x !== holes[0][0]);
    const [first, second] = [await screenOf(page, { hole: 0 }), await screenOf(page, { hole: other })];
    const unit = (second.x - first.x) / (holes[other][0] - holes[0][0]);
    const zero = { x: first.x - holes[0][0] * unit, y: first.y + holes[0][1] * unit };
    const boxes = await page.evaluate(() => ['.play-pip', '.play-sign'].map((name) => {
      const box = document.querySelector(name).getBoundingClientRect();
      return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
    }));
    const near = [];
    for (const level of LEVELS) {
      for (const [x, y] of level.holes) {
        const at = { x: zero.x + x * unit, y: zero.y - y * unit };
        const off = Math.min(...boxes.map((box) => Math.hypot(
          Math.max(box.left - at.x, 0, at.x - box.right), Math.max(box.top - at.y, 0, at.y - box.bottom),
        )));
        if (off < 20) near.push(`level ${level.id}: ${Math.round(off)} px`);
      }
    }
    assert.deepEqual(near.slice(0, 5), [], `${size.width}x${size.height}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('a child who keeps tapping after the last move sees the card, and stays in the level', { timeout: 120_000 }, async () => {
  const size = { width: 375, height: 553 };
  const { context, page, problems } = await game.open(size, { solved: [1] });
  await page.click(key('play'));
  await arrived(page, 2);
  for (const move of LEVELS[1].plan.slice(0, -1)) {
    await tap(page, { star: move.from });
    await tap(page, { hole: move.to });
    await quiet(page);
  }
  const last = LEVELS[1].plan.at(-1);
  await tap(page, { star: last.from });
  await tap(page, { hole: last.to });
  // On and on, low in the middle, where Next comes up. (In the end the card does answer.)
  const stop = Date.now() + 2500;
  while (Date.now() < stop) {
    await page.touchscreen.tap(size.width / 2, size.height - 40);
    await page.waitForTimeout(100);
  }
  assert.equal(await page.evaluate(() => window.__pip.level()), 2, 'still in the level');
  await page.waitForSelector('.play-card');
  await page.waitForTimeout(700);
  await page.click(key('next'));
  await arrived(page, 3);
  assert.deepEqual(problems, []);
  await context.close();
});

const rectOf = (page, selector) => page.evaluate((name) => {
  const box = document.querySelector(name).getBoundingClientRect();
  return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
}, selector);

/** Plays moves by tapping. */
async function make(page, moves) {
  for (const move of moves) {
    await tap(page, { star: move.from });
    await tap(page, { hole: move.to });
    await quiet(page);
  }
}

test('the hand that points at Step back leaves Pip’s words free', { timeout: 200_000 }, async () => {
  for (const size of [{ width: 320, height: 568 }, { width: 375, height: 553 }, PORTRAIT]) {
    const { context, page, problems } = await game.open(size, { solved: [1, 2] });
    await page.click(key('play'));
    await arrived(page, 3);
    // Two moves after which this level cannot be won any more.
    await make(page, [{ from: 0, to: 4 }, { from: 4, to: 0 }]);
    await page.waitForSelector('.play-hand:not([hidden])');
    await page.waitForTimeout(400);
    const hand = await rectOf(page, '.play-hand');
    const bubble = await rectOf(page, '.play-bubble');
    // It taps: 9 px up and down.
    const meet = hand.left < bubble.right && hand.right > bubble.left && hand.top - 9 < bubble.bottom && hand.bottom > bubble.top;
    assert.ok(!meet, `${size.width}x${size.height}: ${JSON.stringify({ hand, bubble })}`);
    // There is no room beside Pip then: the words lie over the board until a finger comes down.
    assert.ok(bubble.top < size.height / 3, `${size.width}x${size.height}: ${JSON.stringify(bubble)}`);
    await page.touchscreen.tap(size.width - 4, size.height / 2);
    await page.waitForSelector('.play-bubble', { state: 'hidden' });
    assert.deepEqual(problems, []);
    await context.close();
  }
});

/** A finger that slides a little while it taps. */
async function shakyTap(page, { x, y }, slide) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  const point = (dx) => [{ x: x + dx, y, id: 0, radiusX: 8, radiusY: 8, force: 0.5 }];
  await send('touchStart', point(0));
  await page.waitForTimeout(40);
  await send('touchMove', point(slide));
  await page.waitForTimeout(80);
  await send('touchEnd', []);
  await page.waitForTimeout(150);
}

test('a tap that slides a little still lifts the starfish', { timeout: 120_000 }, async () => {
  for (const [size, slide] of [[{ width: 1024, height: 768 }, 30], [PORTRAIT, 20]]) {
    const { context, page, problems } = await game.open(size, { solved: [1, 2] });
    await page.click(key('play'));
    await arrived(page, 3);
    await shakyTap(page, await screenOf(page, { star: 0 }), slide);
    await tap(page, { hole: 4 });
    await quiet(page);
    assert.equal(await page.locator(key('undo')).isDisabled(), false, `${size.width}x${size.height}: she went`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('Pip’s words stay clear of a notch and a round corner', { timeout: 120_000 }, async () => {
  const size = { width: 874, height: 402 };
  const { context, page, problems } = await game.open(size, { solved: [1, 2, 3] }, MOBILE);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 62, bottom: 21, right: 62 } });
  await page.click(key('play'));
  await arrived(page, 4);
  await page.waitForSelector('.play-bubble:not([hidden])');
  const bubble = await rectOf(page, '.play-bubble');
  assert.ok(bubble.left >= 62 && bubble.right <= size.width - 62 && bubble.bottom <= size.height - 21, JSON.stringify(bubble));
  assert.deepEqual(problems, []);
  await context.close();
});

/** The colour of one pixel of what is on the screen. */
async function colourAt(page, x, y) {
  const png = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const draw = canvas.getContext('2d');
    draw.drawImage(image, 0, 0);
    return [...draw.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, png.toString('base64'));
}

/** Sand is warm, water is not. */
const isSand = ([red, , blue]) => red > blue + 15;

test('under the sand there is sand: below a card, and on a small start screen', { timeout: 400_000 }, async () => {
  const card = await game.open({ width: 768, height: 1024 }, { solved: upto(9) });
  await card.page.click(key('play'));
  await arrived(card.page, 10);
  for (const move of LEVELS[9].plan) {
    if ('moon' in move) await card.page.click(key('moon'));
    else if ('pop' in move) await tap(card.page, { bubble: move.pop });
    else await make(card.page, [move]);
    await quiet(card.page);
  }
  await card.page.waitForSelector('.play-card--part', { timeout: 60_000 });
  await card.page.waitForTimeout(2500);
  const under = await colourAt(card.page, 4, 1020);
  assert.ok(isSand(under), `below the card: ${under}`);
  assert.deepEqual(card.problems, []);
  await card.context.close();

  const start = await game.open({ width: 320, height: 454 });
  await start.page.waitForTimeout(6000);
  const foot = await colourAt(start.page, 3, 450);
  assert.ok(isSand(foot), `foot of the start screen: ${foot}`);
  assert.deepEqual(start.problems, []);
  await start.context.close();
});

test('a thumb that rests beside the board does not stop a child from playing', { timeout: 300_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, {}, MOBILE);
  await page.click(key('play'));
  await arrived(page, 1);
  const thumb = { x: 6, y: 420 };
  for (const move of LEVELS[0].plan) {
    await tapBeside(page, thumb, await screenOf(page, { star: move.from }));
    await page.waitForTimeout(400);
    await tapBeside(page, thumb, await screenOf(page, { hole: move.to }));
    await page.waitForTimeout(300);
    await quiet(page);
  }
  await page.waitForSelector('.play-card', { timeout: 60_000 });
  assert.deepEqual(problems, []);
  await context.close();
});

test('a tap on the moon in the sky turns the tide, on a phone both ways and on a tablet', { timeout: 400_000 }, async () => {
  const level = LEVELS[3];
  for (const size of [PORTRAIT, { width: 667, height: 331 }, { width: 568, height: 320 }, { width: 1024, height: 768 }]) {
    const { context, page, problems } = await game.open(size, { solved: upto(3) }, MOBILE);
    await page.click(key('play'));
    await arrived(page, level.id);
    for (const move of level.plan) {
      if ('moon' in move) {
        const at = await screenOf(page, 'moon');
        await finger(page, at, 8);
        await page.waitForTimeout(300);
      } else await make(page, [move]);
      await quiet(page);
    }
    await page.waitForSelector('.play-card', { timeout: 60_000 });
    assert.deepEqual(problems, [], `${size.width}x${size.height}`);
    await context.close();
  }
});

test('the sign that says ask me stays below Pip’s head', { timeout: 120_000 }, async () => {
  for (const size of [PORTRAIT, { width: 768, height: 1024 }, { width: 667, height: 331 }]) {
    const { context, page, problems } = await game.open(size, { solved: upto(20) });
    await page.click(key('play'));
    await arrived(page, 21);
    const pip = await screenOf(page, 'pip');
    const sign = await page.locator('.play-sign').boundingBox();
    // His head is above the middle of him.
    assert.ok(sign.y >= pip.y, `${size.width}x${size.height}: the sign begins at ${sign.y}, he has his middle at ${pip.y}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});
