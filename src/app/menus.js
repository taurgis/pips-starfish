/**
 * @file The screens around a level: the start screen, the settings and the cards
 * over them (pips-engine's `app/menus.js`), and the picture on the card at the end
 * of a part.
 */

import { createMenus as createScreens } from 'pips-engine/app/menus.js';
import { levelLimits } from 'pips-engine/platform/play-limits.js';
import { crashReportsAvailable } from '../platform/crash-reports.js';
import { exportSave, importSave, resetProgress, storageWorks } from '../platform/store.js';
import { animalOfPart } from '../shared/animals.js';
import { progressOf } from './progress.js';
import { createHome } from '../ui/home/index.js';
import { poolAnimals } from '../ui/home/pool.js';
import { createPrompts } from '../ui/prompts/index.js';
import { createSettings } from '../ui/settings/index.js';

/** The screens as they are; a test passes its own, so that it needs no page. */
const SCREENS = { createHome, createPrompts, createSettings };

/** Built into the game by tools/privacy/: the page about what is kept and sent. */
const privacyPage = () => './privacy.html';

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back
 * @param {import('../contracts.js').Reader} deps.reader
 * @param {ReturnType<typeof import('pips-engine/platform/shell.js').createInstall>} deps.install
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {() => ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {(levelId: number) => void} deps.onPlay
 * @param {() => boolean} deps.playing a level is on the screen
 * @param {() => void} deps.onUpdate
 * @param {() => void} deps.onSettled the start screen is all there: heavy work may begin
 * @param {() => void} deps.onForget progress was reset or restored
 * @param {import('../contracts.js').Audio['sfx']} deps.sfx
 * @param {(canvas: HTMLCanvasElement) => import('../contracts.js').StageView} deps.createStage
 * @param {typeof SCREENS} [deps.screens]
 * @param {(swap: () => void) => unknown} [deps.pass] goes over to the level with no hard cut; false: it
 *   does not, as one is on its way already
 */
export function createMenus({ root, screens = SCREENS, ...deps }) {
  const { levels, state } = deps;
  const menus = createScreens({
    ...deps,
    createPrompts: screens.createPrompts,
    createHome: (callbacks) => screens.createHome(root, callbacks),
    createSettings: (callbacks) => screens.createSettings(root, callbacks),
    limits: levelLimits,
    store: { exportSave, importSave, resetProgress, storageWorks },
    crashAvailable: crashReportsAvailable,
    privacyPage,
    more: { progress: () => progressOf(state().save) },
  });

  return {
    ...menus,
    /** The picture on the card at the end of a part: its animal swims into the pool.
     * At the end of the journey it is the whole pool, with everybody in it.
     * @param {HTMLElement} parent on the page @param {number} part @param {boolean} [everyone]
     * @returns {() => void} takes it away */
    showPart(parent, part, everyone = false) {
      const animal = animalOfPart(part);
      if (!animal) return () => {};
      const key = animal.small ? `${animal.name}:small` : animal.name;
      const { solved, feats, quality } = state().save;
      const pool = everyone
        ? { animals: poolAnimals([...levels], solved).map((each) => each.key), treasures: [...feats] }
        : { animals: [key], treasures: [], arriving: key };
      return menus.home.picture(parent, (view) => view.showPool({ ...pool, sea: 'flood' }), quality);
    },
  };
}
