/**
 * The settings, the grown-ups corner, the sea map and the card after a level on
 * small screens: the way out stays in reach, it is seen that there is more, no
 * word is broken in two, and no button hangs off a card.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { challengeWords } from 'pips-engine/ui/base/parental-gate.js';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, quiet, serveGame, tap } from './game.mjs';

const game = serveGame();

const SIDEWAYS = { width: 568, height: 320 };
const NARROW = { width: 320, height: 568 };

/** A click that does not wait for the start screen behind the dialog to hold still. */
const press = (page, selector) => page.locator(selector).first().evaluate((node) => node.click());
const inDialog = (name) => `.modal ${key(name)}`;

/** The words that stand on two lines. */
const broken = (page) => page.evaluate(() => [...document.querySelectorAll('.modal *')]
  .flatMap((element) => [...element.childNodes].filter((node) => node.nodeType === 3))
  .flatMap((node) => [...node.textContent.matchAll(/\p{L}{4,}/gu)]
    .filter((word) => {
      const range = document.createRange();
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size > 1;
    })
    .map((word) => word[0])));

/** Every sum the gate can ask, to find the one it asks. */
function answer(asked) {
  for (let a = 6; a <= 58; a += 1) {
    for (let b = 6; b <= 58; b += 1) {
      const sums = [{ kind: 'times', a, b, answer: a * b }, { kind: 'plus', a, b, answer: a + b }];
      const found = sums.find((sum) => (sum.kind === 'times' ? a <= 9 && b <= 9 : a >= 13 && b >= 13) && challengeWords(sum, 'nl').words === asked);
      if (found) return found.answer;
    }
  }
  return null;
}

async function toCorner(page) {
  await press(page, '.modal .settings-grownups');
  await page.waitForSelector('.gate-sum');
  const asked = (await page.locator('.gate-sum').textContent()).replace(/\s*=.*$/, '');
  for (const digit of String(answer(asked))) await press(page, key(`gate-${digit}`));
  await press(page, key('gate-ok'));
  await page.waitForSelector('.settings-corner');
}

/** Scroll the card to its end, and say what is in sight then. */
async function atTheEnd(page) {
  await page.locator('.modal-card').evaluate((card) => { card.scrollTop = card.scrollHeight; });
  await page.waitForTimeout(200);
  return page.evaluate(() => {
    const card = document.querySelector('.modal-card').getBoundingClientRect();
    const reached = (selector) => {
      const box = document.querySelector(selector)?.getBoundingClientRect();
      if (!box) return false;
      const under = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return box.top >= card.top && Boolean(under?.closest(selector));
    };
    return { cross: reached('.modal-close'), back: reached('.settings-back'), more: document.querySelector('.modal-card').hasAttribute('data-more') };
  });
}

for (const size of [SIDEWAYS, NARROW]) {
  const name = `${size.width}x${size.height}`;
  test(`${name}: the cross and Back stay, more is seen, and no word is broken`, { timeout: 120_000 }, async () => {
    const { context, page, problems } = await game.open(size, { solved: [1, 2, 3] });
    await press(page, key('settings'));
    await page.waitForSelector('.modal-card[data-more]');
    let end = await atTheEnd(page);
    assert.deepEqual([end.cross, end.more], [true, false], 'the end of the settings');

    await press(page, inDialog('language'));
    await page.waitForSelector('.settings-languages');
    assert.deepEqual(await broken(page), [], 'the languages');
    end = await atTheEnd(page);
    assert.deepEqual(end, { cross: true, back: true, more: false }, 'the end of the languages');

    await press(page, inDialog('back'));
    await toCorner(page);
    // Under the parts there is room to see what the open one holds.
    const tabs = await page.locator('.settings-tabs').boundingBox();
    assert.ok(tabs.y + tabs.height < size.height - 40, `the parts end at ${tabs.y + tabs.height}`);
    for (const part of ['time', 'game', 'saves', 'access', 'about']) {
      await press(page, key(`tab-${part}`));
      await page.waitForTimeout(100);
      assert.deepEqual(await broken(page), [], `the part ${part}`);
      end = await atTheEnd(page);
      assert.deepEqual(end, { cross: true, back: true, more: false }, `the end of ${part}`);
    }
    assert.deepEqual(problems, []);
    await context.close();
  });
}

test('a finger at the edge counts for Home, and a part shows its levels whole on a phone on its side', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(SIDEWAYS, { solved: [1, 2, 3] }, { hasTouch: true });
  await press(page, key('map'));
  await press(page, key('part-1'));
  await page.waitForSelector(key('level-1'));
  const [level, sea] = [await page.locator(key('level-1')).boundingBox(), await page.locator('.home-inside').boundingBox()];
  assert.ok(level.y + level.height <= sea.y + sea.height, `level 1 ends at ${level.y + level.height}, the sea at ${sea.y + sea.height}`);

  await press(page, key('level-4'));
  // Also until the wave is gone: it takes no finger.
  await arrived(page, 4);
  await page.waitForTimeout(300);
  await page.touchscreen.tap(3, 3);
  await page.waitForFunction(() => window.__pip.level() === null, null, { timeout: 10_000 });
  assert.deepEqual(problems, []);
  await context.close();
});

test('on a small phone on its side nothing hangs off the card with a treasure', { timeout: 200_000 }, async () => {
  const { context, page, problems } = await game.open(SIDEWAYS, { solved: [1, 2, 3, 4, 5, 6, 7, 8], locale: 'ja', localeChosen: true });
  await press(page, key('play'));
  await arrived(page, 9);
  for (const move of LEVELS[8].plan) {
    if ('moon' in move) await press(page, key('moon'));
    else if ('pop' in move) await tap(page, { bubble: move.pop });
    else {
      await tap(page, { star: move.from });
      await page.waitForTimeout(200);
      await tap(page, { hole: move.to });
    }
    await quiet(page);
  }
  await page.waitForSelector('.play-treasure', { timeout: 60_000 });
  await page.waitForTimeout(1000);
  const hidden = await page.locator('.play-card').evaluate((card) => card.scrollHeight - card.clientHeight);
  assert.equal(hidden, 0, 'pixels of the card out of sight');
  assert.deepEqual(problems, []);
  await context.close();
});
