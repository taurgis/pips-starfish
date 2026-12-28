/**
 * What the browser tests share: the built game on a fresh device and a finger.
 * The server, the device and the fake tablet are pips-engine's test kit; how a
 * level is played is this game's. Set PIP_SHOTS to a folder to get a picture of
 * the steps that ask for one, and PIP_CHROMIUM to use a browser that is there
 * already.
 */
import assert from 'node:assert/strict';
import { key, serveGame as serve } from 'pips-engine/testing/browser/game.mjs';
import { exportSave } from '../../src/platform/store.js';

export { key, LANDSCAPE, onATablet, PORTRAIT, shot } from 'pips-engine/testing/browser/game.mjs';

// A test that fails leaves its page drawing, and that slows every test after it: close each device.
/** The server and the browser for the tests of one file. */
export const serveGame = () => serve({ saveKey: 'pip-starfish.v1', exportSave, closeEach: true });

/** The numbers of the levels that are solved, as the game stored them. */
export const solved = (page) => page.evaluate(() => JSON.parse(window.localStorage.getItem('pip-starfish.v1')).data.solved);

/**
 * Tap a starfish or a hole on the board, as a finger would.
 * @param {import('playwright').Page} page
 * @param {{ star: number } | { hole: number } | { bubble: number }} what
 */
export async function tap(page, what) {
  const at = await page.evaluate((target) => window.__pip.screenOf(target), what);
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, at);
  assert.equal(under, 'scene', `${JSON.stringify(what)} is covered or off the screen`);
  await page.touchscreen.tap(at.x, at.y);
}

/** Play the shortest way of a level by tapping, the moon on its button.
 * @param {import('playwright').Page} page @param {import('../../src/contracts.js').Level} level */
export async function solve(page, level) {
  for (const move of level.plan) {
    if ('moon' in move) await page.click(key('moon'));
    else if ('pop' in move) await tap(page, { bubble: move.pop });
    else {
      await tap(page, { star: move.from });
      await tap(page, { hole: move.to });
    }
    await quiet(page);
  }
}

/** Wait until the level is on the screen, with the wave between two levels gone. */
export async function arrived(page, level) {
  await page.waitForFunction((id) => window.__pip.level() === id && !window.__pip.busy(), level, { timeout: 90_000 });
  await page.waitForTimeout(200);
}

/** Wait until nothing moves any more. Game time runs behind on a slow machine that draws without a
 * graphics card, on a tablet most of all. */
export const quiet = (page) => page.waitForFunction(() => !window.__pip.busy(), null, { timeout: 90_000 });
