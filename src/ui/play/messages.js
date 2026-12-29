/**
 * The play screen: buttons and cards. Dutch and English are here, the other languages
 * in the files beside this one. Pip's own lines belong to the coach (package ON).
 */
import shared from 'pips-engine/ui/play/messages.js';
import { mergeMessages } from '../../i18n/index.js';
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default mergeMessages(shared, {
  nl: {
    level: 'Level {n}',
    moon: 'Maan',
    ebb: 'Water weg',
    flood: 'Water terug',
    restart: 'Opnieuw',
    help: 'Vraag Pip',
    hooray: 'Hoera!',
    again: 'Nog eens',
    map: 'Zeekaart',
    allDone: 'De hele kust is vrij!',
  },
  en: {
    level: 'Level {n}',
    moon: 'Moon',
    ebb: 'Water out',
    flood: 'Water back',
    restart: 'Again',
    help: 'Ask Pip',
    hooray: 'Hooray!',
    again: 'Again',
    map: 'Sea map',
    allDone: 'The whole coast is free!',
  },
  ...west,
  ...middle,
  ...asia,
});
