/**
 * @file The words of the tide pool, which two screens say: the pool itself and
 * the card after a level (docs/design.md section 8). A treasure's line says what
 * the child did, never what the child is. Dutch and English; the other languages
 * come with package TR.
 */

import { registerMessages, t } from '../../i18n/index.js';

const messages = {
  nl: {
    title: 'Pips poel',
    ebb: 'Water weg',
    flood: 'Water terug',
    newHere: 'Nieuw in Pips poel!',
    treasure: 'Een schat voor de poel!',
    done: 'Klaar voor nu',
    on: 'Verder langs de kust',
    everyone: 'Jij hebt alle dieren bevrijd!',
    animalFor: '{name}: voor level {from} tot en met {to}.',
    little: '{name}, een kleintje',
    animal: {
      octopus: 'De octopus', crab: 'De krab', turtle: 'De zeeschildpad', puffer: 'De kogelvis',
      seahorse: 'Het zeepaardje', ray: 'De rog', otter: 'De zeeotter', cuttlefish: 'De zeekat',
      moray: 'De murene', lobster: 'De kreeft', jellyfish: 'De kwal', anglerfish: 'De hengelvis',
      penguin: 'De pinguïn', seal: 'De zeehond', dolphin: 'De dolfijn', flounder: 'De platvis',
    },
    thing: {
      shortest: 'Een kompas', own: 'Een slakkenhuis', moon: 'Een maanvisje', wake: 'Een schelphoorn',
      crowd: 'Een schatkistje', double: 'Twee parels', straight: 'Een zanddollar', onward: 'Een anker',
    },
    did: {
      shortest: 'Jij nam de kortste weg!',
      own: 'Jij vond je eigen weg!',
      moon: 'Eén keer de maan was genoeg!',
      wake: 'Jij maakte de zeester wakker!',
      crowd: 'Zoveel stukken, en jij kreeg ze los!',
      double: 'Twee stukken in één keer los!',
      straight: 'Zonder één stapje terug!',
      onward: 'Jij bleef het proberen!',
    },
  },
  en: {
    title: 'Pip’s pool',
    ebb: 'Water out',
    flood: 'Water back',
    newHere: 'New in Pip’s pool!',
    treasure: 'A treasure for the pool!',
    done: 'Done for now',
    on: 'On along the coast',
    everyone: 'You set all the animals free!',
    animalFor: '{name}: for levels {from} to {to}.',
    little: '{name}, a little one',
    animal: {
      octopus: 'The octopus', crab: 'The crab', turtle: 'The sea turtle', puffer: 'The pufferfish',
      seahorse: 'The seahorse', ray: 'The ray', otter: 'The sea otter', cuttlefish: 'The cuttlefish',
      moray: 'The moray eel', lobster: 'The lobster', jellyfish: 'The jellyfish', anglerfish: 'The anglerfish',
      penguin: 'The penguin', seal: 'The seal', dolphin: 'The dolphin', flounder: 'The flounder',
    },
    thing: {
      shortest: 'A compass', own: 'A snail shell', moon: 'A moon fish', wake: 'A shell horn',
      crowd: 'A little chest', double: 'Two pearls', straight: 'A sand dollar', onward: 'An anchor',
    },
    did: {
      shortest: 'You took the shortest way!',
      own: 'You found your own way!',
      moon: 'One tap on the moon was enough!',
      wake: 'You woke the starfish!',
      crowd: 'So many pieces, and you freed them!',
      double: 'Two pieces came loose in one go!',
      straight: 'Not one step back!',
      onward: 'You kept on trying!',
    },
  },
};

registerMessages('pool', messages);

/** The name of an animal; `small` for the second of its kind. @param {string} name @param {boolean} [small] */
export function animalName(name, small = false) {
  const said = t(`pool.animal.${name}`);
  return small ? t('pool.little', { name: said }) : said;
}
