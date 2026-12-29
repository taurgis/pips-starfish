/** The start screen and the sea map. Dutch and English are here, the other languages in the files beside this one. */
import { mergeMessages } from '../../i18n/index.js';
import shared from 'pips-engine/ui/home/messages.js';
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default mergeMessages(shared, {
  nl: {
    name: 'Pip’s Starfish',
    pool: 'Poel',
    mapTitle: 'Langs de kust',
    place: {
      reef: 'Het zonnige rif', wreck: 'Het oude wrak', kelp: 'Het wierbos', grotto: 'De schatgrot',
      deep: 'De diepzee', ice: 'De ijszee', harbour: 'De haven',
    },
  },
  en: {
    name: 'Pip’s Starfish',
    pool: 'Pool',
    mapTitle: 'Along the coast',
    place: {
      reef: 'The sunny reef', wreck: 'The old shipwreck', kelp: 'The kelp forest', grotto: 'The treasure cave',
      deep: 'The deep sea', ice: 'The icy sea', harbour: 'The harbour',
    },
  },
  ...west,
  ...middle,
  ...asia,
});
