/** @file What Pip says about hooks and wheels (docs/onboarding.md section 5). */

/** Whether every odd piece of the level is a wheel: then he does not speak of a hook. */
const wheelOnly = (/** @type {import('../../../contracts.js').Level} */ level) => level.pieces
  .every((piece) => !piece.body || piece.body.line.length === 1);

/** @type {import('./index.js').CoachIdea} */
export const hook = {
  name: 'hook',
  uses: (level) => level.pieces.some((piece) => piece.body),
  messages: {
    nl: {
      say: 'Zo’n haak zwaait anders!',
      sayWheel: 'Een stuurwiel draait anders!',
      win: 'Raar ding, die haak.',
      winWheel: 'Mooi gedraaid, dat stuurwiel.',
    },
    en: {
      say: 'A hook swings differently!',
      sayWheel: 'A wheel turns differently!',
      win: 'Funny thing, that hook.',
      winWheel: 'Nicely turned, that wheel.',
    },
    de: {
      say: 'So ein Haken schwingt anders!',
      sayWheel: 'Ein Steuerrad dreht sich anders!',
      win: 'Komisches Ding, der Haken.',
      winWheel: 'Schön gedreht, das Steuerrad.',
    },
    fr: {
      say: 'Un crochet se balance autrement !',
      sayWheel: 'Une barre à roue tourne autrement !',
      win: 'Drôle de truc, ce crochet.',
      winWheel: 'Belle rotation, la barre à roue.',
    },
    es: {
      say: '¡Un gancho se balancea distinto!',
      sayWheel: '¡Un timón gira distinto!',
      win: 'Qué cosa rara, ese gancho.',
      winWheel: 'Bien girado, ese timón.',
    },
    pt: {
      say: 'Um gancho balança diferente!',
      sayWheel: 'Um timão gira diferente!',
      win: 'Coisa engraçada, esse gancho.',
      winWheel: 'Girou bem, esse timão.',
    },
    it: {
      say: 'Un gancio dondola in un altro modo!',
      sayWheel: 'Un timone gira in un altro modo!',
      win: 'Che strano, quel gancio.',
      winWheel: 'Bella girata, quel timone.',
    },
    pl: {
      say: 'Taki hak buja się inaczej!',
      sayWheel: 'Ster kręci się inaczej!',
      win: 'Dziwny ten hak.',
      winWheel: 'Ładnie się kręcił ten ster.',
    },
    tr: {
      say: 'Kanca farklı sallanır!',
      sayWheel: 'Dümen farklı döner!',
      win: 'Tuhaf şey şu kanca.',
      winWheel: 'Güzel döndü şu dümen.',
    },
    id: {
      say: 'Kait berayun dengan cara lain!',
      sayWheel: 'Roda kemudi berputar dengan cara lain!',
      win: 'Aneh juga, kait itu.',
      winWheel: 'Putaran roda kemudinya bagus.',
    },
    ru: {
      say: 'Крюк качается по-другому!',
      sayWheel: 'Штурвал крутится по-другому!',
      win: 'Чудной этот крюк.',
      winWheel: 'Ловко крутанулся штурвал.',
    },
    ar: {
      say: 'الخطّاف يتأرجح بشكل مختلف!',
      sayWheel: 'دفّة السفينة تدور بشكل مختلف!',
      win: 'شيء عجيب هذا الخطّاف.',
      winWheel: 'دارت الدفّة دورة جميلة.',
    },
    hi: {
      say: 'ऐसा काँटा अलग झूलता है!',
      sayWheel: 'जहाज़ का पहिया अलग घूमता है!',
      win: 'अजीब चीज़ है, यह काँटा।',
      winWheel: 'वाह, पहिया खूब घूमा।',
    },
    'zh-Hans': {
      say: '钩子摆起来不一样！',
      sayWheel: '舵轮转起来不一样！',
      win: '这钩子真奇怪。',
      winWheel: '舵轮转得真漂亮。',
    },
    ja: {
      say: 'かぎは ゆれかたが ちがうよ！',
      sayWheel: 'かじは まわりかたが ちがうよ！',
      win: 'へんな かたちの かぎだね。',
      winWheel: 'かじ、きれいに まわったね。',
    },
    ko: {
      say: '갈고리는 다르게 흔들려!',
      sayWheel: '배의 키는 다르게 돌아!',
      win: '참 신기한 갈고리야.',
      winWheel: '키가 멋지게 돌았어.',
    },
  },
  say: (level) => ({ key: wheelOnly(level) ? 'sayWheel' : 'say' }),
  win: (level) => ({ key: wheelOnly(level) ? 'winWheel' : 'win' }),
};
