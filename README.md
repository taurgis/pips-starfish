# Pip's Starfish

Who holds on to the old wreck, and who gets out first?

A 3D puzzle game for children of about 7. Starfish hold loose pieces of wood and iron. Move them one at a time: wood floats up, iron sinks, and a tap on the moon lets the sea come and go. When everything is loose, an animal swims free. No ads, no tracking, no accounts.

![The start screen, three levels and the map of the sea, on a phone](docs/pictures/screens.jpg)

**Play it:** <https://taurgis.github.io/pips-starfish/>. It works on a phone, a tablet and a computer, in 16 languages, and offline after the first visit. It can be added to the home screen. What it keeps on your device is on the [privacy page](https://taurgis.github.io/pips-starfish/privacy.html).

**Status:** all 200 levels can be played, in seven places from the sunny reef to the harbour. The first child test went well (2026-12-23); [docs/playtest.md](docs/playtest.md) says how to do one, with the first ten levels. The texts are there in all sixteen languages; no native speaker has read the translations. What the release check tried, and what it could not try, is in [docs/progress/Z1.md](docs/progress/Z1.md).

| Document | What it answers |
| --- | --- |
| [docs/how-to.md](docs/how-to.md) | Where each kind of change lives and what checks it |
| [docs/plan.md](docs/plan.md) | The work packages, their order, who owns which file and what "done" means |
| [docs/design.md](docs/design.md) | What the game is: rules, ideas, places, animals, Pip, screens |
| [docs/onboarding.md](docs/onboarding.md) | How the first levels teach wood, iron and the moon, and when Pip helps |
| [docs/playtest.md](docs/playtest.md) | How to try the first ten levels with a child (Dutch and English) |
| [docs/architecture.md](docs/architecture.md) | How the code is split, the budgets, and the contracts between the parts |
| [docs/level-plan.md](docs/level-plan.md) | 200 levels: what each part brings and when a level is good enough |
| [docs/lessons.md](docs/lessons.md) | What the earlier Pip games taught us, as requirements |
| [docs/research/](docs/research/) | Sources, measurements and what is still unproven |
| [docs/reference/](docs/reference/) | Tested rules, level drafts, and notes on the tunes and on Pip |

```bash
npm ci
npm run dev                             # play it
npm run verify                          # every check
npm run e2e                             # the browser tests
npm run levels check                    # every level against the rules of the level plan
npm run images                          # redraw the icons, launch images, name and pictures (tools/brand/)
node docs/reference/rules/check.mjs     # the rules, on the first ten levels
```

## Credits

The 3D models, places, icons and sound effects are made by the game's own code and tools. The tunes of the music themes come from tracks generated with Google Flow Music (AI). They were arranged for this game with software and by AI. We claim no rights in the tunes themselves. The game plays them with its own code; there are no recordings. Parts of the code come from [Pip's Fireflies](https://github.com/taurgis/pips-fireflies), [Pip's Wind-Ups](https://github.com/taurgis/pips-wind-ups) and [Pip's Pocket Forts](https://github.com/taurgis/pips-pocket-forts), by the same author.

## Licence

The code is released under the [MIT License](LICENSE). The name "Pip's Starfish" is not covered by that licence; please give a fork its own name.
