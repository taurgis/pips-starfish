# AX3 The board as buttons

## 1. Status
Status: done, but not tried on a device with Switch Control or VoiceOver.

A switch, a screen reader and the Tab key can play: a real, named button lies over every place that can be tapped. The buttons come from `ui/board-buttons` of pips-engine (design.md section 5, architecture.md section 2). A child who plays with a finger sees and feels nothing of it.

## 2. "Done when"

| Line | How it was checked |
| --- | --- |
| One level of every idea is solved with Tab and Enter | `tests/e2e/keys.mjs`, run by the three `keys-*.e2e.mjs` files, on the built game in Chromium |
| One double tap is one tap | `tests/e2e/buttons.e2e.mjs`: a click and a touch at the same place. What a real screen reader sends is not known |
| Names in 16 languages, no two alike | `tests/ui/play/board-names.test.js` builds the names of every level in every language. No native speaker has read them |
| axe is clean | No WCAG or best-practice finding on a play screen at 375 × 667 and at 1024 × 768, with and without the focus on a button. Run by hand; it is not a lasting test |
| A finger plays as before | `tests/e2e/buttons.e2e.mjs` checks that what lies under a finger on a button is the canvas, and the other browser tests play by finger as before |

## 3. Lessons
Focus on a button only shows the ring and says the name; it lifts nothing, so nothing else is read out on the way from button to button. The names count rows and places of the holes of the level, so that a hole keeps its name whatever stands in it.

## 4. Not checked
A real iPad or iPhone, Switch Control, VoiceOver, Voice Control, Safari. A child. Whether a child who cannot see the board can solve a level from these names: they say where each starfish stands and what she holds, not where the pieces reach.

## 5. For the other Pip games
The same part of the engine, with each game's own names: see "A game puts buttons over its board" in pips-engine's `docs/how-to.md`.
