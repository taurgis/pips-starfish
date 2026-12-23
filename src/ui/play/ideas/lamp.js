/**
 * @file What Pip says about the lamp (docs/onboarding.md section 5). When it is gone the level is
 * lost though everything may still move, so that has words of its own.
 */

/** @type {import('./index.js').CoachIdea} */
export const lamp = {
  name: 'lamp',
  uses: (level) => level.lamp !== undefined,
  messages: {
    nl: {
      say: 'De lamp moet blijven hangen.',
      win: 'Lekker licht!',
      gone: 'Oei, de lamp is weg. Eén stap terug!',
    },
    en: {
      say: 'The lamp has to stay.',
      win: 'Nice and bright!',
      gone: 'Oh, the lamp is gone. One step back!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  hopeless: () => ({ key: 'gone' }),
};
