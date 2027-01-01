# Game design

Players are about 7. They play on a phone or tablet, often without reading much. A level takes one to three minutes.

## 1. Decisions

| Topic | Decision |
| --- | --- |
| Type of game | Take loose pieces off a board by moving what holds them. In most of these games every piece falls down. Here **the child decides which way things go: wood floats, iron sinks, and the moon lets the sea come and go** |
| Theme and look | Starfish that hold on to an old wreck, in 3D, in the soft-toy style of Pip's Pocket Forts |
| Size | 200 levels in seven places. The first 10 come first, and a child tests them while building goes on |
| When it goes wrong | Step back, without limit. The game says at once when a level can no longer be won. No lives, no clock, no stars |
| Reward | Every level frees an animal. Something lasting only for a real achievement: an animal that comes to live in Pip's tide pool after ten levels, and a treasure for a clever moment |
| Animals | **A freed animal moves like the real animal, always.** With a calm version |
| Music | Eight tunes, approved by the owner on 2026-12-22, played by the game's own instruments |
| Languages | The 16 of the other Pip games: nl, fr, de, en, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja, ko |
| Money and data | No ads, tracking, accounts or purchases. Crash reports are off until an adult turns them on |

The owner approved the game plan on 2026-12-22. Details below that the plan did not spell out are ours and can still change.

## 2. The game in one picture

![Level 4 at flood and at ebb](reference/flood-and-ebb.jpg)

1. The child taps a starfish and then an empty hole. Dragging works too.
2. A piece that is left with one starfish swings about her. Wood swings up, iron swings down.
3. A piece without a starfish comes loose and leaves: wood drifts up, iron sinks.
4. A piece that lies over a hole keeps it closed. So the order counts.
5. A tap on the moon makes it ebb: the water goes, and everything hangs down. Another tap brings the flood back.
6. When all pieces are gone, the animal behind the porthole gets out.

On the left it is flood and the wood lies over the only free hole. On the right it is ebb, and the hole is free.

## 3. Rules

These are exact. [`reference/rules/`](reference/rules/README.md) implements them, and `node docs/reference/rules/check.mjs` runs them. Sizes are world units; holes lie one unit apart.

**Starfish.** Each sits in one hole. She can go to every hole that is open, near or far. She holds every piece that has one of its own holes exactly there (within 0.09). Two pieces can share a starfish.

**Open holes.** A hole is open when no starfish is in it and no piece lies over it. A piece lies over it when its bar, 0.34 to each side, comes within 0.2 of the middle, unless one of the piece's own holes is exactly there.

**Swinging.** A piece with two starfish or more does not move. With one it turns about her, the shortest way, until it hangs or floats still. Exactly upside down it always turns against the clock. A starfish in its path stops it, and it rests against her. Pieces never touch each other: they lie in layers. All pieces swing at once and independently.

**Wood, iron, sea.** Wood wants to point up under water and down in the air. Iron always wants to point down. At flood everything is under water, at ebb nothing is.

**The moon.** One tap changes flood into ebb or back. Always allowed, as often as the child likes, and it can be taken back like any move. The button is there only in levels with a moon.

**Leaving.** A piece without a starfish is gone for good. Several can go in one move.

**Solved** when all pieces are gone.

**The animal stays in until the end.** While a piece other than the lamp's is left, one lies over the middle of its porthole, in every position a child can reach. In some levels the pieces see to that themselves: what lies over the porthole can only leave last. In the others a **guard** holds one more piece over it: a starfish in a sailor's cap, who cannot be moved until all other pieces are gone. A hole may touch the brass of a porthole, never its glass, and a starfish at the rim hops aside as the animal comes out. Why it is so: [research/porthole.md](research/porthole.md).

### Why these rules
Measured on random boards of three pieces, by a program ([research/rules.md](research/rules.md)):
- In about a third of the boards with a moon that can be won, it is needed. A child rarely gets stuck by it.
- With two free holes nearly every board is easy. **One free hole is the norm.**
- The moon alone asks little planning: "free what you can, else tap the moon" wins most of those boards. **After level 10 the moon gets a partner.**
- A sea that rises only halfway was never needed in any board. It is out.

