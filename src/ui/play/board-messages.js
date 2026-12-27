/** What the buttons over the board are called, for switches and screen readers: where a place is, what is
 *  there, and what a press did. Short and without verbs where it can be, so that no language has to
 *  agree with a thing. Dutch and English are here, the other languages in the files beside this one. */
import asia from './board-messages-asia.js';
import middle from './board-messages-middle.js';
import west from './board-messages-west.js';

export default {
  nl: {
    board: 'Speelbord', stop: '{where}: {what}', where: 'Rij {row}, plek {place}', star: 'zeester',
    with: 'zeester met {things}', asleep: '{what}, slaapt', stuck: '{what}, zit vast', up: '{what}, opgetild',
    hole: 'leeg gat', bubble: 'luchtbel bij {thing}', wood: 'hout', iron: 'ijzer', float: 'boei',
    lamp: '{thing} met lamp', list: ', ', join: '. ', picked: 'Opgetild. Vrije gaten: {n}', back: 'Teruggezet',
    moved: 'Verplaatst', gone: 'Weg: {things}', swung: 'Gedraaid: {things}', woke: 'Een zeester wordt wakker',
    popped: 'Luchtbel geknapt',
  },
  en: {
    board: 'Board', stop: '{where}: {what}', where: 'Row {row}, place {place}', star: 'starfish',
    with: 'starfish with {things}', asleep: '{what}, asleep', stuck: '{what}, stuck', up: '{what}, lifted',
    hole: 'empty hole', bubble: 'bubble by {thing}', wood: 'wood', iron: 'iron', float: 'buoy',
    lamp: '{thing} with the lamp', list: ', ', join: '. ', picked: 'Lifted. Free holes: {n}', back: 'Put back',
    moved: 'Moved', gone: 'Gone: {things}', swung: 'Turned: {things}', woke: 'A starfish wakes up',
    popped: 'Bubble popped',
  },
  ...west,
  ...middle,
  ...asia,
};
