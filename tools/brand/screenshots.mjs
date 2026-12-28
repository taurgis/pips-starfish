/**
 * @file Pictures of the game itself: the ones a browser shows before it installs
 * the game (`screenshots` in the manifest, vite.config.js) and the strip in the
 * README. Builds the game and plays it in a browser, so they show it as it is.
 * The idea comes from Pip's Fireflies.
 */
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { picture, strip, withGame, writePicture } from 'pips-engine/brand/pictures.mjs';
import { LEVELS } from '../../src/levels/index.js';
import { exportSave } from '../../src/platform/store.js';
import { arrived, key, solve, tap } from '../../tests/e2e/game.mjs';

const UPRIGHT = { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 };
const WIDE = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 };
/** The README shows its five side by side, so they are small. */
const SMALL = { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 };

const openMap = (page) => page.click(key('map'));

/** Play, and a finger picks up the starfish that the level's plan moves first. */
const picked = (id) => async (page) => {
  await page.click(key('play'));
  await arrived(page, id);
  const move = LEVELS[id - 1].plan.find((step) => 'from' in step);
  await tap(page, { star: move.from });
};

/** Play, and the whole level is solved: the animal swims behind the card. */
const freed = (id) => async (page) => {
  await page.click(key('play'));
  await arrived(page, id);
  await solve(page, LEVELS[id - 1]);
  await page.waitForSelector('.play-card', { timeout: 90_000 });
};

/** `next`: everything before this level is solved, so that Play opens it. */
const SHOTS = [
  { file: 'screenshots/level-upright.jpg', screen: UPRIGHT, next: 61, go: picked(61) },
  { file: 'screenshots/start-upright.jpg', screen: UPRIGHT, next: 66 },
  { file: 'screenshots/level-wide.jpg', screen: WIDE, next: 101, go: picked(101) },
  { file: 'screenshots/map-wide.jpg', screen: WIDE, next: 156, go: openMap },
];
const STRIP = [
  { next: 66 },
  { next: 11, go: picked(11) },
  { next: 91, go: freed(91) },
  { next: 151, go: picked(151) },
  { next: 156, go: openMap },
];

/**
 * A picture of the game for a child that is at level `next`. The figures arrive, Pip
 * settles and the card is up. The start screen makes its place before the guests, which
 * takes long without a graphics chip.
 */
const take = (browser, url, { screen, next, go }) => picture(browser, url, {
  screen, go, saveKey: 'pip-starfish.v1', settle: go ? 6000 : 24_000,
  save: exportSave({ solved: LEVELS.filter((level) => level.id < next).map((level) => level.id), soundChosen: true, quality: 'high' }),
});

/** @param {string} root the folder of the game @returns {Promise<number>} pictures for the manifest */
export async function takeScreenshots(root) {
  const inPublic = join(root, 'public');
  await withGame(root, async (browser, url) => {
    rmSync(join(inPublic, 'screenshots'), { recursive: true, force: true });
    mkdirSync(join(inPublic, 'screenshots'));
    for (const shot of SHOTS) writePicture(join(inPublic, shot.file), await take(browser, url, shot));
    const pictures = [];
    for (const shot of STRIP) pictures.push(await take(browser, url, { screen: SMALL, ...shot }));
    await strip(browser, pictures, join(root, 'docs/pictures/screens.jpg'), '#1d6f91');
  });
  return SHOTS.length;
}
