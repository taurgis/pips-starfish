/**
 * What the browser tests share: the built game on a fresh device, a save that
 * is prepared, and a finger. Buttons are found by their `data-key`. Set
 * PIP_SHOTS to a folder to get a picture of the steps that ask for one, and
 * PIP_CHROMIUM to use a browser that is there already.
 */
import { after, afterEach, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { exportSave } from '../../src/platform/store.js';

const SHOTS = process.env.PIP_SHOTS;
export const PORTRAIT = { width: 375, height: 667 };
export const LANDSCAPE = { width: 1024, height: 768 };

/**
 * The device says that its screen is a tablet's, also after the window changes size
 * (Playwright then makes the screen as large as the window). A low, wide window of this
 * screen is a tablet with the browser's bars; a phone on its side waits (turn.e2e.mjs).
 *
 * @param {import('playwright').BrowserContext} context
 */
export const onATablet = (context) => context.addInitScript(() => {
  Object.defineProperty(window.screen, 'width', { get: () => 768 });
  Object.defineProperty(window.screen, 'height', { get: () => 1024 });
});

/** The server and the browser for the tests of one file. */
export function serveGame() {
  const game = { url: '', open: null };
  let server;
  let browser;
  const devices = new Set();

  before(async () => {
    server = await preview({ preview: { port: 4174, strictPort: false } });
    game.url = server.resolvedUrls.local[0];
    browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  });
  // A test that fails leaves its page drawing, and that slows every test after it.
  afterEach(async () => {
    for (const device of devices) await device.close().catch(() => {});
    devices.clear();
  });
  after(async () => {
    await browser?.close();
    await server?.close();
  });

  /**
   * A fresh device, with a record of anything that went wrong.
   * @param {{ width: number, height: number }} viewport @param {object} [save] what it kept from before
   * @param {import('playwright').BrowserContextOptions} [options] more about the device
   */
  game.open = async (viewport, save, options = {}) => {
    const context = await browser.newContext({ viewport, hasTouch: true, locale: 'nl-NL', ...options });
    if (viewport.width > viewport.height && viewport.height < 600) await onATablet(context);
    devices.add(context);
    await context.addInitScript((text) => {
      window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
      // Only the first time: a reload has to find what the game stored itself.
      if (text && !window.localStorage.getItem('pip-starfish.v1')) window.localStorage.setItem('pip-starfish.v1', text);
    }, save ? exportSave({ soundChosen: true, muted: true, ...save }) : null);
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('request', (request) => {
      if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(game.url).origin) {
        problems.push(`request to another host: ${request.url()}`);
      }
    });
    await page.goto(game.url);
    await page.waitForFunction(() => window.__pip);
    return { context, page, problems };
  };
  return game;
}

export const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);

export const key = (name) => `[data-key="${name}"]`;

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
