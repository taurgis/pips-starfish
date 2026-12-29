/**
 * @file The tide pool: the animals that the finished parts brought and the
 * treasures for clever moments, and the moon that takes the water out. A tap on
 * one of them makes it do something and says what it was for. Only what is there
 * is shown: nothing tells what is still missing (docs/design.md section 8).
 */

import './pool.css';
import { t } from '../../i18n/index.js';
import { animalOfPart } from '../../shared/animals.js';
import { LEVELS_PER_PART, levelAt } from '../../shared/campaign.js';
import { el } from '../base/dom.js';
import { moonFace, tideArrow } from '../base/moon-art.js';
import { animalName } from '../base/pool-words.js';
import { partsOf } from './progress.js';

/** @typedef {import('../../contracts.js').SoundName} SoundName */
/** `key`: as the stage takes it. `name`: what it is. `line`: what it was for. */
/** @typedef {{ key: string, name: string, line: string, sound: SoundName }} Thing */

/** What an animal is heard to do when it is tapped. */
const VOICES = /** @type {Record<string, SoundName>} */ ({
  octopus: 'animal-grip', crab: 'animal-step', lobster: 'animal-step', flounder: 'animal-step',
  turtle: 'animal-flap', ray: 'animal-flap', penguin: 'animal-flap', seal: 'animal-flap',
  puffer: 'animal-puff', dolphin: 'animal-splash', otter: 'animal-splash',
});

/**
 * The animals of the pool: one for every finished part, in the order of the
 * journey. The second of a kind is small.
 * @param {import('./progress.js').LiveLevel[]} levels @param {number[]} solved
 */
export function poolAnimals(levels, solved) {
  return partsOf(levels, solved).filter((part) => part.finished).flatMap(({ part }) => {
    const animal = animalOfPart(part);
    return animal ? [{ part, ...animal, key: animal.small ? `${animal.name}:small` : animal.name }] : [];
  });
}

/** @returns {Thing[]} */
function thingsIn(animals, feats) {
  return [
    ...animals.map(({ key, name, small, part }) => {
      const said = animalName(name, small);
      return {
        key, name: said, sound: VOICES[name] ?? 'animal-push',
        line: t('pool.animalFor', { name: said, from: levelAt(part, 1), to: levelAt(part, LEVELS_PER_PART) }),
      };
    }),
    ...feats.map((feat) => ({
      key: `treasure:${feat}`, name: t(`pool.thing.${feat}`), sound: /** @type {SoundName} */ ('treasure'),
      line: `${t(`pool.thing.${feat}`)}. ${t(`pool.did.${feat}`)}`,
    })),
  ];
}

/** The sea stays as the child left it until the game is closed. */
let sea = /** @type {'flood'|'ebb'} */ ('flood');

/** @type {import('./pool-screen.js').PoolScreen} */
export function createPoolScreen({ callbacks, back, stage }) {
  const { levels, solved, feats, newest, quality } = callbacks.getState();
  const animals = poolAnimals(levels, solved);
  const things = thingsIn(animals, feats);
  /** @type {import('../../contracts.js').StageView|null} */
  let view = null;

  const contents = () => ({ animals: animals.map((animal) => animal.key), treasures: [...feats], sea });

  const words = el('span', { class: 'home-pool-line' });
  const bubble = /** @type {HTMLButtonElement} */ (el('button', {
    class: 'home-pool-say', 'data-key': 'say', 'aria-live': 'polite',
    onClick: () => callbacks.onReadAloud(words.textContent),
  }, [words]));
  bubble.hidden = true;
  if (callbacks.canReadAloud()) bubble.setAttribute('title', t('home.readAloud'));

  function tell(thing) {
    words.textContent = thing.line;
    bubble.hidden = false;
  }

  function choose(thing) {
    stage.act(thing.key);
    callbacks.onSfx(thing.sound);
    tell(thing);
  }

  const moonText = el('span');
  const moon = el('button', {
    class: 'btn home-moon', 'data-key': 'moon',
    onClick: () => {
      sea = sea === 'flood' ? 'ebb' : 'flood';
      view?.showPool(contents());
      callbacks.onSfx(sea);
      turnMoon();
    },
  }, [el('span', { class: 'home-moon-art' }, [moonFace(), tideArrow('down'), tideArrow('up')]), moonText]);
  function turnMoon() {
    moon.setAttribute('data-sea', sea);
    moonText.textContent = t(sea === 'flood' ? 'pool.ebb' : 'pool.flood');
  }
  turnMoon();

  const stageNode = el('div', { class: 'home-pool-stage' });
  // For keys and a screen reader: the same as a tap on the picture. Each shows when it has the focus.
  const list = el('div', { class: 'home-pool-list' }, things.map((thing) => el('button', {
    class: 'btn btn--small home-pool-thing', 'data-key': `thing-${thing.key}`, text: thing.name, onClick: () => choose(thing),
  })));
  const node = el('main', { class: 'home home--pool home-at--reef' }, [
    el('div', { class: 'home-head' }, [back, el('h1', { text: t('pool.title') })]),
    stageNode,
    list,
    el('div', { class: 'home-pool-foot' }, [bubble, moon]),
  ]);

  return {
    node,
    draw() {
      const canvas = stage.mount(stageNode, (/** @type {import('../../contracts.js').StageView} */ next) => {
        view = next;
        view.showPool(contents());
      }, { quality });
      if (canvas) {
        canvas.onclick = (event) => {
          const key = stage.at(event.clientX, event.clientY);
          // The moon in the sky does what the moon button does.
          if (key === 'moon') return moon.click();
          const thing = things.find((one) => one.key === key);
          if (thing) choose(thing);
        };
      }
      // What was earned last greets the child.
      const last = newest && ('feat' in newest ? `treasure:${newest.feat}` : animals.find((a) => a.part === newest.part)?.key);
      const thing = things.find((one) => one.key === last);
      if (thing) {
        tell(thing);
        stage.act(thing.key);
      }
      return moon;
    },
  };
}
