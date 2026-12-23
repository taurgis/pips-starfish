/** @file What Pip says about the ship's bell (docs/onboarding.md section 5). */

/** @type {import('./index.js').CoachIdea} */
export const bell = {
  name: 'bell',
  uses: (level) => !!level.bell,
  messages: {
    nl: {
      say: 'Laat een stuk de bel luiden!',
      rung: 'Tingeling! De bel heeft geluid.',
      win: 'Tingeling! Goed gedaan, bel.',
      stuck: 'De bel heeft nog niet geluid. Eén stap terug!',
    },
    en: {
      say: 'Let a piece ring the bell!',
      rung: 'Ding-a-ling! The bell has rung.',
      win: 'Ding-a-ling! Well rung.',
      stuck: 'The bell has not rung yet. One step back!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.events.some((event) => event.idea === 'bell') ? { key: 'rung' } : null),
  hopeless: () => ({ key: 'stuck' }),
};
