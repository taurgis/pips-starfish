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
    de: {
      say: 'Ein Seestern schläft noch.',
      win: 'Bums! Guten Morgen, Seestern!',
      woken: 'Guten Morgen, Seestern!',
    },
    fr: {
      say: 'Une étoile de mer dort encore.',
      win: 'Boum ! Bonjour, étoile de mer !',
      woken: 'Bonjour, étoile de mer !',
    },
    es: {
      say: 'Una estrella de mar aún duerme.',
      win: '¡Pum! ¡Buenos días, estrellita!',
      woken: '¡Buenos días, estrellita!',
    },
    pt: {
      say: 'Uma estrela-do-mar ainda dorme.',
      win: 'Pum! Bom dia, estrela-do-mar!',
      woken: 'Bom dia, estrela-do-mar!',
    },
    it: {
      say: 'Una stella marina dorme ancora.',
      win: 'Toc! Buongiorno, stellina!',
      woken: 'Buongiorno, stellina!',
    },
    pl: {
      say: 'Jedna rozgwiazda jeszcze śpi.',
      win: 'Bum! Dzień dobry, rozgwiazdo!',
      woken: 'Dzień dobry, rozgwiazdo!',
    },
    tr: {
      say: 'Bir deniz yıldızı hâlâ uyuyor.',
      win: 'Güm! Günaydın, deniz yıldızı!',
      woken: 'Günaydın, deniz yıldızı!',
    },
    id: {
      say: 'Satu bintang laut masih tidur.',
      win: 'Duk! Selamat pagi, bintang laut!',
      woken: 'Selamat pagi, bintang laut!',
    },
    ru: {
      say: 'Одна морская звезда ещё спит.',
      win: 'Бум! Доброе утро, звёздочка!',
      woken: 'Доброе утро, звёздочка!',
    },
    ar: {
      say: 'إحدى نجمات البحر ما زالت نائمة.',
      win: 'بُم! صباح الخير يا نجمة!',
      woken: 'صباح الخير يا نجمة!',
    },
    hi: {
      say: 'एक तारा मछली अभी सोई है।',
      win: 'धम्म! सुप्रभात, तारा मछली!',
      woken: 'सुप्रभात, तारा मछली!',
    },
    'zh-Hans': {
      say: '有一只海星还在睡。',
      win: '咚！早上好，海星！',
      woken: '早上好，海星！',
    },
    ja: {
      say: 'ヒトデが ひとつ ねているよ。',
      win: 'ゴツン！おはよう、ヒトデ！',
      woken: 'おはよう、ヒトデ！',
    },
    ko: {
      say: '불가사리 하나가 아직 자.',
      win: '쿵! 잘 잤니, 불가사리!',
      woken: '잘 잤니, 불가사리!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.woken.length ? { key: 'woken' } : null),
};
