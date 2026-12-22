/**
 * The built game in a real browser at the size of a small phone: the stand-in
 * levels with and without the moon are won by tapping, and after one visit the
 * game starts with the network off.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, PORTRAIT, serveGame, shot, solve, solved } from './game.mjs';

const game = serveGame();

test('level 1 is won by tapping, and Home leads back', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT);
  await page.waitForSelector('#loading.is-done', { state: 'attached' });
  await shot(page, 'start');
  await page.click(key('play'));
  await arrived(page, 1);
  await shot(page, 'level-1');
  await solve(page, LEVELS[0]);
  await page.waitForSelector(key('next'));
  await shot(page, 'solved-1');
  assert.deepEqual(await solved(page), [1]);
  await page.click(key('next'));
  await arrived(page, 2);
  await page.click(key('home'));
  await page.waitForSelector(key('play'));
  assert.deepEqual(problems, []);
  await context.close();
});

test('level 4 is won with the moon', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { solved: [1, 2, 3] });
  await page.click(key('play'));
  await arrived(page, 4);
  assert.ok(LEVELS[3].plan.some((move) => 'moon' in move));
  await solve(page, LEVELS[3]);
  await page.waitForSelector('.play-card');
  await shot(page, 'solved-4');
  assert.deepEqual(await solved(page), [1, 2, 3, 4]);
  assert.deepEqual(problems, []);
  await context.close();
});

test('after one visit the game starts and plays without a network', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  // The reload puts the page under the worker's care.
  await page.reload();
  await page.waitForSelector(key('play'));
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('play'));
  await arrived(page, 1);
  await solve(page, LEVELS[0]);
  await page.waitForSelector(key('next'));
  assert.deepEqual(problems, []);
  await context.close();
});
