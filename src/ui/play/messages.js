/**
 * The play screen: buttons and cards. Dutch and English are here, the other languages
 * in the files beside this one. Pip's own lines belong to the coach (package ON).
 */
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default {
  nl: {
    home: 'Naar het begin',
    level: 'Level {n}',
    moon: 'Maan',
    ebb: 'Water weg',
    flood: 'Water terug',
    undo: 'Stapje terug',
    restart: 'Opnieuw',
    help: 'Vraag Pip',
    readAloud: 'Lees voor',
    soundOn: 'Geluid aan',
    hooray: 'Hoera!',
    next: 'Volgende',
    again: 'Nog eens',
    map: 'Zeekaart',
    allDone: 'De hele kust is vrij!',
    tired: 'Pip is moe. Even rusten.',
    restBreak: 'Even rekken en wat water drinken!',
    lastOne: 'Nog deze, dan rusten we.',
  },
  en: {
    home: 'To the start',
    level: 'Level {n}',
    moon: 'Moon',
    ebb: 'Water out',
    flood: 'Water back',
    undo: 'Step back',
    restart: 'Again',
    help: 'Ask Pip',
    readAloud: 'Read to me',
    soundOn: 'Sound on',
    hooray: 'Hooray!',
    next: 'Next',
    again: 'Again',
    map: 'Sea map',
    allDone: 'The whole coast is free!',
    tired: 'Pip is tired. Rest now.',
    restBreak: 'Stretch and drink some water!',
    lastOne: 'This one, then we rest.',
  },
  ...west,
  ...middle,
  ...asia,
};
