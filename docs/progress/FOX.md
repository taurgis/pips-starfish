# FOX: Pip moves as a real fox

Status: done

Pip's movements follow what real foxes and animators do ([research](../research/fox-motion.md)). His looks, size and triangles are unchanged. Under water he cheers by swimming a small round (`fox/swim.js`); the old floating leap is gone. `createPip` of the shared `Pip.js` takes one option more, `side`: which way he turns to cheer on land.

## What was checked
| What | How |
| --- | --- |
| A paw on the floor never slides | `tests/render/pip/steps.test.js`; it replaces the weaker test that his paws stay put while he sits and breathes |
| He goes through neither the wall nor the sand | His posed skin, every mood and several places to look, wet and dry, at his spot beside the board: nearest to the wall 0.2 in front of its planks' middle (front of the planks at -0.05), lowest 0.01 below the sand, where the old Pip went 0.02 |
| Start screen, wrong turn, hint, cheering, waiting, calm motion | The built game in Chromium beside the old one, 1024x768; the new one also at 375x667 |

`npm run verify` and `npm run e2e` pass.

## Seen and not changed
- After a solved level the sea is back before he cheers, so the two leaps on dry sand are hardly ever seen here. He swims instead.
- When he points, the button for help lies over part of his head. It did before this change too.

## Not checked
A real iPad or phone, Safari, a child. The end of a part and the end of the journey were not looked at by eye.

## For the other games
The files are the same in every Pip game that has this fox.
