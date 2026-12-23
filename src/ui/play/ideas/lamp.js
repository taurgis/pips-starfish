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
    de: {
      say: 'Die Lampe muss hängen bleiben.',
      win: 'Schön hell!',
      gone: 'Oje, die Lampe ist weg. Zurück!',
    },
    fr: {
      say: 'La lampe doit rester accrochée.',
      win: 'Quelle belle lumière !',
      gone: 'Oh, la lampe est partie. Recule !',
    },
    es: {
      say: 'La lámpara tiene que quedarse.',
      win: '¡Qué luz más bonita!',
      gone: 'Uy, la lámpara se ha ido. ¡Atrás!',
    },
    pt: {
      say: 'O lampião precisa ficar.',
      win: 'Que luz boa!',
      gone: 'Ih, o lampião sumiu. Um passo atrás!',
    },
    it: {
      say: 'La lampada deve restare appesa.',
      win: 'Che bella luce!',
      gone: 'Ahi, la lampada è andata. Indietro!',
    },
    pl: {
      say: 'Lampa musi zostać.',
      win: 'Jak jasno!',
      gone: 'Ojej, lampa zniknęła. Krok wstecz!',
    },
    tr: {
      say: 'Lamba yerinde kalmalı.',
      win: 'Ne güzel ışık!',
      gone: 'Eyvah, lamba gitti. Bir adım geri!',
    },
    id: {
      say: 'Lampunya harus tetap tergantung.',
      win: 'Terang sekali!',
      gone: 'Aduh, lampunya hilang. Mundur selangkah!',
    },
    ru: {
      say: 'Лампа должна остаться.',
      win: 'Как светло!',
      gone: 'Ой, лампы нет. Шаг назад!',
    },
    ar: {
      say: 'يجب أن يبقى المصباح.',
      win: 'نور جميل!',
      gone: 'أوه، ذهب المصباح. خطوة إلى الخلف!',
    },
    hi: {
      say: 'लालटेन को लटके रहना है।',
      win: 'वाह, कितनी रोशनी!',
      gone: 'अरे, लालटेन गई। एक कदम पीछे!',
    },
    'zh-Hans': {
      say: '灯要一直挂着。',
      win: '好亮呀！',
      gone: '哎呀，灯掉了。退一步吧！',
    },
    ja: {
      say: 'ランプは のこして おこうね。',
      win: 'あかるいね！',
      gone: 'あっ、ランプが ない。ひとつ もどそう！',
    },
    ko: {
      say: '등불은 남아 있어야 해.',
      win: '환하고 좋다!',
      gone: '앗, 등불이 없어졌어. 한 수 뒤로!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  hopeless: () => ({ key: 'gone' }),
};
