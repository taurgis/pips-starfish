/**
 * @file What Pip says about the guard (docs/onboarding.md section 5). Nothing at the start: he speaks
 * of her when she is tapped before it is her turn, and when that turn has come.
 */

/** Whether she still has to wait, as `waits` of core/ideas/guard.js has it. */
const waits = (level, state) => state.pieces.some((pose, i) => !!pose && i !== level.guard?.piece && i !== level.lamp);

/** @type {import('./index.js').CoachIdea} */
export const guard = {
  name: 'guard',
  // No level is about her: help is counted for the puzzle, and she counts her own line.
  aside: true,
  uses: (level) => !!level.guard,
  turned: (turn, level) => (waits(level, turn.before) && !waits(level, turn.state) ? { key: 'now' } : null),
  refused: (why, level, what) => (why === 'held' && what && 'star' in what && what.star === level.guard?.hole ? { key: 'holds' } : null),
  messages: {
    nl: { holds: 'Zij wacht tot de rest weg is.', now: 'Nu mag zij ook!' },
    en: { holds: 'She waits until the rest is gone.', now: 'Now she may go too!' },
    de: { holds: 'Er wartet, bis der Rest weg ist.', now: 'Jetzt darf er auch!' },
    fr: { holds: 'Elle attend que le reste parte.', now: 'À elle maintenant !' },
    es: { holds: 'Espera a que se vaya lo demás.', now: '¡Ahora le toca a ella!' },
    pt: { holds: 'Ela espera o resto ir embora.', now: 'Agora é a vez dela!' },
    it: { holds: 'Aspetta che il resto se ne vada.', now: 'Ora tocca a lei!' },
    pl: { holds: 'Czeka, aż reszta zniknie.', now: 'Teraz jej kolej!' },
    tr: { holds: 'Gerisi gidene kadar bekliyor.', now: 'Şimdi sıra onda!' },
    id: { holds: 'Dia menunggu sampai yang lain pergi.', now: 'Sekarang giliran dia!' },
    ru: { holds: 'Она ждёт, пока уйдёт всё остальное.', now: 'Теперь и ей можно!' },
    ar: { holds: 'تنتظر حتى يذهب الباقي.', now: 'الآن جاء دورها!' },
    hi: { holds: 'वह बाकी सब के जाने तक रुकती है।', now: 'अब उसकी बारी!' },
    'zh-Hans': { holds: '别的都走了，她才走。', now: '现在轮到她啦！' },
    ja: { holds: 'ほかが なくなるまで まつよ。', now: 'こんどは このこの ばん！' },
    ko: { holds: '다른 게 다 갈 때까지 기다려.', now: '이제 얘 차례야!' },
  },
};
