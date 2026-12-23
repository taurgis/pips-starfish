/**
 * @file What Pip says about the anemone (docs/onboarding.md section 5). He also
 * says who has the starfish: when the sea goes out over one, and at a tap on her.
 */

/** @type {import('./index.js').CoachIdea} */
export const anemone = {
  name: 'anemone',
  uses: (level) => !!level.anemones?.length,
  messages: {
    nl: {
      say: 'Zij gaat open bij vloed.',
      win: 'De anemoon doet mee.',
      holds: 'De anemoon houdt haar vast.',
    },
    en: {
      say: 'She opens when the water comes.',
      win: 'The anemone joins in.',
      holds: 'The anemone is holding her.',
    },
    de: {
      say: 'Sie geht bei Flut auf.',
      win: 'Die Seeanemone macht mit.',
      holds: 'Die Seeanemone hält den Seestern fest.',
    },
    fr: {
      say: 'Elle s’ouvre quand l’eau monte.',
      win: 'L’anémone s’y met aussi.',
      holds: 'L’anémone retient l’étoile de mer.',
    },
    es: {
      say: 'Se abre cuando sube el agua.',
      win: 'La anémona también ayuda.',
      holds: 'La anémona sujeta a la estrella.',
    },
    pt: {
      say: 'Ela abre quando a água sobe.',
      win: 'A anêmona também ajuda.',
      holds: 'A anêmona está segurando a estrela.',
    },
    it: {
      say: 'Si apre quando sale l’acqua.',
      win: 'Anche l’anemone aiuta.',
      holds: 'L’anemone la tiene stretta.',
    },
    pl: {
      say: 'Otwiera się, gdy przychodzi woda.',
      win: 'Ukwiał też pomaga.',
      holds: 'Ukwiał trzyma rozgwiazdę.',
    },
    tr: {
      say: 'Su gelince açılır.',
      win: 'Deniz şakayığı da katılıyor.',
      holds: 'Deniz şakayığı onu tutuyor.',
    },
    id: {
      say: 'Dia mekar saat air datang.',
      win: 'Anemon ikut membantu.',
      holds: 'Anemon sedang memegangnya.',
    },
    ru: {
      say: 'Она раскрывается, когда приходит вода.',
      win: 'Актиния тоже помогает.',
      holds: 'Актиния держит звезду.',
    },
    ar: {
      say: 'تتفتّح عندما يأتي الماء.',
      win: 'شقيقة البحر تشارك أيضًا.',
      holds: 'شقيقة البحر تمسك بالنجمة.',
    },
    hi: {
      say: 'पानी आने पर यह खुलता है।',
      win: 'एनीमोन भी साथ दे रहा है।',
      holds: 'एनीमोन ने उसे पकड़ रखा है।',
    },
    'zh-Hans': {
      say: '涨水时它会张开。',
      win: '海葵也来帮忙啦。',
      holds: '海葵抓着它呢。',
    },
    ja: {
      say: '水が くると ひらくよ。',
      win: 'イソギンチャクも なかまいり。',
      holds: 'イソギンチャクが つかまえてるよ。',
    },
    ko: {
      say: '물이 차면 활짝 펴져.',
      win: '말미잘도 함께해.',
      holds: '말미잘이 붙잡고 있어.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn, level) => ('moon' in turn.move && turn.state.sea === 'ebb'
    && level.anemones.some((hole) => turn.state.stars.includes(hole)) ? { key: 'holds' } : null),
  refused: (why) => (why === 'held' ? { key: 'holds' } : null),
};