## 4. Later ideas

With only wood, iron and the moon 200 levels grow alike ([research/level-variety.md](research/level-variety.md)). So every part or two brings something, one at a time, first alone and easy.

All nine were chosen by the owner on 2026-12-22 and are playable in a sketch.

| Idea | First level | Level data | Exact rule | How it looks |
| --- | --- | --- | --- | --- |
| Sleeper | 11 | `asleep` | This starfish cannot be moved. She wakes when a piece comes to rest against her, and stays awake | Blue, eyes closed, little z's, breathing slowly |
| Ship's bell | 21 | `bell` | A swinging piece has to come to rest against it before all pieces are gone. It stops a piece like a starfish does. Rung once is rung | A brass bell on the wall, still dull. When rung it swings and shines |
| Hook and wheel | 31 | `piece.body` | Pieces with another body: a bent one that hangs crooked, and a round one that turns about its rim. The rules stay the same | An iron hook; a wooden steering wheel |
| Current | 51 | `current` | Under water loose wood points along the current instead of up, and drifts that way when it leaves. Iron does not care | Pale streaks with a small head that run with the water, weed at the top and foot of the wreck that leans with it. All of it ends at the waterline |
| Lamp | 61 | `lamp` | The piece with the lamp has to stay. Won when all others are gone, lost when it leaves | A burning ship's lamp that hangs under the piece, between two holes. On an upright piece it hangs on the plank itself. It flares when the others are gone; when its piece leaves it goes out and a ring glows where it hung |
| Bubble | 81 | `piece.air` | Holds iron up as if it were wood. A tap on it pops it, for good | A large bubble on the piece, away from the starfish |
| Hermit crab | 91 | `crab` | Sits in a hole and keeps it closed, but holds no piece. After every move it walks into the hole that was just left, unless a piece lies over it | An orange crab in a shell, with quick little legs |
| Float | 111 | `kind: 'float'` | Under water one end wants up and the other down, so it stands upright. In a current that end points along the water. In the air it hangs like any piece | A red end with a white band, an iron end with a ring |
| Anemone | 141 | `anemones` | A hole that is open only at flood. At ebb it closes, and holds the starfish that is in it | Pink tentacles that spread out at flood and curl in at ebb |

The moon with the sleeper is the best early pair. Every idea has to be **needed** in the levels it is in, or to defeat the simple plan.

The rules, the board and Pip's words are built so that an idea is a few files of its own ([architecture.md](architecture.md) section 3).

## 5. Playing, help and mistakes

**Fingers.**
- A tap counts for the nearest starfish, open hole or bubble within reach. The child never has to aim at the middle.
- Tapping a starfish lifts her and rings her and the holes she can go to. Tapping her again puts her back. Tapping another one lifts that one instead.
- Dragging does the same: she follows the finger, leans towards an open hole, and goes back when she is let go elsewhere.
- **Every touch is answered.** If something still swings, the finger or button waits: the rest of the turn goes by in under half a second, and then what was asked happens. The turns of a level that shows something new keep their own pace the first time. In calm motion nothing waits: what swings stands still in its place in that same frame, and the tap counts. Where nothing else answers a touch, a ring shows under it, with a very soft tick.
- A tap on the moon in the sky does what the moon button does, in a level and in the tide pool.
- A tap on the animal behind the porthole makes it hop, rock and wave a limb, far enough to be seen with a plank in front; in calm motion it leans over once. It is not a move and changes nothing; a starfish, a hole or a bubble within reach comes first.
- A tap that slides a little is still a tap.
- Pip's words stand beside him, under the board. Where there is no room there they lie over the top of the board, and then they go at the first touch.
- The buttons, the board and the start screen do not zoom under two fingers. A page that is zoomed all the same can be pinched back.
- One finger plays, and while it does, a palm or a second finger changes nothing. A finger that lands on nothing does not count as playing: a thumb may rest beside the board while another finger taps. (A button does not answer beside a resting finger: the browser makes no click for a second finger.) When the system takes the finger away, the starfish goes back.
- A tap on a button that slides a little (up to 30 px) still counts. A quick tap on what has just come in the place of the button before is dropped: a second tap on the same button counts.

