/**
 * @file What Pip says about the sleeper (docs/onboarding.md section 5). A tap on
 * her has the common words for a sleeper, and a stuck level the common ones too.
 */

/** @type {import('./index.js').CoachIdea} */
export const sleeper = {
  name: 'sleeper',
  uses: (level) => !!level.asleep?.length,
  messages: {
    nl: {
      say: 'Eén zeester slaapt nog.',
      win: 'Bons! Goeiemorgen, zeester!',
      woken: 'Goeiemorgen, zeester!',
    },
    en: {
      say: 'One starfish is still asleep.',
      win: 'Bump! Good morning, starfish!',
      woken: 'Good morning, starfish!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.woken.length ? { key: 'woken' } : null),
};
