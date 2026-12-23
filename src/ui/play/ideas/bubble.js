/**
 * @file What Pip says about the bubble (docs/onboarding.md section 5). "Luchtbel"
 * and never "bel" in Dutch, which is also the ship's bell.
 */

/** @type {import('./index.js').CoachIdea} */
export const bubble = {
  name: 'bubble',
  uses: (level) => level.pieces.some((piece) => piece.air),
  messages: {
    nl: {
      say: 'Die luchtbel tilt het ijzer op.',
      win: 'Pats! Nu zakt het.',
      popped: 'Pats! Nu is het gewoon ijzer.',
    },
    en: {
      say: 'That bubble lifts the iron.',
      win: 'Pop! Now it sinks.',
      popped: 'Pop! Now it is just iron.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => ('pop' in turn.move ? { key: 'popped' } : null),
};