**Keys, switches and screen readers.** The arrows move a ring over the board, Enter or space taps, m is the moon and Escape a step back. A real, named button also lies over every starfish, every bubble and, while a starfish is up, every free hole, so that Tab, a switch, VoiceOver and Voice Control can play (`ui/board-buttons` of pips-engine). Nobody sees them and a finger goes through them: a child who plays with a finger notices nothing.

- A name says where the place is, counted in rows from the top and from the left, then what is there: "Row 1, place 2: starfish with wood, iron", with "asleep", "stuck" or "lifted" when that is so. It never says what would solve the level.
- The button with the focus shows the same ring as the arrows.
- After a press, what happened is said once: lifted and how many holes are free, or what left and what turned. A tap that cannot do anything is explained by Pip, as for a finger.
- One double tap is one tap, also when a screen reader sends a click and a touch.

| A tap that cannot do anything | What happens |
| --- | --- |
| A closed hole while a starfish is up | The piece that lies over it shakes. "There is something in front." |
| A sleeper | She snores and wiggles, and the piece that can wake her glows. "Let a piece bump her awake!" |
| A starfish that an anemone holds | The arms grip. "The anemone is holding her." |
| The guard before her turn | She shakes her head kindly and looks at a piece that has to go first. No sound of a mistake. Pip: "She waits until the rest is gone." |
| No hole is open | The starfish comes up with her ring, no hole gets one, the moon pulses if there is one |

Never a buzzer, a cross or "wrong".

**Step back** takes back one move, a tap on the moon included, without limit. **Again** puts the level back to its start, and Step back undoes that too. Leaving a level through Home keeps the position. The last level that was left half played is still there, Step back and all, after the page was closed or loaded again: Play goes on with it when it is the next one, else it waits on the sea map.

**When it can no longer be won** the game says so at once: Pip says "This won't work any more. One step back!", and Step back lights up. The child may go on trying. This looks at all positions the level can still reach, in small pieces of time, so that nothing stutters.

**Help comes in three steps,** one for each tap on Pip:
1. The piece that can go next glows, or the one that will wake a sleeper when that comes first.
2. The starfish that has to move for it pulses, or the moon, or the bubble.
3. Pip makes that one move.

After any move of the child the steps start over. Is it hopeless, then the help is a step back. When help comes by itself: [onboarding.md](onboarding.md) section 4.

**Teaching.** [onboarding.md](onboarding.md) leads for levels 1 to 10, Pip's words, when help comes, and the form in which every later idea is introduced.

## 6. Seven places

Pip travels from the sunny reef to the harbour. In each place something else is held together.

| Place | `place` | Parts, for now | Colour and light | What is being freed | Sea | Tune |
| --- | --- | --- | --- | --- | --- | --- |
| Sunny reef | `reef` | 1-2 | Turquoise, warm sunlight | A little boat that ran aground | Flood and ebb | `reef` |
| Old shipwreck | `wreck` | 3-5 | Purple, soft rays of light | The hull with portholes | Flood and ebb | `wreck` |
| Kelp forest | `kelp` | 6-8 | Green, waving shadows | An old net with planks | Current, sometimes a moon | `kelp` |
| Treasure cave | `grotto` | 9-11 | Dark blue with gold | A large chest | Flood and ebb | `grotto` |
| Deep sea | `deep` | 12-14 | Nearly black, small lights | A small submarine | Always under water, bubbles | `deep` |
| Icy sea | `ice` | 15-17 | Light blue and white | A boat stuck in the ice | Flood and ebb | `ice` |
| Harbour | `harbour` | 18-20 | Orange, a setting sun | A jetty with ropes | Everything together | `harbour` |

A **part** is ten levels in a row. Which part lies where is provisional until package LP. In the deep sea there is no moon: a rest from the main rule.

