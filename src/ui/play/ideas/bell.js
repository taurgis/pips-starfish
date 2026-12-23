/** @file What Pip says about the ship's bell (docs/onboarding.md section 5). */

/** @type {import('./index.js').CoachIdea} */
export const bell = {
  name: 'bell',
  uses: (level) => !!level.bell,
  messages: {
    nl: {
      say: 'Laat een stuk de bel luiden!',
      rung: 'Tingeling! De bel heeft geluid.',
      win: 'Tingeling! Goed gedaan, bel.',
      stuck: 'De bel heeft nog niet geluid. Eén stap terug!',
    },
    en: {
      say: 'Let a piece ring the bell!',
      rung: 'Ding-a-ling! The bell has rung.',
      win: 'Ding-a-ling! Well rung.',
      stuck: 'The bell has not rung yet. One step back!',
    },
    de: {
      say: 'Ein Teil soll die Glocke läuten!',
      rung: 'Klingeling! Die Glocke hat geläutet.',
      win: 'Klingeling! Schön geläutet.',
      stuck: 'Die Glocke hat noch nicht geläutet. Zurück!',
    },
    fr: {
      say: 'Fais sonner la cloche avec une pièce !',
      rung: 'Ding-dong ! La cloche a sonné.',
      win: 'Ding-dong ! Bien sonné.',
      stuck: 'La cloche n’a pas sonné. Un pas en arrière !',
    },
    es: {
      say: '¡Que una pieza toque la campana!',
      rung: '¡Tilín! La campana ha sonado.',
      win: '¡Tilín! Muy bien tocada.',
      stuck: 'La campana aún no ha sonado. ¡Un paso atrás!',
    },
    pt: {
      say: 'Faça uma peça tocar o sino!',
      rung: 'Blim-blom! O sino tocou.',
      win: 'Blim-blom! Bem tocado.',
      stuck: 'O sino ainda não tocou. Um passo atrás!',
    },
    it: {
      say: 'Fai suonare la campana con un pezzo!',
      rung: 'Din don! La campana ha suonato.',
      win: 'Din don! Ben suonata.',
      stuck: 'La campana non ha ancora suonato. Indietro!',
    },
    pl: {
      say: 'Niech jakaś część zadzwoni w dzwon!',
      rung: 'Dzyń-dzyń! Dzwon zadzwonił.',
      win: 'Dzyń-dzyń! Pięknie zadzwonione.',
      stuck: 'Dzwon jeszcze nie zadzwonił. Krok wstecz!',
    },
    tr: {
      say: 'Bir parça çanı çalsın!',
      rung: 'Çın çın! Çan çaldı.',
      win: 'Çın çın! Güzel çaldı.',
      stuck: 'Çan henüz çalmadı. Bir adım geri!',
    },
    id: {
      say: 'Buat satu potongan membunyikan lonceng!',
      rung: 'Ting-tong! Loncengnya berbunyi.',
      win: 'Ting-tong! Bunyinya pas.',
      stuck: 'Lonceng belum berbunyi. Mundur selangkah!',
    },
    ru: {
      say: 'Пусть деталь позвонит в колокол!',
      rung: 'Дзинь-дон! Колокол прозвенел.',
      win: 'Дзинь-дон! Отличный звон.',
      stuck: 'Колокол ещё не звенел. Шаг назад!',
    },
    ar: {
      say: 'اجعل قطعة تقرع الجرس!',
      rung: 'رنّ رنّ! قرع الجرس.',
      win: 'رنّ رنّ! أحسنت القرع.',
      stuck: 'لم يُقرع الجرس بعد. خطوة إلى الخلف!',
    },
    hi: {
      say: 'किसी टुकड़े से घंटी बजाओ!',
      rung: 'टन-टन! घंटी बज गई।',
      win: 'टन-टन! क्या घंटी बजी।',
      stuck: 'घंटी अभी नहीं बजी। एक कदम पीछे!',
    },
    'zh-Hans': {
      say: '让一块东西敲响钟！',
      rung: '叮当！钟响了。',
      win: '叮当！敲得真好。',
      stuck: '钟还没响过。退一步吧！',
    },
    ja: {
      say: 'どれかで かねを ならそう！',
      rung: 'カランカラン！かねが なったよ。',
      win: 'カランカラン！じょうずに なったね。',
      stuck: 'かねは まだ ならないよ。ひとつ もどそう！',
    },
    ko: {
      say: '조각으로 종을 울려 봐!',
      rung: '딸랑! 종이 울렸어.',
      win: '딸랑! 잘 울렸어.',
      stuck: '종이 아직 안 울렸어. 한 수 뒤로!',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.events.some((event) => event.idea === 'bell') ? { key: 'rung' } : null),
  hopeless: () => ({ key: 'stuck' }),
};
