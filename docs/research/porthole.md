# Keeping the animal in until the end

Written on 2026-12-25. The rule it led to: [level-plan.md](../level-plan.md) section 4, rule 13.

## The problem

An animal waits behind a porthole and gets out when all pieces are gone. In the levels as they first went online, the pieces did not look as if they held it in: in 179 of 200 no piece lay over the porthole at the start, and in 15 something still lay over it just before the last move. So it looked free long before it got out.

"Held in" means: a piece lies over the middle of the porthole, in **every** position a child can reach, after a detour or a mistake too, for as long as there is a piece on the board.

## What others do

Puzzle games with screws and planks settle this with a fixed order: something holds the last piece until the rest is gone.

- A goose behind screwed planks: the outer ones go first, the planks show how far you are, and the animal walks out by itself ([Goose Rescue](https://blockblast.org/goose-rescue-screw-sort)).
- A plate that keeps its screws until another one is out, and glass that shows what is under it ([bolt puzzles](https://allfun.games/guides/bolts.html)).
- Quick reading and see-through layers are what makes these games good ([a look at the genre](https://deconstructoroffun.com/blog/2026/2/20/the-screw-puzzle-gold-rush)).
- Boards can be built back from their solution, so that each one can be solved ([Taylor and Parberry](https://ianparberry.com/pubs/GAMEON-NA_METH_03.pdf)), and every position can be walked to keep only boards in which each piece counts ([a set of Rush Hour puzzles](https://www.michaelfogleman.com/rush/)).

## What was tried

| Way | Levels it works in | What happens to the puzzles |
| --- | --- | --- |
| Loose planks over the porthole, one falling with each piece | all | None change, but the planks are not pieces of the game |
| Only move the porthole | 1 | |
| Larger portholes and animals | 190 to 192 along the shortest way | After a detour the animal is free in 8 to 28% of the positions |
| Lay the pieces anew, no new rule | 116 | Every board changes, and many get shorter and easier |
| A starfish that holds the piece over the porthole to the end | all | Nearly all stay as they were; one move is added |

## What was chosen

The last two together. Where the pieces themselves can do it without making the level shorter or easier, they were laid anew: 35 levels. The other 165 got a **guard**, a starfish in a sailor's cap with one more piece over the porthole, who cannot be moved until all other pieces are gone. In 163 of those the puzzle under her is exactly the old one.

- **It is a real piece.** Wood drifts up, iron sinks, and the child makes the last move.
- **You see who waits.** The piece lies under or over the eyes of the animal, never on them.
- **You see it without colour.** The cap is a shape.
- A piece that one starfish holds in its middle stays level at flood and at ebb, whatever it is made of. That makes a guard possible everywhere.
- A starfish may sit against the brass of a porthole. Those that do hop aside as the animal comes out.

## Two eyes, not one spot

The first check looked at one spot in the middle, at the height of the eyes. Pictures of all 200 levels showed what that missed: the flounder has both eyes to one side, and a narrow piece beside the middle hid one eye of a ray or both of a cuttlefish. In 25 levels more than half of an eye was out of sight. Now the level check knows where each of the two eyes of every animal is, and `tests/render/scene/eyes.test.js` holds that table to the figures and measures every level on the real board. 39 boards changed with it, some only by where the porthole is.

A piece that only touches the edge of an animal looks as if it could just swim out, although the rule was met. In a dozen such levels the porthole moved, or the guard came instead, so that a piece goes across the body with the face free. This was judged from pictures, not by a rule.

## Not checked

- A child, and a real device.
- Whether a child understands why she waits before Pip has said so.
