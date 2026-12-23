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
    de: {
      say: 'Hier fließt das Wasser zur Seite.',
      win: 'Das Holz schwimmt mit.',
    },
    fr: {
      say: 'Ici, l’eau coule sur le côté.',
      win: 'Le bois suit le courant.',
    },
    es: {
      say: 'Aquí el agua corre de lado.',
      win: 'La madera se deja llevar.',
    },
    pt: {
      say: 'Aqui a água corre para o lado.',
      win: 'A madeira vai junto.',
    },
    it: {
      say: 'Qui l’acqua scorre di lato.',
      win: 'Il legno va con la corrente.',
    },
    pl: {
      say: 'Tu woda płynie w bok.',
      win: 'Drewno płynie razem z nią.',
    },
    tr: {
      say: 'Burada su yana akıyor.',
      win: 'Tahta da akıp gidiyor.',
    },
    id: {
      say: 'Di sini air mengalir ke samping.',
      win: 'Kayunya ikut hanyut.',
    },
    ru: {
      say: 'Здесь вода течёт вбок.',
      win: 'Дерево плывёт вместе с ней.',
    },
    ar: {
      say: 'هنا يجري الماء إلى الجانب.',
      win: 'الخشب يمضي معه.',
    },
    hi: {
      say: 'यहाँ पानी बगल को बहता है।',
      win: 'लकड़ी भी साथ बह गई।',
    },
    'zh-Hans': {
      say: '这里的水往旁边流。',
      win: '木头跟着漂走啦。',
    },
    ja: {
      say: 'ここは 水が よこに ながれるよ。',
      win: '木も いっしょに ながれる。',
    },
    ko: {
      say: '여기는 물이 옆으로 흘러.',
      win: '나무도 같이 흘러가.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  // While it is new: said when a plank is carried off, not after every move.
  turned: (turn) => (turn.freed.some(({ to }) => to === 'left' || to === 'right') ? { key: 'win' } : null),
};
