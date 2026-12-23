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
    de: {
      say: 'Die Luftblase hebt das Eisen hoch.',
      win: 'Plopp! Jetzt sinkt es.',
      popped: 'Plopp! Jetzt ist es nur Eisen.',
    },
    fr: {
      say: 'Cette bulle soulève le fer.',
      win: 'Pop ! Maintenant il coule.',
      popped: 'Pop ! Maintenant c’est juste du fer.',
    },
    es: {
      say: 'Esa burbuja levanta el hierro.',
      win: '¡Plop! Ahora se hunde.',
      popped: '¡Plop! Ahora es solo hierro.',
    },
    pt: {
      say: 'Essa bolha levanta o ferro.',
      win: 'Ploc! Agora ele afunda.',
      popped: 'Ploc! Agora é só ferro.',
    },
    it: {
      say: 'Quella bolla solleva il ferro.',
      win: 'Pop! Ora affonda.',
      popped: 'Pop! Ora è solo ferro.',
    },
    pl: {
      say: 'Ten bąbel unosi żelazo.',
      win: 'Pyk! Teraz tonie.',
      popped: 'Pyk! Teraz to zwykłe żelazo.',
    },
    tr: {
      say: 'O baloncuk demiri kaldırıyor.',
      win: 'Pat! Şimdi batıyor.',
      popped: 'Pat! Artık sadece demir.',
    },
    id: {
      say: 'Gelembung itu mengangkat besi.',
      win: 'Pop! Sekarang tenggelam.',
      popped: 'Pop! Sekarang cuma besi biasa.',
    },
    ru: {
      say: 'Этот пузырь поднимает железо.',
      win: 'Хлоп! Теперь тонет.',
      popped: 'Хлоп! Теперь это просто железо.',
    },
    ar: {
      say: 'تلك الفقاعة ترفع الحديد.',
      win: 'بوب! الآن يغرق.',
      popped: 'بوب! صار حديدًا فقط.',
    },
    hi: {
      say: 'वह बुलबुला लोहे को उठाता है।',
      win: 'फट! अब डूबेगा।',
      popped: 'फट! अब यह बस लोहा है।',
    },
    'zh-Hans': {
      say: '那个气泡把铁托起来了。',
      win: '啪！现在它沉下去了。',
      popped: '啪！现在只是一块铁。',
    },
    ja: {
      say: 'あの あわが てつを もちあげてる。',
      win: 'パチン！こんどは しずむよ。',
      popped: 'パチン！もう ただの てつだよ。',
    },
    ko: {
      say: '저 공기 방울이 쇠를 들어 올려.',
      win: '퐁! 이제 가라앉아.',
      popped: '퐁! 이제 그냥 쇠야.',
    },
  },
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => ('pop' in turn.move ? { key: 'popped' } : null),
};
