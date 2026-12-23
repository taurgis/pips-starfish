/**
 * @file What Pip says about the current (docs/onboarding.md section 5). A stuck level has the common
 * words.
 */

/** @type {import('./index.js').CoachIdea} */
export const current = {
  name: 'current',
  uses: (level) => !!level.current,
  messages: {
    nl: {
      say: 'Hier stroomt het water opzij.',
      win: 'Het hout drijft mee.',
    },
    en: {
      say: 'Here the water flows sideways.',
      win: 'The wood goes along.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  // While it is new: said when a plank is carried off, not after every move.
  turned: (turn) => (turn.freed.some(({ to }) => to === 'left' || to === 'right') ? { key: 'win' } : null),
};
