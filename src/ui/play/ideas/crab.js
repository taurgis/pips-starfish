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
    de: {
      say: 'Der Krebs will dein Loch!',
      win: 'Schlau, der Krebs zieht mit um.',
    },
    fr: {
      say: 'Le bernard-l’ermite veut ton trou !',
      win: 'Malin, il déménage aussi.',
    },
    es: {
      say: '¡El ermitaño quiere tu agujero!',
      win: 'Listo, el ermitaño se muda también.',
    },
    pt: {
      say: 'O ermitão quer o seu buraco!',
      win: 'Esperto, o ermitão muda junto.',
    },
    it: {
      say: 'Il paguro vuole il tuo buco!',
      win: 'Furbo, il paguro trasloca anche lui.',
    },
    pl: {
      say: 'Krab pustelnik chce twoją dziurkę!',
      win: 'Sprytnie, pustelnik też się przenosi.',
    },
    tr: {
      say: 'Yengeç senin deliğini istiyor!',
      win: 'Akıllıca, yengeç de taşınıyor.',
    },
    id: {
      say: 'Kelomang mau lubangmu!',
      win: 'Pintar, kelomang ikut pindah.',
    },
    ru: {
      say: 'Рак-отшельник хочет твою дырку!',
      win: 'Умно, отшельник тоже переезжает.',
    },
    ar: {
      say: 'السلطعون الناسك يريد ثقبك!',
      win: 'ذكاء! الناسك ينتقل معك.',
    },
    hi: {
      say: 'केकड़े को तुम्हारा छेद चाहिए!',
      win: 'चतुर, केकड़ा भी घर बदलता है।',
    },
    'zh-Hans': {
      say: '寄居蟹想要你的洞！',
      win: '真聪明，寄居蟹也搬家了。',
    },
    ja: {
      say: 'ヤドカリが あなを ねらってる！',
      win: 'かしこい！ヤドカリも おひっこし。',
    },
    ko: {
      say: '소라게가 네 구멍을 원해!',
      win: '똑똑해, 소라게도 이사 가.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
};