At ebb each place shows its other face: wet sand, pools, the moon in a pale sky. The wall with the holes is calm and one step darker or lighter than wood and iron, so that both read on it. The wall, the pieces and the animals stand out from the place around them: every figure has a line in its own darker colour, on Battery saver too, and the surroundings behind step back into a thin mist. The sand stays clear.

## 7. The animals

![An octopus climbs out of its porthole](reference/octopus.jpg)

**The rule.** Every animal gets out and moves on the way the real one does. Never a stiff figure that slides away. Behind the glass it moves a little too, so that the child sees who is waiting. A new animal starts with a short description of how the real one moves, with a source, in the report of its package. Only then it is made.

| Place | Animals | How they move |
| --- | --- | --- |
| Reef | Octopus | Lays arm after arm on the rim, pulls twice, squeezes through. Swims in pushes |
| | Crab | Hooks its claws over the rim, climbs out, drops to the sand, walks sideways |
| | Turtle | Looks round first, pushes itself over the rim with its flippers, rows a round |
| | Pufferfish | Too round: bumps twice, squirts out the water that made it round, slips through, rounds out again |
| Wreck | Seahorse, ray | Upright with a fluttering fin, holding on with its tail; wings that beat slowly |
| Kelp forest | Otter, cuttlefish | Swims up to breathe, rolls on to its back and paddles; hovers on a rippling fin, then shoots backwards |
| Cave | Moray eel, lobster | Waves with its whole body; walks forward, flees backwards with flicks of the tail |
| Deep sea | Jellyfish, anglerfish | Closes and opens its bell; drifts slowly and wags its little light |
| Icy sea | Penguin, seal | Waddles, toboggans over the rim on its belly, flies under water with its wings; heaves itself through like an inchworm, swims with its hind flippers |
| Harbour | Dolphin, flounder | Goes up to breathe first, beats its tail up and down; walks on its fins, ripples along the sand and throws sand over itself |

The first four are made and approved in movement. All the others are made and have not been judged. Levels of a place show its own animals, and now and then one from before.

Made, and not yet judged by the owner: moray eel, lobster, jellyfish and anglerfish. The moray and the anglerfish are friendly ones, with big eyes, a smile and no teeth.

- **At ebb the water comes back first,** so that the animal can swim.
- **It takes at most five seconds. A tap lets the rest of it go by** in under half a second.
- **Then the party.** Stars burst from the way out and from every starfish, one after another, the camera leans in, and the card comes after about a second, or at a tap.
- **Calm:** the water is there and the animal is out, without the way there. It only sways a little. A tap ends the way out, and there are no stars and no lean; the card comes after 0.3 s.
- **One animal moves at a time,** and only the places of its parts change. Under half a millisecond a frame on the build machine; not measured on an old iPad.

## 8. Pip and rewards

Pip guides and cheers, in a diving helmet as long as he is under water. He is not a playing piece and never blames the child. His lines have at most six words in Dutch and English where possible, and at most twelve when he explains something. Everything he says is also shown. He moves as a fox does, on four legs, and the same in every Pip game that has him ([research](research/fox-motion.md)). He sits with his tail round his feet; where he points, his whole body turns, nose out and one front paw up, as a dog that points; to wave he holds one paw out before him. A paw on the floor never slides: it steps.

| When | On the dry sand | Under water, in the helmet |
| --- | --- | --- |
| For joy | His flank to the child and his head with it: two leaps as after a mouse, a play bow after each, tail going | He sinks onto the sand, pushes off, swims a small round before the child with his paws under his chest and comes down on his front paws |
| A wrong turn | A start, ears down, eyes shut for a moment, he rubs his nose over his wrist and looks up | The same, his paw outside the glass |
| Tired | A yawn, then he lies down with his chin on his paws | A yawn, then he stays up and nods |
| Wet no more | He stands up and shakes from nose to tail | |
| Waiting | He tilts his head, wags, sniffs, washes a paw, stretches | He tilts his head and wags |

