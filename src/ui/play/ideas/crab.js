/**
 * @file What Pip says about the hermit crab (docs/onboarding.md section 5). She
 * walks after most moves, so nothing is said each time: her walk says it. A
 * stuck level has the common words.
 */

/** @type {import('./index.js').CoachIdea} */
export const crab = {
  name: 'crab',
  uses: (level) => level.crab !== undefined,
  messages: {
    nl: {
      say: 'De kreeft wil jouw gaatje!',
      win: 'Slim, die kreeft verhuist mee.',
    },
    en: {
      say: 'The crab wants your hole!',
      win: 'Clever, the crab moves along.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
};
