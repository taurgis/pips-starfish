# Architecture

A Vite app without a backend: Three.js (WebGL2), plain ES modules, installable and offline through `vite-plugin-pwa`. Hosted on GitHub Pages at `/pips-starfish/`, built from the branch `main`; it was built on `develop` until it was finished. It starts as a copy of [Pip's Fireflies](https://github.com/taurgis/pips-fireflies) (section 6).

## 1. How the parts fit

```mermaid
flowchart LR
  Finger["input/"] --> Game["app/game.js"]
  Levels["levels/ (data)"] --> Session["core/session"]
  Game -- Move --> Session
  Session -- Turn --> Game
  Game --> Board["render/scene (plays the Turn)"]
  Game --> Play["ui/play (buttons, coach, card)"]
  Game --> Audio["audio/"]
  Game --> State["app/state (the save)"]
```

A move goes into `core/`, and out comes a **Turn**: everything that this move does, as data. Which pieces swing, how far and against whom, what leaves, who wakes. The board plays that Turn, the help, the coach, the clever moments and the level tools read it. The picture never decides a rule, and the rules never wait for an animation.

Because the rules are ahead of the picture, a finger is never lost. While a turn still moves it waits and `board.hurry()` lets the rest go by in under half a second (`app/answer.js`); in calm motion, and before a level changes, `board.finish()` puts everything where the state already says it is.

## 2. Contracts

[`src/contracts.js`](../src/contracts.js) holds the types and what each call means (those of the screens are written in [`src/contracts/screens.js`](../src/contracts/screens.js) and named again in `contracts.js`, so that every name is imported from there). It was there before any code, and the ten levels in `reference/rules/levels.mjs` already have its form. `npm run typecheck` checks it and every file in `src/` that names it. Changing it is a small commit of its own by the package that owns it at that moment ([plan.md](plan.md), "Shared files"), and the message names the packages it affects.

| Module | Interface |
| --- | --- |
| `core/shape.js` | `HALF` (0.34), `FOOT` (0.2), `where(piece, pose, point)`, `outline(piece)`, `distance(point, piece, pose)` (from the edge of the body), `middle(piece)`, `heading(piece, pose, about)` |
| `core/cover.js` | `coveredBy(level, state, hole, foot?)`. On its own, so that an idea can use it |
| `core/rules.js` | `start(level)` → `State`, `moves(level, state)`, `act(level, state, move)` → `Turn`, `isOpen`, `coveredBy`, `isWon`, `isLost`, `keyOf`. All take an optional `foot`, so that a level can be tested with a thicker one |
| `core/ideas/index.js` | `IDEAS: RuleIdea[]`, `ideasOf(level)` |
| `core/solver.js` | `createStudy(level, options?)` → `{ run(ms): boolean, plan(state), hopeless(state), size, … }`. It goes on where it stopped. `options.ban` leaves out a kind of move, `options.foot` changes the thickness |
| `core/session.js` | `createSession(level)` → `Session` |
| `core/help.js` | `nextHelp(level, state, study, step)` → `Help` |
| `core/feats.js` | `FEATS`, `createVisit(level, { replay })`, `earn({ part, moments, feats })` → `Earned \| null` |
| `levels/index.js` | `LEVELS`, in order and without a gap |
| `shared/campaign.js` | `LEVELS_PER_PART` (10), `PARTS` (place of each part), `partOf(id)`, `placeOf(id)`, `levelAt(part, n)`, `isOpen(id, solved)`, `nextLevel(solved, count)`, `otherLevel(solved, count)`, `completedPart(solved, id)`, `finishedParts(solved)`. The rules are pips-engine's (`shared/journey.js`, `oneBehind`) |
| `shared/animals.js` | `ANIMALS`: name, place, and which part brings it to the pool |
| `shared/{play-time,settings}.js` | The files of pips-engine at the paths they had: the sums of the play limits, the choices of the settings |
| `render/engine/Engine.js` | `createEngine(canvas, { quality })` → `Engine`. The engine itself is pips-engine's (`look/Engine.js`); this file gives it the colours, the sun and the ink lines of this game, asks for `fresh` (fresher shade, lines in the hue of their figure, and the figures' line at every quality), and passes on `describeDevice` and `rest` |
| pips-engine `look/watch-shaders.js` | A chip that refuses a shader: `paintfailed` on the canvas, and `app/recovery.js` (pips-engine's, with Pip above the words) asks for a grown-up (`draw.failed`), with the fault and the chip in small letters. No shader builds an array with a constructor, which Mali chips refuse (`tests/render/shader-rules.test.js`) |
| `render/figures/index.js` | `createStars`, `createPieces`, `createMarks` (rings, glows, the tapping hand). Each `createX(max?, { preset })` with values per item, no board logic; the calls are written there. The holes in the wall are the place's, a bubble comes with its idea |
| `render/sea/index.js` | `createSea(preset)` → `Sea` |
| `render/places/index.js` | `placeFor(name)` → `Place`, `freeScenery(object)`. A place is a recipe for `kit.js` (the steps of making it, giving it back, gluing shapes and noise come from pips-engine `world/`); how its surroundings step back behind the wreck is `mist.js`, which the board and the engine take with `engine.setPlace`. In "Extra clear" (`Board.setExtraClear`) the engine makes that mist stronger (here towards the sea itself), `mist.js` sets the edge a quarter wider rather than the engine's 1.7, the sea has no small bubbles and `scene/party.js` throws no stars |
| `render/animals/index.js` | `createAnimal(name, { preset, at, floor })` → `Animal`, `animalSteps(name, preset)` |
| `render/animals/hello.js` | `hello(animal, name, at, t, calm)`: what the waiting animal does for a tap, laid over its pose: the whole body hops and rocks about the middle of the porthole, and a limb waves. A kind's limb has one line in `HELLOS`; the porthole test measures that it stays inside and that the answer is seen at once |
| `render/pip/diver.js` | `createPip({ preset })` → `PipFigure`: this game's Pip, in his diving bubble, who moves the same on a slow device (`steady`). `pipSteps(preset)` makes his shape ahead, a part a frame. The fox himself, swimming too, is the shared engine's (`pips-engine/fox/`), the same in every Pip game that takes it: `createPip({ swim: SWIM })` |
| `render/scene/BoardScene.js` | `createBoard(engine)` → `Board` |
| `render/scene/far-whale.js` | In the deep only: a humpback that swims by far behind the submarine (pips-engine `world/life/whale.js`), with its own colours sunk into the blue, no line and no shadow. 4 draw calls, under 3,000 triangles. It rests halfway in calm motion and hides in "Extra clear" |
| `render/stage/StageView.js` | `createStage(canvas)` → `StageView`. While a level is up its canvas gives the picture buffers back (`rest`). On the start screen its canvas is the whole screen, behind the buttons, and `resize(room)` says which part is Pip's |
| `render/stage/water-light.js`, `web-texture.js`, `shades.js` | The light in the water of the start screen: shafts from above (pips-engine `look/shafts.js`), the net of light on the sand and small drifting things, all in one drawing that only adds light (`createWaterLight`), with how strong and what colour in each place (`LIGHT`). The soft shades under Pip and the animals are pips-engine's contact shade |
| `render/stage/traffic.js`, `render/stage/fish.js` | What swims past on the start screen: `createTraffic(scene)`, with who comes and how in `SWIMMERS`; the small fish and the school. One passes at a time, is made a step every third update in the quiet before it and drawn once off the canvas. A new swimmer is a `pass` pose and one line in `SWIMMERS` |
| `render/stage/pool*.js`, `ui/home/pool*.js`, `ui/play/part-end.js` | The tide pool: `createPoolScene` → `PoolScene`, with where things stand in `pool-layout.js` (no Three.js), and `createPoolScreen`. Each animal is measured as it is made and stands or swims far enough forward to stay out of the rock behind it; in a full pool neighbours swim at different depths and nearer to their own place, so that they pass and hardly touch. `part-end.js` is the card of a finished part, with its animal swimming in the canvas of the start screen (`PlayCallbacks.showPart`), or of a treasure |
| `input/TapInput.js` | `createTapInput(canvas, handlers)` → `TapInput`. `tap` and `look`: a tap and the ring without a finger |
| `app/answer.js`, `app/ending.js` | The finger and the buttons that wait while a turn moves, and the ring and tick of a touch; the animal's way out, the party and then the card |
| pips-engine `feel/` | Hurry and waiting, the party, the burst and the lean, the ring and tick, the wave between levels. Their colours and the sound of the tick are this game's (`main.js`, `render/scene/party.js`, `audio/`) |
| `app/board-stops.js`, `ui/play/board-names.js` | The named buttons over the board (pips-engine `ui/board-buttons`): where they stand, what they are called, and what a press did, said once. A press goes through `TapInput.tap`, so through the finger's own handlers |
| `ui/play/index.js`, `ui/home/index.js`, `ui/settings/index.js` | `createPlayUi`, `createHome`, `createSettings` |
| pips-engine `ui/play/`, `input/` | What the screen of a level and the keys have in all Pip games: the card after a level and the two lasting rewards, what a card says about resting, the offer of sound, the words that are the same, and the ring of the keys (`ring.js`, `ring.css`). `ui/play/{card,part-end}.js` hand it this game's pictures, words and classes; `card.css` there keeps what differs. The wait before a new button counts is pips-engine's `ui/play/settle.js` |
| `ui/home/start.js` | What is this game's on the start screen. The one canvas, the parts of the screen, the screens and the way back and the words that are the same are pips-engine's (`ui/home/`) |
| `ui/play/coach.js` | `createCoach(callbacks)`: what Pip says and when he points. The play screen knows him only by the calls written there |
| `ui/home/map.js` | `createMap` → the map. The way with its stops, the levels of a part, the way back and what is reached are those of all Pip games, from `pips-engine/ui/walk/` (`map.js`, `map.css`, `progress.js`); this file and `map.css` beside it give them this game's parts, drawings, words and colours |
| `ui/home/places/` | The pictures of the map: each place without its sky, Pip, and `places.css`. Made by `npm run map -- <this checkout>` in pips-engine from `tools/map-scenes.js`; `walk.css` of pips-engine lays them on the walk. Make them again when a place or Pip changes. Loaded with the map, kept offline |
| `audio/index.js`, `pips-engine/audio/read-aloud.js` | `createAudio()` → `Audio`, `createReader(...)` → `Reader`. How the sound is made and when it may play is the shared engine's (`pips-engine/audio/`); `audio/` holds this game's tunes, themes and effects |
| pips-engine `platform/`, `app/` | What all Pip games do alike: the loop, the guard against throwing parts, a lost or refused picture, preferences, making places ahead, play time and its limits, the button sounds, installing, updates, the back button, crash reports and the test hook. `pips-engine/platform/shell.js` is the seam: the web's version, or with the export condition `app` the one for an app, which has no installing, no updates and no crash reports |
| `app/state.js`, `merge-saves.js`, `menus.js` | The save as it is now, two tabs, a level solved and the screens around a level are pips-engine's (`app/state.js`, `levels.js`, `merge.js`, `around.js`, `menus.js`). Here: the moments a level brings, the fields two tabs may both add to, and the picture at the end of a part |
| `platform/`, `app/state.js` | `platform/store.js`: what the save holds and its key; the storage, with the backup copy, export and restore, is pips-engine's (`platform/store.js`, `save-fields.js`). `platform/{pwa,crash-reports}.js` and `app/{crash,recovery,startup-error,button-sound}.js` hand the engine what is this game's: the service worker, the DSN and the SDK, the name and the drawing above a notice, its own sounding buttons |
| `i18n/`, `ui/base/`, `ui/prompts/`, `ui/settings/` | Most of it is pips-engine's: the languages, the dialog, the sum, the notice, the turn screen, the guards for taps, the cards, the settings and the grown-ups corner, with their words. A file here passes it on or hands it what is this game's: the bar of the close button (`dialog.js`, `dialog.css`), `own-messages.js`, the emblem of a notice and the look (of the style sheets, what the games share is pips-engine's, which these files import, as `ui/home/home.css` does). A change to a shared screen is made there and reaches this game with a newer commit in `package.json` |

### Moves name holes, not starfish
Two starfish that change places give the same position, and the solver counts it as one. So a stored answer cannot say which starfish. The sketch did name them, and could point at the wrong one.

### Thinking in small pieces
To know whether a level can still be won, all positions it can reach have to be looked at: up to about 4,000, a sixth of a second on the build machine and many times that on an old iPad. So:
- `Session.think(ms)` works for at most that long and goes on where it stopped. `app/game.js` calls it with 4 ms per frame, and with 12 when nothing moves and no finger is down.
- One study per level is enough. It holds the answer for every position, also after a step back.
- `hopeless` is null until it is known. The game waits for the picture of the move before it says anything, so in nearly all cases the answer is there in time. It says it later when it is not. It never guesses.
- Help uses the same study and may finish a short search of its own.

### The board
`render/scene/BoardScene.js` only connects. Each of these is a part of its own:

| File | |
| --- | --- |
| `picture.js` | One picture of a state: where every piece, starfish and sign is. No memory of its own. Also the stir of what hangs free |
| `frame.js` | One frame: the state is painted, what moves is laid over it in a fixed order, and everyone looks at what happens |
| `turning.js`, `motion.js`, pips-engine `world/timeline.js` | Plays a Turn: the starfish goes, pieces swing and knock, the waterline passes and wood starts, each with its cue. The curves of all movement |
| `leaving.js` | A piece that nothing holds floats up or sinks |
| `fingers.js` | Lifting, carrying, leaning to a hole, dropping, shaking what cannot move |
| `targets.js` | Where the things are that a finger can land on, and which one is nearest |
| `glide.js` | A step back, Again and a new level, without a story |
| `fit.js` | The camera with the space of the buttons kept free, and finger to board and back |
| `models.js`, `cast.js`, `scenery.js` | What a level is made of on the screen: the figures, the place, the sea, made again when the quality changes |
| `host.js`, `friend.js` | Pip beside the board; the animal in the porthole, its wave and its way out |
| `help.js`, `teach.js` | The three steps of help and the sag of a piece that can no longer leave; the hand that shows where to tap |
| `finale.js`, `party.js` | The end of a level: the sea that comes back, the burst of stars and the lean; the clock of a hurried turn |
| `effects.js`, `prepare.js`, `rehearse.js` | Splashes, bubbles, sand; work done ahead; the first level drawn once behind the start screen |
| `props.js`, `ideas/` | One file for each idea, see below |
| pips-engine `world/guard.js`, `world/waiting.js` | A part that throws is left out and reported; who waits for something on the board |

A starfish is drawn well before the wall, so that no piece covers her face, and the camera looks from one point: drawn at the place of her hole she would be seen beside it, towards the edge of the picture. So she, the rings, the halo and the hand are drawn a little nearer to the middle, by as much as lies between them and what they are seen on (`render/figures/sight.js`). Only the drawing moves: the picture, the rules and the fingers know the hole itself. A new thing that has to be seen in a hole goes the same way.

The picture is built once a frame, in `update`. Because it is painted from the state each time, ending a movement early is only dropping what lies over it. A part that throws is left out and reported, and the turn still ends where the state says.

### The save
Key `pip-starfish.v1`, with `pip-starfish.v1.backup`.

| Field | |
| --- | --- |
| `solved: number[]` | Level numbers. The map, the next level and the animals in the pool follow from it and are not stored |
| `feats: string[]` | Clever moments, in the order they were earned |
| `newest: Earned \| null` | What was earned last |
| `help: { [idea]: number }` | How often an idea went well without help, 0 to 9. Below 2 it is fresh ([onboarding.md](onboarding.md) section 4) |
| `halfway: Halfway \| null` | The level that was left half played: the moves that lead to where it was (Step back takes the last one off), a mark of the board and one of the position, and what the visit had counted (`app/kept-level.js`). Written at every move. The move that solves it is not stored: the entry goes when the solving is stored. On another board, or when the moves now lead to another position, it is not used |
| `playLog: { [day]: [seconds, levels] }` | The days before today, the last 28 with play, for "How it is going" in the grown-ups corner. pips-engine files and merges them (`platform/play-log.js`); `app/progress.js` says what the page shows of this game |
| `muted: true`, `soundChosen`, `mix`, `locale`, `localeChosen`, `quality`, `calm`, `extraClear`, `readAloud`, `leftHanded`, `parental`, `playToday`, `crashReports: false`, `crashPromptDismissed` | As in the other games |

- **Who keeps what.** `platform/store.js` says which fields there are, in which order, and checks the half-played level. pips-engine reads and writes: `createStore` for the key, the backup, export and restore, `createFields` for the fields that every Pip game has. The order of the fields is part of the checksum: never sort them.
- **One writer.** Only `app/state.js` calls `saveStore`; a reset and an import are written by the store itself. Nobody changes the save object in place.
- **Two tabs.** What this tab added is laid on top of what the other tab stored (`app/merge-saves.js`).
- **Only its own copy.** The text that is stored or copied names the game, and the name is part of its checksum.
- **Never raise `VERSION` on its own.** Code that is still open in another tab reads another version as no save, and writes over it. A new field needs no new version.
- A new field gets a line in `sanitize()`, in `merge-saves.js` and in `resetProgress()`, with a test each.

### Water
The sea is one number: its height (`render/sea/`). `Sea.set(y)` moves it, and every material that knows the water colours what lies below that line.
- The board passes what it adds (figures, animals, Pip) through `soak(object)`: meshes on a shared material of the engine get its wet twin. A module with a material of its own calls `wet(material)`. Rings, hand and other signs stay dry. The engine's own materials never go wet, so the start screen is dry.
- `TIDE.flood` lies above the top of the picture, `TIDE.ebb` under the sand, so that the edge of the water is still seen at the bottom.
- A place is a recipe for `places/kit.js`; where Pip, the moon and the depths are is in `places/anchors.js`. `tools/places.html` shows both at any height of the sea.

### Only what moves is drawn
While something moves or has just changed, the board is drawn on every frame. Otherwise 30 times a second, and in calm motion not at all (pips-engine `look/pace.js`). Any movement the board cannot see for itself calls `board.stir(seconds)`. Shadows are redrawn with full-rate pictures and otherwise at most ten times a second.

### An animal

A kind of animal is a file in `render/animals/`, one line in `KINDS` in its `index.js` and one in `HELLOS` in `hello.js`. `octopus.js` shows all of it; `crab.js` and `puffer.js` are simpler. How a kind is made and moved (`rig.js`, `motion.js`, `parts.js`, `ribbon.js`), the turtle and the jellyfish come from pips-engine's `world/life/`, so that other Pip games can have them swim past. `moray.js` and `jellyfish.js` show long soft parts that follow where the animal has been (`ribbon.js` lays a chain along any way). `seahorse.js`, `ray.js`, `otter.js` and `cuttlefish.js` bend a body, wings or fins along bones with `lay-spine.js`. `seal.js` and `dolphin.js` are one long body whose tail goes where its head went (`long-body.js`), which also leads it out of the porthole head first. A kind is `{ long, sounds, back, fit?, mirrors?, shape(detail), moves(at, floor) }`:

| | |
| --- | --- |
| `long`, `sounds` | Seconds until it is out, at most 4.6, because the water comes back first and all of it may take five. `sounds` are the `AnimalSound`s on the way, in order |
| `back` | How far behind its own middle it reaches while it waits, negative. A test tells when it is wrong |
| `fit` | `[size, x, y]`: how much smaller it waits than it is made, and how far it moves to be in the middle of the glass. It must be inside the brass rim, ink line and small movements included. A test measures it for every animal and quality |
| `mirrors` | It lies the other way round where the way out is to the left, so `x` of `fit` turns with it (`away` in `motion.js`) |
| `shape(detail)` | A generator that gives `{ parts, chains }`, with a `yield` between the parts, so that it can be made ahead. A part is `{ name, in?, at, shapes?, details? }`: a bone, with shapes in its own coordinates. `shapes` get the ink line, `details` (pupils, cheeks, a mouth) do not. A chain is a row of bones that a `limb` bends with: arms, tails, a neck |
| `moves(at, floor)` | Gives `(bone, moment)`, which places the bones. They are at rest each time, so a pose follows from the moment alone and can be stopped, skipped and replayed. `moment.what` is `wait`, `out`, `sit`, `swim` or `pass`; `f` the seconds since it was freed; `t` the clock; `sway` how much of the small movements, less in calm motion. `pass` is for the start screen: it moves as it swims, in place, heading right, or left with `moment.dir` -1. Only those in `SWIMMERS` have it |

`rig.js` glues all parts into **one skinned mesh** and its ink line. So an animal costs three draw calls (mesh, ink, shadow) however many parts move, and no geometry changes while it moves. On High it has at most 8,000 triangles, on Balanced 4,000 (the test counts). `detail` is `ANIMAL_DETAIL` of `engine/geo.js`: a little finer than the scenery, because an animal looks a child in the eye.

- **Look up how the real one moves first,** then make it.
- **Behind the glass it is flat** (`FLAT`, a `scale.z` of 0.12): there is nothing behind a painted porthole. There is 0.1 between the glass and the first piece (`FIRST_LAYER` of `figures/layout.js`), so `rig.js` also presses a waiting animal to a quarter of its depth and gives it back in the first sixth of a second. As it gets round it comes forward. `rig.js` turns the normals of a flat part the right way, which Three.js does not do for skinned meshes.
- **Never through the brass.** The rim begins at 0.95 of the porthole and is only 0.03 thick in front of the glass, so whatever waits further out than 0.93 is stuck in it. That is what `fit` is for. On the way out `rig.js` first brings the animal in front of the rim, and only then lets it grow: whatever is further out than 0.93 is then in front of `DEPTH.front`. `tests/render/animals/porthole.test.js` measures both for every level. It also measures that nobody's feet sink under the picture: what stands nearer to the camera shows lower, so an animal that comes forward ends a little higher (`RISE` of `scene/friend.js`).
- **Never through a starfish.** Those that are left hang further out the more pieces a level had, so `scene/friend.js` brings the animal forward past them as soon as it moves. The same test plays every level to its end and measures it.
- **Starfish on the rim make room.** As it comes out, `scene/friend.js` moves every starfish near the porthole aside, outward from its middle, before the animal comes forward.
- **The porthole is open in every place.** A rope, a row of rivets or a timber of the wall may run across where a level has its porthole, so `places/opening.js` cuts it out there for that level. `tests/render/scene/porthole-clip.test.js` plays every level and measures that nothing goes through anything: the place, the starfish wherever a winning end leaves them, the pieces that stay, Pip, the lamp and the crab, which goes on moving and is met in several stances.
- **`at` is the middle of a porthole of radius 1, on the glass** (`DEPTH.glass` of `places/anchors.js`): nothing goes further back. `floor` is the sand, or the stone it sits on. The board passes the porthole's own place divided by its radius and scales a group by the radius, so that a way out can aim at a spot on the board. `sit` rests on `floor` under `at`; `swim` goes round `at`, within about 3 sideways and 2.5 up and down. To make one small, make it at `[0, 0, 0]` and scale a group around it.
- **On a board with a sea** call `soakAnimal(animal)`: it has a material of its own, which `soak` does not know.
- **A bone turned under a pressed or stretched root is lit wrongly,** because `rig.js` can only right normals along a bone's own axes. An animal that turns itself as a whole uses `turnWithin` and `settle` of `lay-spine.js`, which presses the mesh and its ink line instead.
- **Turning takes time.** Follow the way a route goes with `lag`, or a place where it doubles back makes the body flip.
- **While it is flat, turn it only in the plane of the glass** (`rotation.z`). A turn round the upright puts one side through the glass.
- **A long body that is not behind glass says so** (`loose` in `long-body.js`): in the pool and on the start screen it keeps all its depth. Without it, whatever came near z = 0 was pressed flat there too.
- **A long body never heads straight for the viewer:** there it has no side, and its shape flips. Let its way come forward and aside together.
- **The ink line of the figures** keeps above the ground for whoever stands on it. `rig.js` rests the ink far below 0, or everything below the porthole would be drawn up to its middle.
- **Test every moment.** `tests/render/animals/animals.test.js` moves every vertex through the whole way out from six portholes: nothing through the glass or the sand or out of view, and nothing jumps.
- **Look at it** on `tools/animals.html`.

## 3. An idea

**Everything of one idea is in files with its name, and one line in each `index.js`.** Taking an idea out again is deleting those, and its levels. Nothing outside these files may know an idea by name.

| Folder | What goes there |
| --- | --- |
| `src/core/ideas/<idea>.js` | The rule: a `RuleIdea` with only the hooks it needs |
| `src/render/scene/ideas/<idea>.js` | What the board shows for it: a `BoardIdea` (below) |
| `src/render/figures/<idea>.js` | A new figure, when it has one |
| `src/ui/play/ideas/<idea>.js` | Pip's words and help: a `CoachIdea`, whose form is at the top of `ui/play/ideas/index.js` |
| `src/audio/ideas/<idea>.js` | Its sounds: an object with each sound by name, in the form written at the top of `audio/sounds/board.js` (recipe, loudness target, limits). `audio/ideas/index.js` lists it |
| `tools/levels/ideas/<idea>.js` | How the finder puts it on a board, how the check plays without it and how a picture draws it: a `ToolIdea`, whose form is in `tools/levels/ideas/index.js`. A level with a field or a kind of piece that no file there claims is refused |

### How an idea is made

The sleeper (`sleeper.js` in each of these folders) shows all of it. In this order:

1. **Rule.** The `RuleIdea` with its line in `core/ideas/index.js`. Its test is `tests/core/ideas/<idea>.test.js`: random boards with the idea on them, through `compare(level, name)` of `tests/core/ideas/sketch.mjs`, which walks every position with the rules of the game and with those of the level research.
2. **Board.** The `BoardIdea`, and a figure in `render/figures/` when there is something to draw. The test is `tests/render/scene/ideas/<idea>.test.js`: the examples played upright and on its side on a board without a screen, a step back, calm motion, and `withinBudget(uses, isOwn, say)` of `budget.mjs` beside it, which puts the fullest draft with the idea on the board. Give its meshes a `name`, so that `isOwn` finds them.
3. **Sound.** Recipes in `audio/ideas/<idea>.js`. A new name goes into `SoundName` of the contract first. The board plays one with `story.cue` in `turn`; `tools/sounds.html` plays it, `node tools/sound-levels.mjs` measures it.
4. **Words.** The `CoachIdea` in `ui/play/ideas/`, with its words in all sixteen languages in the same file, and with its test in `tests/ui/play/ideas/`. The level that brings the idea has `lesson: { idea: '<idea>' }`.
5. **Level tools.** The `ToolIdea`, with `put` so that `find` can search with it.

What an idea does not find in these seams belongs to the game (`app/`): say it in your report.

### The idea on the board

A `BoardIdea` is an object in `render/scene/ideas/<idea>.js` and one line in `BOARD_IDEAS` of `ideas/index.js`, where the types are written out. Only `name` and `uses` are needed.

| | |
| --- | --- |
| `name`, `uses(level)` | Whether the level has the idea. The rest is called only then |
| `looks` | A kind of piece drawn in a way of its own, as `createPieces` takes it |
| `steps(preset, compile)` | What can be made before a level needs it, a small step at a time: shapes, and `yield* compile(object)` for the shader programs. The board runs it while it prepares a level or gets the next one ready |
| `props(level, preset)` | Things of its own, made with the level: `{ object, update?(picture, state, dt, calm), refuse?(what), dispose() }`. `object` is added to the board and put under the water with it (a material of its own stays dry, as a sign does). `update` runs once a frame and answers true while it needs every frame. `refuse` is a tap that could not do anything: `{ star: hole }` or `{ piece }` that lies in the way; true when the idea answers it itself, and the starfish then does not wiggle |
| `dress(picture, state, level, prop)` | Changes the figures of the picture, on every frame, after what moves. `prop` is what `props` gave, so that it can keep time there. `picture.bubbles[i]` moves the bubble of a piece, and the finger finds it there |
| `turn(turn, story, level)` | Its own moments when a turn plays. `story.lands` is when the starfish has landed or the bubble has popped, `story.knock(piece)` when that swinging piece comes to rest against something (or null), `story.still` when the last swing is over; `at(s, run)` and `span(from, long, k => …)` are those of `timeline.js`; `cue` is heard when it is called |

A movement that runs through `story` ends with the turn, also when a finger does not wait for it, so what it leaves behind has to come from `dress` or `update`, out of the state. A moment can also be read off the picture: while a turn plays, the picture shows what has happened so far. The sleeper wakes when her starfish in the picture does.

Nothing tells a thing on the board that the level is lost. It can ask its own rule (`lost(level, state)`) in `update`, which is how a bell or a lamp can glow while Pip says it.

The hooks were laid beside the tested sketch rules of all nine ideas. This is how each fits:

| Idea | Hooks |
| --- | --- |
| Sleeper | `holds`, `after` (a swing that `hits` her wakes her) |
| Current | `wants`, `after` (which way loose wood leaves) |
| Bubble | `wants`, `moves`, `act`, `after` |
| Bell | `start`, `pegs`, `after` (a swing `against` it), `won`, `key` |
| Lamp | `won`, `lost` |
| Hermit crab | `start`, `shuts`, `after` (walks when nothing lies over the hole), `key` |
| Float | `wants`, `turnsInMiddle`, `after` (freed in a current, it drifts that way) |
| Hook, wheel | None. `Piece.body` gives them another outline |
| Anemone | `shuts`, `holds` |
| Guard | `holds`. No level is about her, so her `CoachIdea` is `aside`: help is not counted for it, and it counts its own line |

The moon is part of the rules themselves: it is the heart of the game. So are `State.asleep` and `State.air`, which every position starts with from the level. A trial of the six ideas beside sleeper, current and bubble gives the same answers as their sketch rules with these hooks (`tests/core/later-ideas.test.js`).

A lost level has an idea's own words when its `blames` says so, or without that hook its `lost`.

## 4. Folders and import rules

Which package owns which file is in [plan.md](plan.md). Tests live in `tests/<same folder>/` and belong to the same owner.

```text
src/contracts.js        the types
src/main.js             under 200 lines: makes the parts and connects them
src/app/                level-stage, game, kept-level, touch, aim, sag, hopeless, state, menus, warm-up, and what passes this game's own to pips-engine
src/core/               shape, rules, ideas/, solver, session, help, feats
src/levels/             part-01.js to part-20.js, ten levels each, and index.js
src/shared/             facts that more than one part needs
src/render/{engine,pip,figures,animals,sea,land,places,scene,stage}/
src/input/  src/audio/  src/platform/  src/i18n/
src/ui/{base,play,home,settings,prompts}/
tools/                  levels, brand, licences, the privacy page, lint rules, meters, screens
docs/reference/         tested rules, level drafts, notes on the tunes and on Pip
```

Checked by a test from A0:
- `core/`, `levels/`, `shared/` and `i18n/` import only themselves. `core/`, `levels/` and `shared/` use no DOM, no Three.js and no `Math.random()`.
- `render/`, `audio/`, `platform/` and `input/` may use those four and `contracts.js`, not each other. `input/` gets the board as an argument. `audio/` also uses the shared engine's `pips-engine/audio/`. `render/` also uses its `look/`, `fox/` and `feel/`, `platform/` its `platform/`, and `input/` its `platform/zoom.js`.
- A folder in `ui/` may use itself, `ui/base/`, `i18n/`, `shared/` and `contracts.js`, and of pips-engine what is in its `ui/`: the shared screens and the walk of the map. Screens do not read each other's classes or texts, and nobody watches the page with a `MutationObserver`.
- Only `main.js` and `app/` import everything.
- Only the save that `platform/store.js` sets up touches `localStorage` (through pips-engine's `platform/store.js`), and nobody clears it.
- No file in `src/` is longer than 400 lines.

**Messages.** Each feature has one `messages.js` with one block per language. Where that would pass 400 lines, `messages.js` holds Dutch and English and `messages-{west,middle,asia}.js` the others (the coach and the tide pool put their own name in front). In `ui/base/`, `ui/prompts/` and `ui/settings/` the words are pips-engine's; what this game says its own way stands in `own-messages.js`. The words of the play screen that are the same in all games are pips-engine's too (`ui/play/messages.js`); `ui/play/messages.js` here holds what is this game's and merges the two. `tests/i18n/` refuses a text that is missing or extra in any language, one that fills in other names than the English one, and a plural without a form its language needs.

**Styles.** Each feature has its own CSS file. The shared variables and the dialog with its bar are in `ui/base/`; the style sheets of buttons, the sum, focus and the turn screen are pips-engine's, imported there.

**Browser tests** find buttons through `data-key`, never through text or class names.

## 5. Budgets

The floor is Safari/iOS 15 on an iPad Air 2.

| Quality | Draw calls | Triangles per frame | Pixel ratio | Shadows, ink lines |
| --- | --- | --- | --- | --- |
| High | 80 | 200,000 | up to 2 | both |
| Balanced | 60 | 100,000 | up to 2 (1.5 on an old device), at most 1.2 million pixels | shadows; ink on figures and Pip only |
| Battery saver | 40 | 40,000 | up to 1, at most 0.8 million pixels | no shadows; ink on figures and Pip only |

The counts include the shadow and ink passes, for the fullest moment: 5 pieces, 9 starfish, 11 holes, two ideas, Pip, and the largest animal on its way out. On this dark wall the engine draws each figure's line a second time, as a light edge, and the tests count that too (`render/scene/models.js` says who has it). How to share them:

| Part | Calls at most (High) | Triangles at most (High) |
| --- | --- | --- |
| Place, with the wall, holes and porthole | 8 | 60,000 |
| Sea: surface, rays, bubbles, the far bottom | 4 | 6,000 |
| Pieces: one mesh for wood, one for iron | 6 | 24,000 |
| Starfish, with their faces | 6 | 27,000 |
| Rings, hand, help, effects | 6 | 6,000 |
| Ideas | 12 | 20,000 |
| The animal | 16 | 24,000 |
| Pip | 8 | 42,000 |

Pip's share is what the round fox with a painted face needs, the same in every Pip game; the parts are at most, and the fullest board still keeps to the table above. Half of the triangles on Balanced, a fifth on Battery saver. The sea is the exception on Balanced: the far bottom is the same shape as on High, so it keeps to 6,000 there.

**The far bottom** (`render/land/`, in the sea of the board and of the tide pool): three rows of rises that fade into the water, with what stands on them (drawn with pips-engine's `world/paint.js` and `world/things.js`), one drawing without a lamp for each place, between 2,000 and 4,000 triangles. It is drawn after the things of the place, so only what they leave free is worked out, and it draws the moon again over itself (`render/sea/moon.js`), so that nothing far off covers what is tapped. A place is painted a rise a step, ahead of time (`Sea.ahead`), and kept. Battery saver has none: its backdrop draws two flat rows.

**The start screen** (`render/stage/`): at most 16 draw calls and 65,000 triangles on Balanced with the three largest animals beside Pip, under two thirds of what a level may draw (Pip is at his finest here). It fills the screen, so its sand and its painted land (`render/land/`) are drawn without a lamp; the things of the place are made with the coarsest detail, those off the canvas not at all, with an ink line on High only, and not at all on Battery saver. The soft shades are one drawing, and so is the light in the water: it adds light only, so the order in it does not matter. It moves, so it is drawn in every picture, and it stands still in calm motion. It comes up when the place is planted, not before: while the place grows every picture is drawn whole, and the light would make that slower. Battery saver and old tablets have the soft shades and no light. Land, sand and things are freed when the screen is left or the place changes. The sea over it is up only while it is drawn, because its height is one number that the board shares.

On Balanced and Battery saver what stands still (land, sand, things and weeds) is drawn once, copied to a texture and laid behind Pip in every later picture (`render/stage/print.js`); only Pip, the guests, their shades, the light in the water and what swims past are drawn again. So the weeds stand still there, what moves is always in front of the place, and a picture costs about what the bare screen with its rock did (drawn in software at 1024x768: 50 ms against 51, and 60 without the copy). On High nothing is copied: the weeds sway and the light moves over the sand. The copy is made again after a change of place, canvas or quality and after a lost canvas, and freed with the place.

- **Few layers that you can see through.** An old iPad is limited by pixels, not by triangles. The sketch laid two see-through sheets as large as the screen over everything. Here the **water colours what lies below its line in the shared material**, with the height of the sea as one number for all of them. At most one see-through sheet as large as the screen on High and Balanced, none on Battery saver. The light on the sand of the start screen is such a sheet over the sand only.
- **Pip** is one skinned mesh ([`reference/pip/`](reference/pip/README.md)) in a bubble of which only the far side of the glass is drawn. His head stays inside it and his paws stay outside, in every pose. With shadow, ink line and bubble: 6 calls and about 37,400 triangles on High, 6 and 18,600 on Balanced, 4 and 1,600 on Battery saver, where he has no line. His shadow is drawn up to where his ink line stops: his painted face is outside it, casts none that could be seen, and is one draw call of its own. A screen runs `pipSteps` before it makes him.
- **One animal moves at a time**, and only the places of its parts change. No new geometry while it moves.
- **Pieces are made once for a level.** Swinging changes a few numbers.

**Quality "Auto"** starts at Balanced on phones and tablets. A device that cannot keep the pace of its screen first gets 30 even pictures a second at full sharpness, then ×0.89, ×0.79 and ×0.63 of the pixels, and only then Battery saver (pips-engine `look/steady.js`, asked for with `pace: 'auto'`; the loop holds to `engine.beat`). A screen of 120 Hz is drawn at 60. A device that is not old and holds the pace of its screen draws Balanced 1.25 times as sharp before it tries High, where the screen has the pixels, and gives that up first when pictures get slow (pips-engine 0.20.0). It climbs only at a level load.

**No step blocks for more than 50 ms.** The first level is prepared behind the start screen, one small step per frame, and then drawn there once, one mesh a step, also what shows nothing yet (`Board.rehearse`): the shader programs of the shadows cannot be asked for ahead, and a driver does much of a program's work at its first draw. As a level is loaded, the programs of all that hangs on the board are made, hidden things too (`Engine.compile`), so that no picture waits for one while it is played, also when Play was tapped before the warm-up was done (`tests/e2e/programs.e2e.mjs`). The echo of the sound is made after the first tap, a few milliseconds at a time. At six times slower a step or two still take up to about 100 ms, and a change of animal or quality at Next can take 150 to 200. What Next will open is made ahead while the level before it is played and while its card is up (`Board.ahead`): its pieces, its animal and the scenery of its place. One level only, as the board holds one set of pieces ahead. The scenery of every place seen or made ahead is kept, at under 2 MB of geometry a place, and only another quality gives it up: the sea map can open any place, and building one at the tap took several times as long as a step may. The things of ideas (the bell) are still made at the load.

**First download** at most 1.5 MB compressed, without the crash-report code. **Notes of the music** at most 6 MB of memory per theme. How the notes sound (bodies, three tones for each seat, the playing rules of `express.js`, the room and the mix) is in `research/sound.md`.

**Fingers.** The nearest starfish, open hole or bubble within 30 CSS pixels counts, and never less than half a step between two holes. The moon is at least 64 px high, Home 52, nothing under 44.

**Board on the screen.** One step between holes is at least 58 px on 390x844, 42 on 320x568 and 37 on its side at 375 high. On a phone or tablet on its side the buttons are at the sides, so that the board gets the height; a tablet has its larger buttons from 700 by 600 px, so that an older iPad in a browser tab has them too. What that means for a finger, and what a fit per level would give, is in [research/screens.md](research/screens.md).

## 6. Where code comes from

**A0 copies Fireflies** at the newest commit of its branch `develop`, with everything in it, and then takes out what belongs to that game. The list below was made at `5b7bc3c` (2026-12-22). Fireflies is still being built: **write the commit in the report.** `npm run deadcode` finds what is left over.

| From Fireflies | Use |
| --- | --- |
| `package.json`, lock file, settings of all tools, `.githooks/`, `.github/workflows/`, `tools/{lint-rules,license}/`, `tools/{compat-lint,check-licenses,typecheck}.mjs`, `public/`, `src/polyfills.js`, `tests/{tooling,helpers}/` | As it is, with the names changed. The workflow already shares the browser tests out over three runners. Since 2026-12-28 the jobs of the workflow are pips-engine's (`.github/workflows/game.yml`), and `deploy.yml` calls them. Since 2026-12-28 the workflow's jobs and the checks in `tools/` are pips-engine's (`.github/workflows/game.yml`, `tools/check/`): what stays here names them |
| `src/{i18n,platform}/`, `src/ui/{base,settings,prompts}/`, `src/shared/`, `src/render/engine/` | As it is. Names, save key, manifest and colours change |
| `src/app/` | All of it. `game.js` follows this game's rules |
| `src/audio/` | The engine as it is; other tunes, themes and effects. Since 2026-12-26 the engine part is not a copy any more: it comes from [pips-engine](https://github.com/taurgis/pips-engine), at the commit in `package.json` |
| `src/ui/play/`, `src/ui/home/`, `src/render/stage/` | The shape: bubble, card, coach, ideas, map, one canvas |
| `src/render/scene/{timeline,effects,fit,scenery,host}.js`, `src/render/figures/` (`createParts`), `src/render/places/{kit,shapes,anchors}.js` | The method |
| `src/render/pip/` | As it is, until package PM, which put the figure of [`reference/pip/`](reference/pip/README.md) in its place. Since then he is the fox on four legs of Pip's Burrow, taken by way of Pip's Penguins. Since 2026-12-26 he is not a copy any more: the fox and the soft-toy look (`render/engine/{materials,geo}.js`) come from [pips-engine](https://github.com/taurgis/pips-engine). Since 2026-12-28 the making of the animals, the turtle and the jellyfish come from there too (`world/life/`) |
| `tools/levels*`, `tools/{gallery,places,sounds}.html`, `tools/sound-levels.mjs`, `tools/brand/`, `tests/e2e/` | The method |
| `src/core/`, `src/levels/`, `src/render/lines/`, `src/input/` | Not. `src/core/feats.js` shows the form of the clever moments |

`reference/prototype/` was the first sketch of this game's own look. The release check removed it; the history keeps it.

## 7. Traps already found

- **Shared origin.** All Pip games run on `taurgis.github.io` and share `localStorage`. Never call `clear()`. Clearing the site's data erases all of them; the privacy text has to say so.
- **Manifest.** `id: '/pips-starfish/'`, `start_url` and `scope` relative. A relative `id` is resolved against the origin, and a browser would take two games for one.
- **Updates.** Applied only while the app is hidden with no level and no dialog open, or when someone taps Update on the start screen. The message with that button floats at the bottom of the start screen (`pips-engine/ui/update`), so nothing there moves for it.
- **The first visit.** The first worker takes the page that brought it (`clientsClaim`). Without it, what that page had not loaded yet failed without a network until the game was opened again.
- **Safari storage.** A site that is not on the home screen can lose its data after seven days of Safari use without a visit. Keep the backup, and explain installing in the grown-ups corner.
- **Speech on iOS** must start inside the tap itself. Only voices with `localService` are used.
- **Sound on iOS.** The context can be interrupted or hang. The engine's `pips-engine/audio/sound.js` sees to that; `audio/index.js` only hands it this game's themes and effects.
- **Crash reports.** Sentry's own defaults send more than we want. The code stays out of a build without `VITE_SENTRY_DSN`, and that address is not set before the privacy page is there.
- **Ink line.** A shape with an ink line has to come out of `merge()` in `render/engine/geo.js`, which adds `inkNormal`, and may not be turned afterwards.
- **Ink line under what hangs.** `actorInk` keeps what starts above 0 from going under 0, for figures that stand on the ground. A shape that hangs on the wall is built below 0 and put back by a bone (`render/figures/rig.js`).
- **Depth.** The board stands upright here. Pieces lie in layers of at least 0.06 apart, or they flicker on old devices. Rings lie in front of all of them.
- **Water colour and added light.** `AdditiveBlending` disappears against a light sky at ebb. Paint light there.
- **Straight up.** A piece that hangs exactly upside down could turn either way because of a rounding error. The rule says: against the clock. Within 0.001 radians it counts as exact.
- **A starfish by number** (section 2).
- **Taps on buttons.** pips-engine's `ui/base/slid-taps.js` says the click that a browser gives up after about 15 px of sliding; its `ghost-taps.js` drops the second of two quick taps at one place on two different buttons.
- **Touch on iOS.** `touch-action: none` on the canvas, `setPointerCapture`, and no long-press menu. The canvas of the board stops `touchmove` too: a quick swipe can set off a scroll that eats the next tap.
- **The hook is weaker than the checks.** `npm run verify` has to end with exit code 0 by itself.
- **CI.** Node 22 there and here. Time limits in tests run only on a local machine.
- **The browser test takes long.** Run it in parts: `PIP_PART=1 PIP_PARTS=4 npm run e2e`.
