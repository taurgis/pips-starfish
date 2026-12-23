/** The start screen and the sea map. Dutch and English are here, the other languages in the files beside this one. */
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default {
  nl: {
    name: 'Pip’s Starfish',
    play: 'Spelen',
    level: 'Level {number}',
    map: 'Kaart',
    pool: 'Poel',
    readAloud: 'Lees voor',
    mapTitle: 'Langs de kust',
    back: 'Terug',
    soundOn: 'Geluid aan',
    askSound: 'Geluid aan?',
    language: 'Taal',
    settings: 'Instellingen',
    update: 'Bijwerken',
    levels: 'Level {from} tot en met {to}',
    levelDone: 'Level {number}, klaar',
    place: {
      reef: 'Het zonnige rif', wreck: 'Het oude wrak', kelp: 'Het wierbos', grotto: 'De schatgrot',
      deep: 'De diepzee', ice: 'De ijszee', harbour: 'De haven',
    },
  },
  en: {
    name: 'Pip’s Starfish',
    play: 'Play',
    level: 'Level {number}',
    map: 'Map',
    pool: 'Pool',
    readAloud: 'Read to me',
    mapTitle: 'Along the coast',
    back: 'Back',
    soundOn: 'Sound on',
    askSound: 'Sound on?',
    language: 'Language',
    settings: 'Settings',
    update: 'Update',
    levels: 'Levels {from} to {to}',
    levelDone: 'Level {number}, done',
    place: {
      reef: 'The sunny reef', wreck: 'The old shipwreck', kelp: 'The kelp forest', grotto: 'The treasure cave',
      deep: 'The deep sea', ice: 'The icy sea', harbour: 'The harbour',
    },
  },
  ...west,
  ...middle,
  ...asia,
};
