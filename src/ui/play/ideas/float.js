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
    de: {
      say: 'Rot will hoch, Eisen nach unten.',
      win: 'Sie steht immer aufrecht!',
    },
    fr: {
      say: 'Le rouge monte, le fer descend.',
      win: 'Il reste toujours debout !',
    },
    es: {
      say: 'El rojo sube, el hierro baja.',
      win: '¡Siempre se queda de pie!',
    },
    pt: {
      say: 'O vermelho sobe, o ferro desce.',
      win: 'Ela sempre fica em pé!',
    },
    it: {
      say: 'Il rosso sale, il ferro scende.',
      win: 'Sta sempre dritto!',
    },
    pl: {
      say: 'Czerwone chce w górę, żelazo w dół.',
      win: 'Zawsze stoi prosto!',
    },
    tr: {
      say: 'Kırmızı yukarı, demir aşağı ister.',
      win: 'Hep dik duruyor!',
    },
    id: {
      say: 'Merah mau naik, besi mau turun.',
      win: 'Selalu berdiri tegak!',
    },
    ru: {
      say: 'Красное тянет вверх, железо вниз.',
      win: 'Всегда стоит прямо!',
    },
    ar: {
      say: 'الأحمر يريد الصعود والحديد النزول.',
      win: 'تقف منتصبة دائمًا!',
    },
    hi: {
      say: 'लाल ऊपर जाए, लोहा नीचे।',
      win: 'यह हमेशा सीधा खड़ा रहता है!',
    },
    'zh-Hans': {
      say: '红色想往上，铁想往下。',
      win: '它总是站得直直的！',
    },
    ja: {
      say: '赤は 上へ、てつは 下へ。',
      win: 'いつも まっすぐ 立つよ！',
    },
    ko: {
      say: '빨강은 위로, 쇠는 아래로.',
      win: '언제나 똑바로 서!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
};