When a level is solved the sea is back before he cheers, so in this game he nearly always cheers swimming. Under the glass his paws stay below it. Under water he floats and falls slower. In calm motion he is simply there.

- **Ordinary level.** The animal gets out and waves, a low card with one large Next and a small Again. No prize, no counter. A child who is still tapping sees it first: a tap does not hurry the way out at once, and the card takes none for 0.6 seconds and until the fingers have rested for half a second, at the latest after two seconds. A button that comes with a level waits 0.6 seconds too, so that a second tap does not land on it; Home and a key count at once. Play and Next go over to the level behind a wave in two colours of the sea (calm: a short fade); Again and Step back do not.
- **The tide pool.** When all ten levels of a part are solved, one of its animals comes to live in Pip's pool. A tap on the moon there makes it ebb, and they sit on the stones; at flood they swim around, each in its own way. With twenty parts and fewer animals, a kind can come twice: the second one is small.
- **Treasures.** Eight clever moments bring something for the pool, the first time only, the rarest first: a compass (the shortest way), a snail shell (a way of one's own), a moon fish (one tap on the moon), a shell horn (a sleeper woken), a little chest (many pieces), a clam with two pearls (two in one move), a sand dollar (no step back) and an anchor (kept trying). On the card stands what the child did.
- At most one of these after a level. **Nothing shows what is still missing:** no empty places, no outlines, no counts. Praise says what the child did, never what the child is.

| Treasure for | Exactly (a thinking level has 2 or 3 dots) |
| --- | --- |
| `shortest` | A level with 3 dots in the fewest moves there are, without help |
| `own` | A thinking level solved without help, with the pieces leaving in another order than in Pip's plan |
| `moon` | A thinking level with a moon, solved without help and with one tap on the moon |
| `wake` | A sleeper woken in a thinking level, without help |
| `crowd` | A thinking level with four pieces or more, without Pip making a move |
| `double` | A thinking level in which two pieces left in one move, without help |
| `straight` | A thinking level without a step back and without help |
| `onward` | Solved after it was hopeless three times, without Pip making a move |

A level that was solved before never counts as the first time. If the idea of a treasure is dropped, so is the treasure.

## 9. Screens

| Screen | Contents |
| --- | --- |
| Start | As in the other Pip games: globe, speaker and gear in the top row, Pip, the name, one large yellow Play with the level on its second line, and smaller buttons for the sea map and the tide pool. Two columns on a device on its side. Pip sits on the sand of the place of the next level, in the colours of its sea as on its boards, between its corals, weeds or crates, with painted land behind him and soft dunes with shells and pebbles in front, and up to three animals of the pool beside him. Land, sand and Pip show together; then the things grow out of the sand, and the animals swim in, each from its own side and head first where it can (a crab, a lobster and a flounder sink down from above). Once they have come in they are simply there, as they are in calm motion. Nothing stands inside him or an animal, and behind the name the place stays calm. On Battery saver there are no things; the button for the pool comes with the first animal or treasure. Now and then an animal or a small fish swims by behind it all, each in its own way, from either side, near or far, with quiet water in between. Pip follows it with eyes and head, and sometimes waves or hops. In calm motion nothing passes. In a browser tab that can show the whole screen, a button for it stands before the speaker (pips-engine `ui/base/fullscreen.js`); the settings have the same as a switch. An iPad has neither, because a drag there would leave the full screen: its settings name the home screen instead. |
| Sea map | One winding way through seven places and twenty parts, the first at the bottom: a walk up through the places themselves, each a picture of its sea floor without the wreck, that lies as a hill before the next, over the whole width. Pip sits in his diving bubble beside the part where the child is. Only parts that can be played have a sign, a lighthouse, and tapping it shows their levels. A finished part is lit: its lighthouse shines and the way past it turns solid |
| Game | Top: Home and the level. Bottom, from left to right: a small Again, Step back beside it, and the moon, large, with an arrow that shows where the water goes. Left-handed turns this round; a phone or tablet on its side has them in a column, the moon lowest. Pip stands at the edge of the board and is the button for help, with a sign at his feet that says so |
| Solved | Low card at the edge. Pip and the animal stay in view |
| End of a part | Calm. The animal swims to the pool, Pip waves, and two buttons of the same size and colour offer "Done for now" and "On along the coast" |
| End of the journey | The card of the last part to be finished: "The whole coast is free!", the whole pool with every animal and treasure, Pip cheers, and "Done for now" beside "Sea map". Nothing says that there is more |
| Tide pool | The animals and treasures that were earned, and the moon. Tapping one makes it do something and says what it was for |
| Settings, grown-ups corner | The same names, order and texts as in the other Pip games: play time, the game, saves, accessibility, about. The cross, the title and Back stay at the top while a page scrolls, and an arrow at the foot says that there is more. On a phone on its side the parts of the corner stand in one row |
| How it is going | The first part of the grown-ups corner, behind the sum, as pips-engine draws it (its `docs/parents.md`). Tiles: the minutes of the last seven days, the levels solved with a block for each place, the clever moments once there is one, and one question to ask the child. The details are behind a tap. No score, no time per level, nothing that compares. Four weeks of days, on this device only; starting again empties them |

**Which level is open.** A level is open when at most one level before it is unsolved and the first level of its part is solved. Levels 1 to 4 are the exception: they open one at a time, so that no child passes over wood, iron or the moon. A solved level stays open. The solved card offers the second open level as a small second button.

A play-time limit never stops a level. A break is only a nudge.

**A phone on its side** is not played on. A picture over everything asks to hold it upright, with one line that is also read aloud where reading aloud is on. The game stands still meanwhile and goes on where it was when the phone is turned back (`src/ui/base/turn.js`). A phone is a touch screen with a short side under 600 px; a tablet and a computer keep both ways up. Where this document or architecture.md still says "a phone on its side" about a layout, that layout is now only for a low, wide window.

## 10. Look and sound

- Soft-toy look: toon light, thin teal ink line, rounded shapes, everything made by code. No downloaded models, pictures or recordings.
- **Wood and iron differ in more than colour.** Wood is yellow with grain and a tuft of weed that always points up, and gives off small bubbles under water. Iron is blue-grey with rivets and a rim around its holes. In grey both still read.
- An open hole has a pale rim and is dark inside. When a starfish is up, the open holes get a white and green ring, and she gets the same ring, a little wider. A closed hole gets nothing.
- Swinging has weight: under water slow and springy, in the air faster. A piece that comes to rest against a starfish knocks and springs back a little. The starfish squints.
- Ebb and flood take 1.35 s and begin at the edge of the picture, so that the child sees the change come at once. Wood starts to swing when the waterline passes its starfish.
- Every sound tells something: wood and iron knock, rise and sink differently. The moon draws a long soft wash of water.
- Sound is off the first time, with one friendly invitation. Off means off, also for reading aloud. With sound off the speaker in Pip's bubble is struck through; a tap on the bubble then shows a "Sound on" button in it, and the next tap puts the sound on and reads the line. So no tap there is dead, and no sound comes unasked.
- **Extra clear,** a switch of a grown-up (settings, accessibility), off unless it is put on; on by itself where the device asks for more contrast. The surroundings of a place fade further into the sea and lose most of their colour, the edge round a piece and a starfish gets a quarter wider (on Battery saver it is wide already), no small bubbles drift through the water, and no stars burst from the way out. Nothing else changes.
- Calm motion (the system's setting or the game's own switch) stops swaying, the stars of the party, schools of fish and overshoot. Pieces still turn to where they go, in a short even movement, because that shows what happens. The sea changes in 0.4 s. Pip holds his pose: only his breath and his blinks go on.

## 11. The child test

It runs beside the build, as soon as levels 1 to 10 are online. One or two children of about 7, ten minutes, on a real phone or tablet. The adult says nothing about the rules. No photos, recordings or names. The questions: [onboarding.md](onboarding.md) section 7.

**Done on 2026-12-23: it went well, and nothing was noted that had to change.** No separate answers were written down, so what is proven is that it works as a whole, not each question by itself.
