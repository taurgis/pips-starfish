# The tunes

Eight themes for the music engine that Pip's Wind-Ups and Pip's Fireflies share (`src/audio/music/`). **The owner has listened to all eight and approved them on 2026-12-22. Change no note without a reason.** `tunes.js` and `themes.js` take the place of those files in the engine; the engine itself stays as it is. `tests/` goes to `tests/audio/`; correct the import paths.

- **Origin.** The tunes come from tracks generated with Google Flow Music (AI). They were arranged for this game with software and by AI. We claim no rights in the tunes themselves. The game plays them with its own code; there are no recordings. The README and `THIRD_PARTY_NOTICES.txt` must keep saying this.
- **Built in:** `src/audio/music/tunes.js` and `themes.js`, with the notes unchanged and a real `themeForScene`. The tests live in `tests/audio/`. Correct a note there, not in this folder.

| Theme | Where | Mood | Beats a minute | Key |
| --- | --- | --- | --- | --- |
| `menu` | Start screen, sea map, tide pool | Curious, cosy | 88 | F |
| `reef` | Sunny reef | Playful, bouncy | 100 | C |
| `wreck` | Old shipwreck | A swaying sea song | 92 | G |
| `kelp` | Kelp forest | Flowing, in 3/4 | 82 | D |
| `grotto` | Treasure cave | Wonder, on tiptoe | 96 | C |
| `deep` | Deep sea | Calm and wide | 79 | B flat |
| `ice` | Icy sea | Clear, sparkling | 85 | B flat |
| `harbour` | Harbour at sunset | Warm, festive | 103 | C |

Measured: loudness -21.5 to -23.9 LUFS on the mix of Wind-Ups, notes 4.2 to 5.7 MB a theme (limit 6), no hole in the sound longer than 0.1 s.

Traps when a note has to change:
- The accompaniment fills gaps only from even steps. Keep tune notes on even steps before a quiet stretch.
- A 16th note sounds a little longer than written (1.4 steps) and can rub against the next beat.
- `grotto` is the heaviest theme. Another instrument in it may break the 6 MB test.

Not checked: Safari, a real phone or tablet, and the tunes together with the effects of this game. Effects take their pitch from `harmonyTonic(theme)`.
