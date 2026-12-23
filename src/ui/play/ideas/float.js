/**
 * @file What Pip says about the float (docs/onboarding.md section 5). It is never
 * refused and never the reason why a level is lost, so these two lines are all.
 */

/** @type {import('./index.js').CoachIdea} */
export const float = {
  name: 'float',
  uses: (level) => level.pieces.some((piece) => piece.kind === 'float'),
  messages: {
    nl: {
      say: 'Rood wil omhoog, ijzer omlaag.',
      win: 'Hij staat altijd rechtop!',
    },
    en: {
      say: 'Red wants up, iron wants down.',
      win: 'It always stands up!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
};
