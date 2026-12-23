# BR: Name, icon and first picture

**Status: done.** The owner chose this icon from three: Pip behind a brass porthole with a starfish on its rim, on the sea blue of the game. The other two were a starfish that has climbed on Pip's head, and Pip in front of one large starfish. The same drawing is on the loading screen, the error screens and the sea map.

The name is "PIP'S STARFISH" drawn as outlines, with a starfish for the A and the yellow line of the other games under it. The starfish has the shape of those on the board. Everything is in `tools/brand/` and `npm run images` draws it. The method is that of `tools/brand/` in Pip's Fireflies, branch `develop`, commit `cd6775e`.

## Done when

| Line | How it was checked |
| --- | --- |
| The icon is clear at 48 px and in a round cut | Looked at it at 48 px, and at the maskable icon cut to the circle a launcher keeps: porthole, starfish and scarf stay inside |
| It cannot be mistaken for that of another Pip game | Beside the icons of the three other games: only this one has a porthole and a starfish |
| Launch pictures for iOS | 48 pictures of the loading screen, for 24 screen sizes upright and on their side, linked in `index.html`. They are not stored for offline play. One was looked at |
| All pictures come out of one command | `npm run images`: five icons, `favicon.svg`, the launch pictures and the drawings and links in `index.html`. `tests/brand/art.test.js` fails when `index.html` no longer matches |

Screenshots at 375x667, 320x568, 667x375, 768x1024 and 1024x768 of the start screen, at 375x667 and 667x375 of the loading screen, and of the sea map at 375x667 were looked at, the start screen and map in Dutch. `npm run verify` and `npm run e2e` are green.

## Lessons

No line in `docs/lessons.md` names BR. Of the general ones: the drawings are kept in one place with a test, nothing measured or photographed is in the repository, and what was not checked is said below.

## Not checked

- No real iPhone, iPad or Safari: installing, the icon on a home screen and the launch pictures.
- Android: the maskable icon on a real launcher.
- Whether a child reads the starfish as an A.
- A copy that is already installed may keep the old icon; on iOS probably until the game is added again.

## Changes in files of other packages

The name on the screens needed `src/ui/base/brand.{js,css}` and `src/ui/home/{start.js,home.css,map.css}`. `package.json` has the `images` script, the README names it, and the font notice says that the name uses its letters. `index.html` grew from 4 kB to 24 kB (6 kB compressed), mostly the drawings and the 48 links. The pictures in `public/splash/` take 6 MB in the repository; a device fetches only its own.

## For the other Pip games

Nothing new: they have this already.
