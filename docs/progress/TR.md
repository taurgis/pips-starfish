# TR: Sixteen languages

**Status: done.** Every text of the game is there in nl, fr, de, en, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja and ko: the start screen and sea map, the play screen, Pip's lines, the words of the nine ideas and of the tide pool. The settings, the questions over the start screen, the shared texts and the loading error already had all sixteen; they were read through for words left over from the game they came from, and none were found.

## Done when

| Line | How it was checked |
| --- | --- |
| From now on a test refuses a missing or extra key in any language | `tests/i18n/i18n.test.js`: every `*messages.js` under `src/ui/` and the words of every idea. It also refuses other `{names}` than the English text fills in, and a plural without a form that a count up to 200 asks for |
| Screenshots of play, solved and settings in German, Arabic, Hindi and Japanese at 375x667 without cut-off text | Looked at, not in the repository |

Beyond that, a script opened the built game in Chromium in all sixteen languages and looked for text that is off the screen, outside its button, cut, or broken inside a word (Chinese and Japanese break anywhere and were not checked for that): start screen, sea map, pool, settings, level 4, its card, a treasure card and the card of a part, at 375x667 and 320x568; and the question for grown-ups and the five parts of their corner, with the start screen, level 4, its card and the card of a part on a phone on its side (667x375).

## Changed beside new texts

| What | Why |
| --- | --- |
| Korean words no longer break in the middle: `!important` in `ui/base/variables.css` | The rule lost from components that let a word break anywhere |
| A French line no longer breaks before ! ? : or ; (`i18n/index.js` puts a non-breaking space there) | A lone "!" stood on a line of its own |
| The level button on a card is wider in Russian below 360 px (`ui/play/card.css`) | "Уровень" was cut in two |
| A card's title breaks between words in Japanese | A word of two characters was split over two lines |
| Dutch: the anglerfish is "hengelvis" for Pip too, and the lobster is "zeekreeft" in the pool too | One animal had two names, and "kreeft" is what Pip calls the hermit crab |

## Words

| | starfish | wood | iron | moon | hole |
| --- | --- | --- | --- | --- | --- |
| de | Seestern | Holz | Eisen | Mond | Loch |
| fr | étoile de mer | bois | fer | lune | trou |
| es | estrella de mar | madera | hierro | luna | agujero |
| pt | estrela-do-mar | madeira | ferro | lua | buraco |
| it | stella marina | legno | ferro | luna | buco |
| pl | rozgwiazda | drewno | żelazo | księżyc | dziurka |
| tr | deniz yıldızı | tahta | demir | ay | delik |
| id | bintang laut | kayu | besi | bulan | lubang |
| ru | морская звезда | дерево | железо | луна | дырка |
| ar | نجمة البحر | خشب | حديد | القمر | ثقب |
| hi | तारा मछली | लकड़ी | लोहा | चाँद | छेद |
| zh-Hans | 海星 | 木头 | 铁 | 月亮 | 洞 |
| ja | ヒトデ | 木 | てつ | つき | あな |
| ko | 불가사리 | 나무 | 쇠 | 달 | 구멍 |

The moon's two button words say what the water does ("Wasser weg", "L'eau part"), as in Dutch and English, and not "ebb" and "flood". Pip is written Pip, but пип in Russian, بيب in Arabic, पिप in Hindi and ピップ in Japanese. "Pip's Starfish" is not translated.

## The lessons

No line in [lessons.md](../lessons.md) names TR.

## What was not checked

- **No native speaker has read any of the fourteen new languages** (de, fr, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja, ko), nor the older settings texts in them.
- No real phone, tablet or Safari. The fonts for Cyrillic, Arabic, Hindi and East Asian text differ by device, so lines may wrap elsewhere than here.
- Not every line was seen on screen: Pip's later lines, most idea lines, the closing card after level 200, the rest and time-limit cards and the update and install screens are held by the tests of their keys only.
- Read-aloud was not listened to in any language.

## For the files of others

- **Z1:** `play.more` can no longer be seen (no level comes later); it is translated, and can go with `more` in the contract as a leftover. See [V3.md](V3.md).
- **Z1:** the page's description, the manifest and the "needs JavaScript" line are in English only, as in the other games.

## For the other Pip games

The French non-breaking space in `t()` and the Japanese rule for card titles suit every game.
