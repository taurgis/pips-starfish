/** The words of the tide pool (`pool-words.js`). Dutch and English are here, the other languages beside this file. */
import asia from './pool-messages-asia.js';
import middle from './pool-messages-middle.js';
import west from './pool-messages-west.js';

export default {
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
      moray: 'De murene', lobster: 'De zeekreeft', jellyfish: 'De kwal', anglerfish: 'De hengelvis',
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
  ...west,
  ...middle,
  ...asia,
};
