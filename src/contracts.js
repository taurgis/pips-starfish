/**
 * @file Shared types and conventions (docs/architecture.md section 2).
 * One package at a time owns this file (docs/plan.md, "Shared files"). A change is a small
 * commit of its own, pushed before any code depends on it.
 *
 * The types are JSDoc only. Use them in a comment:
 * `@param {import("./contracts.js").Level} level`
 */

/* ---------------------------------------------------------------- level data */

/**
 * World units, shared by the rules, the places and the board. The board stands upright with its
 * middle at [0, 0]: x runs to the right, y up, z towards the camera. Holes lie one unit apart or
 * more, x from -2 to 2 and y from -2.5 to 2.5. Angles are in radians, against the clock.
 */
/** @typedef {[number, number]} Point  x, y */

/** The seven places, in the order of the journey. Also the names of their tunes. */
/** @typedef {'reef'|'wreck'|'kelp'|'grotto'|'deep'|'ice'|'harbour'} PlaceName */
/** Names from shared/animals.js, which says where each of them lives. */
/** @typedef {string} AnimalName */

/**
 * One loose piece. `wood` floats under water and hangs in the air, `iron` always hangs. `float` has
 * two wills: under water the end of its first hole wants up and the other end down, in the air it
 * hangs like any piece. `holes`: its own holes as it hangs at the start, from one end to the other. Its body is a bar through the first
 * and the last hole, 0.34 to each side, with round ends. `body` gives another shape: a line through
 * these points, `r` to each side (a hook is three points, a wheel one point with a large `r`).
 * `air`: a bubble holds it up, so that iron floats too, until somebody pops it.
 * Pieces lie on each other in the order of the level: the first one lowest.
 */
/** @typedef {{ kind: 'wood'|'iron'|'float', holes: Point[], body?: { line: Point[], r?: number }, air?: true }} Piece */

/** What the child can do. Holes are numbers in `Level.holes`. A move names holes and never a
 *  starfish: two starfish that change places give the same position.
 *  `moon`: the sea goes out or comes in. `pop`: the bubble of this piece. */
/** @typedef {{ from: number, to: number } | { moon: true } | { pop: number }} Move */

/** @typedef {'show'|'use'|'twist'|'breather'|'stretch'|'sly'|'mix'|'peak'|'feast'} Role */

/**
 * What a level teaches (docs/onboarding.md). `idea`: what the save keeps the help for ('kinds',
 * 'cover', 'moon', 'party', then one for each later idea). `say` and `win`: message keys of Pip's
 * line at the start and when it is solved; without them the words of the idea count. `hand`: Pip's
 * hand shows the first move at once, and the child makes it.
 */
/** @typedef {{ idea: string, say?: string, win?: string, hand?: true }} Lesson */

/**
 * `stars`: the hole of every starfish at the start. `moon`: the sea can go out and come in; without
 * it, it stays as it is. `sea`: how it stands at the start, 'flood' when left out. `window`: the
 * porthole, [x, y, radius], with `animal` behind it. `plan`: a shortest way; the checker proves it.
 * `role` is the place in the rhythm of ten, `dots` how much thinking it asks (docs/level-plan.md).
 * Each idea has an optional field here (docs/design.md section 4); without it nothing changes.
 * `asleep`: starfish by their place in `stars`. `bell`: where it hangs. `lamp`: the piece that has to
 * stay. `crab`: the hole it sits in at the start. `anemones`: the holes that close at ebb.
 * `guard`: the starfish in this hole wears a sailor's cap and cannot be moved until every piece but
 * hers (and the lamp's) is gone; `piece` is the one that she holds, over the porthole.
 */
/** @typedef {{ id: number, place: PlaceName, holes: Point[], stars: number[], pieces: Piece[],
 *              moon?: true, sea?: 'flood'|'ebb',
 *              asleep?: number[], current?: 'left'|'right',
 *              bell?: Point, lamp?: number, crab?: number, anemones?: number[],
 *              guard?: { piece: number, hole: number },
 *              window: [number, number, number], animal: AnimalName,
 *              plan: Move[], role: Role, dots: 1|2|3, lesson?: Lesson }} Level */

/* ---------------------------------------------------------------- the rules */

/** Where a piece is: how far it has turned since the start, and where its first hole is now. */
/** @typedef {[angle: number, x: number, y: number]} Pose */

/**
 * One position. Never changed in place. `stars[i]` is the hole of starfish i, so that the picture
 * can keep her colour. `pieces[i]` is null once that piece is gone. `asleep`: the holes of the
 * starfish that still sleep. `more`: what an idea has to remember, under its own name.
 */
/** @typedef {{ stars: number[], pieces: (Pose|null)[], sea: 'flood'|'ebb', air: boolean[],
 *              asleep: number[], more?: Record<string, any> }} State */

/** One piece turns about the starfish in hole `about`, over `by` radians. `hits`: the hole of the
 *  starfish it comes to rest against, or null when it hangs or floats still. `against`: the thing of
 *  an idea that it rests against instead, by the idea's name. */
/** @typedef {{ piece: number, about: number, by: number, hits: number|null, against?: string }} Swing */

/**
 * Everything one move does (`core/rules.js`). The board plays it, the help and the level tools read
 * it, so they can never disagree. `freed`: pieces that no starfish holds any more, with the way they
 * leave. `woken`: the holes of starfish that a swinging piece woke. `events`: what an idea adds.
 */
/** @typedef {{ move: Move, before: State, state: State, swings: Swing[],
 *              freed: { piece: number, to: 'up'|'down'|'left'|'right' }[], woken: number[],
 *              events: { idea: string, type: string, hole?: number, piece?: number }[],
 *              won: boolean }} Turn */

/**
 * An idea in the rules: one file in `core/ideas/` and one line in its `index.js`
 * (docs/architecture.md, "An idea"). Only what it needs. `start` gives its part of `State.more`.
 * `wants`: the way a loose piece wants to point, or null, as the angle from the starfish `about` to
 * the middle of the piece (`heading` in core/shape.js). A starfish right in the middle leaves a piece
 * as it is, unless the idea that answered says `turnsInMiddle`. `pegs`: more things a piece rests against.
 * `shuts`: this hole is closed. `holds`: the starfish in this hole cannot leave. `moves`: more moves,
 * and `act` carries them out, or changes the state after an ordinary one, before anything swings.
 * `after`: what happens when everything hangs still; it also runs when the level opens, with an empty
 * `turn.move`. Its `swings` then still hold the touches too small to be shown. `won` and `lost`: null
 * when it has no say. `key`: what tells two positions apart, when `more` alone does not.
 * `blames`: hopeless here has this idea's own words (without it: when `lost`). `foot` is handed to
 * `after`, for `coveredBy` in core/cover.js.
 */
/** @typedef {{ name: string, uses(level: Level): boolean,
 *              start?(level: Level): any,
 *              wants?(level: Level, state: State, piece: number, about: Point): number|null,
 *              pegs?(level: Level, state: State): Point[],
 *              shuts?(level: Level, state: State, hole: number): boolean,
 *              holds?(level: Level, state: State, hole: number): boolean,
 *              moves?(level: Level, state: State): Move[],
 *              act?(level: Level, state: State, move: Move): State,
 *              turnsInMiddle?: boolean,
              after?(level: Level, turn: Turn, foot?: number): Turn,
 *              won?(level: Level, state: State): boolean|null, lost?(level: Level, state: State): boolean|null,
 *              key?(level: Level, state: State): string,
              blames?(level: Level, state: State): boolean }} RuleIdea */

/**
 * Pip's help, one step further each time. 1: this piece can go next, or wakes a sleeper. 2: this starfish has to move,
 * or the moon, or a bubble. 3: the move itself, which the board then plays. `back`: it cannot be won
 * from here, so the help is a step back.
 */
/** @typedef {{ step: 1, piece: number } | { step: 2, move: { from: number } | { moon: true } | { pop: number } }
 *            | { step: 3, move: Move } | { back: true }} Help */

/**
 * One level being played (`core/session.js`). `open`: the holes that are free now. `covers`: the
 * piece that lies over a free hole, for a tap on a closed one. `canLift`: this starfish can move.
 * `play` answers null when the move is not allowed. `undo` takes back one move, without limit;
 * `again` puts everything back to the start and can itself be undone.
 * `think` looks at the positions for at most `ms` and says whether it has seen them all. Until then
 * `hopeless` can be null: not known yet. The game calls it between frames, never in one go.
 * `because`: the idea that needs its own words when it is hopeless ('bell', 'lamp'), else null.
 * `help` works out what it needs by itself, also while thinking. `stays`: the pieces that will not leave.
 * `waker`: the piece that will wake a sleeper, for a tap on her; null when it cannot be won.
 */
/** The half-played level as the save keeps it (`app/kept-level.js`): `of` marks the board it was
 *  played on, `at` the position the moves led to (missing in an older save), `seen` is what the visit
 *  had counted, `stuck` that it was already called hopeless. */
/** @typedef {{ level: number, of: string, at?: string, moves: (Move|'again')[], stuck: boolean,
 *              seen: { turns: number, taps: number, returned: boolean, step: number, stuck: number } }} Halfway */
/** @typedef {{ level: Level, readonly state: State, readonly solved: boolean,
 *              readonly open: number[], covers(hole: number): number|null, canLift(hole: number): boolean,
 *              play(move: Move): Turn | null, undo(): boolean, again(): boolean,
 *              think(ms: number): boolean, readonly hopeless: boolean|null, readonly because: string|null,
 *              help(): Help, stays?(): number[]|null, waker?(): number|null, readonly helped: number, readonly turns: number, readonly backs: number,
 *              readonly moves: readonly (Move|'again')[], readonly canUndo: boolean }} Session
 * `moves`: what leads from the start to this position, in order; Step back takes the last one off.
 */

/* ---------------------------------------------------------------- the picture */

/** @typedef {'high'|'balanced'|'saver'} QualityPreset */

/** Made by `render/engine/Engine.js`: `createEngine(canvas, { quality })`. `nextLevel` is the one
 *  moment at which automatic quality may go up. `render(false)` is a picture at the resting rate.
 *  `compile()` makes the programs of all that hangs in the scene, also what is hidden. */
/** @typedef {{ canvas: HTMLCanvasElement, renderer: any, scene: any, camera: any,
 *   readonly preset: QualityPreset, readonly width: number, readonly height: number,
 *   readonly beat: number,
 *   resize(): void, setQuality(preset: QualityPreset): void, nextLevel(): void,
 *   setBackground(color: number): void, render(lively?: boolean): void, dispose(): void, compile?(): Promise<unknown>,
 *   setPlace?(place: any): void, setExtraClear?(on: boolean): void }} Engine */

/**
 * One place of the journey (`render/places/<name>.js`). `build` gives everything that stays from
 * level to level. `front` gives what belongs to one level: the holes and the porthole in the wall.
 * `sea`: how its water looks (`sky`, `far`: upper sky and far land). `steps`: `build`, in pieces.
 * `mist`: how its surroundings step back behind the wreck (`places/mist.js`).
 * For the start screen, where there is no wall: `yard` is the sand with soft dunes, and `garden` the
 * things, weeds and litter of the place, one step at a time. `settle` gets the box of each thing and
 * says where it goes, so that nothing stands inside Pip or an animal, or null to leave it out.
 */
/** @typedef {{ name: PlaceName, build(preset: QualityPreset): any,
 *              front(level: Level, preset: QualityPreset): any,
 *              bare(): Place,
 *              sea: { deep: number, shallow: number, air: number, tides: boolean, sky?: number, far?: number },
 *              mist?: { lift: number, strength: number, grey: number },
 *              steps?(preset: QualityPreset): Iterable<() => unknown>,
 *              yard?(preset: QualityPreset): any,
 *              garden?(preset: QualityPreset, plan: GardenPlan): { steps: (() => unknown)[], build(): any } }} Place */

/** Places on the sand as `[x, z, size, turn]`. `move`: where a spot of the recipe goes on the start screen.
 *  `litter`: spots for small things over the front of the sand. `settle`: `dx`, `dz` shift a thing, `k`
 *  makes it smaller. `ink`: with a line around the things. */
/** @typedef {{ move(x: number, z: number): [number, number], litter: number[][], ink: boolean,
 *              settle(box: { min: { x: number, y: number, z: number }, max: { x: number, y: number, z: number } }):
 *                { dx: number, dz: number, k: number } | null }} GardenPlan */

/** The water of every place (`render/sea/index.js`): `createSea(preset)`. `set` puts the waterline at
 *  a height in world units. The board moves it; pieces, animals and Pip only ask `height`. `ahead`: the
 *  steps that paint the far bottom of a place to come, so that `look` has no long wait for it. */
/** @typedef {{ object: any, look(place: Place): void, ahead(place: Place): (() => unknown)[],
 *              set(y: number): void, readonly height: number,
 *              setExtraClear(on: boolean): void,
 *              update(dt: number, calm: boolean): void, dispose(): void }} Sea */

/** @typedef {'grip'|'push'|'bump'|'puff'|'splash'|'step'|'flap'|'out'} AnimalSound */
/**
 * One animal (`render/animals/<name>.js`): `createAnimal(name, { preset, at, floor })`, with `at` the
 * middle of its porthole and `floor` the height of the sand. `pose` sets every part from the time
 * alone, so it can be stopped, skipped and replayed. 'wait': behind the glass. 'out': `t` seconds
 * after it was freed, ready at `long`. 'sit' and 'swim': in the tide pool. 'pass': going by on the start
 * screen, in place, to the right or with `dir` -1 to the left; not every kind has it. `sounds`: when it
 * makes which sound on the way out. With `calm` it does not travel: it is simply there.
 */
/** @typedef {{ object: any, long: number, sounds: [number, AnimalSound][],
 *              pose(what: 'wait'|'out'|'sit'|'swim'|'pass', t: number, calm?: boolean, dir?: number): void,
 *              dispose(): void }} Animal */

/** Space in CSS pixels that the buttons take, which the camera keeps free. */
/** @typedef {{ top: number, right: number, bottom: number, left: number }} Insets */
/** A point in viewport CSS pixels, like `event.clientX` and `clientY`. */
/** @typedef {{ x: number, y: number }} ScreenPoint */

/** What a finger can land on: a starfish (by her hole), a hole, the bubble of a piece, or Pip. */
/** `moon`: the one in the sky, which does what the moon button does. `friend`: the animal behind the
 *  porthole, which waves; never a move.
 * @typedef {{ star: number } | { hole: number } | { bubble: number } | 'moon' | 'pip' | 'friend'} Target */

/** Moments the board reports while a turn plays, so that sound stays in step with the picture.
 *  'knock': a piece comes to rest against a starfish. 'up' and 'down': a piece leaves. 'sand': it
 *  falls while the sea is out. 'out': the animal makes `sound`. */
/** @typedef {'lift'|'land'|'swing'|'knock'|'up'|'down'|'sand'|'ebb'|'flood'|'wake'|'pop'|'bell'|'drift'|'shine'|'douse'|'crab'|'anemone'|'out'} Cue */

/** @typedef {'talk'|'cheer'|'point'|'oops'|'tired'|'wave'|'shake'} PipMood */

/** Pip as a figure (`render/pip/Pip.js`): `createPip({ preset })`. Package PM owns how he moves.
 *  `look`: he turns his head to this point of the world, and `point` points there; null lets him look
 *  round by himself. `wet`: how far he is under water, 0 to 1. Then he wears his diving bubble and floats a
 *  little. `hop`: one hop on top of any mood. `say`: his mouth moves for so many seconds. `busy`: he
 *  needs every frame now; waiting does not. */
/** @typedef {{ group: any, setPose(mood: PipMood|null): void, perk(): void, setCalm(calm: boolean): void,
 *              look?(at: [number, number, number]|null): void, wet?(under: number): void,
 *              hop?(height: number): void, say?(seconds: number): void, readonly busy?: boolean,
 *              update(dt: number): void, dispose(): void }} PipFigure */

/**
 * Made by `render/scene/BoardScene.js`: `createBoard(engine)`.
 * `load` shows a level in a state. `show` goes to another state without a story, for a step back.
 * `play` plays a turn and resolves when everything hangs still. `finish` puts everything where the
 * state says, at once, and the promise of `play` resolves: a finger that lands while something still
 * moves is answered straight away.
 * `lift` takes a starfish up and rings the holes she can go to; `carry` moves her with the finger and
 * says over which open hole she is; `drop` puts her back. `refuse`: a small shake of what cannot
 * move, or of the piece that lies in the way.
 * `at`: what is under the finger, the nearest one within reach. `help` points until null. `hand`
 * shows a finger that taps here until null; `sag` lowers pieces until `help(null)`.
 * `free`: the sea comes back if it is out, and the animal gets out. `skip` ends it at once.
 * `arrive` brings a new level in, within 0.45 s. `rest` ends a finished part.
 * `greet`: the animal that waits behind the porthole waves, for a tap on it.
 * `prepare` does ahead what the first level needs, in steps of at most 50 ms; `ahead` the same for a
 * place or a level that is to come, without showing it. `rehearse`, only under a cover: draw it once.
 * `lively`: something moves, every frame is drawn. Otherwise 30 pictures a second, none when `calm`.
 * Any movement the board cannot see for itself asks for frames with `stir`.
 * `hurry`: a finger or a button waits, so the rest of a move, or of the way out, goes by quicker, and
 * `hurrying` is true while it does. Not in calm motion.
 */
/** @typedef {{
 *   load(level: Level, state: State, place: Place): void, show(state: State): void,
 *   play(turn: Turn, onCue?: (cue: Cue, detail?: CueDetail) => void): Promise<void>, finish(): void,
 *   lift(hole: number, open: number[]): void, carry(x: number, y: number): number | null, drop(): void,
 *   refuse(what: { star: number } | { piece: number }): void,
 *   at(x: number, y: number): Target | null, help(help: Help | null): void, hand(at: Target | null): void, sag?(pieces: number[]): void,
 *   free(onCue?: (cue: Cue, detail?: CueDetail) => void): Promise<void>, skip(): void, party(): void,
 *   hurry(): void, readonly hurrying: boolean,
 *   arrive(newPlace?: boolean): Promise<void>, rest(): Promise<void>,
 *   screenOf(what: Target): ScreenPoint,
 *   prepare(level: Level, place: Place): Iterable<() => unknown>,
 *   ahead(place: Place, level?: Level): Iterable<() => unknown>,  rehearse?(level: Level, state: State, place: Place): Iterable<() => unknown>,
 *   setCalm(calm: boolean): void, setExtraClear(on: boolean): void, setQuality(preset: QualityPreset): void, setInsets(insets: Insets): void,
 *   greet(): void, pipMood(mood: PipMood): void, update(dt: number): void,
 *   readonly lively: boolean, readonly calm: boolean, stir(seconds?: number): void, dispose(): void
 * }} Board */
/** @typedef {{ kind?: 'wood'|'iron'|'float', piece?: number, hole?: number, sound?: AnimalSound }} CueDetail */

/** Made by `input/TapInput.js`: `createTapInput(canvas, handlers)`. One finger, others are ignored,
 *  unless `onDown` answers false: that finger landed on nothing, and the next one may take over.
 *  `onMove` only after it moved 14 CSS pixels, once a frame. `onCancel`: the system took the finger.
 *  The keyboard uses the same calls: arrows walk along `stops`, Enter or space is a tap. `tap`, `look`:
 *  a tap and the ring without a finger, for the buttons over the board. */
/** @typedef {{ onDown(x: number, y: number): boolean | void, onMove(x: number, y: number): void,
 *              onUp(x: number, y: number, moved: boolean): void, onCancel(): void,
 *              stops(): ScreenPoint[], onMoon(): void, onBack(): void }} TapHandlers */
/** @typedef {{ setEnabled(enabled: boolean): void, release(): void, dispose(): void,
 *              tap(stop: ScreenPoint): void, look(stop: ScreenPoint|null): void }} TapInput */

/** The start screen's Pip and the tide pool, in one canvas (`render/stage/StageView.js`).
 *  `showPip`: Pip in the colours of `place`, with up to three animals that live in the pool. `showPool`:
 *  all of them, sitting at ebb and swimming at flood, and the treasures (names of core/feats.js). The
 *  second, small animal of a kind is `name:small`; `arriving` swims in from the side. Called again with
 *  the same things, only the sea changes, slowly. `at`: the animal or `treasure:name` under a finger, and
 *  in the pool `moon` for the one in the sky.
 *  `act`: that one does something of its own. `resize(room)`: with `room`, in CSS pixels of the canvas,
 *  the canvas is the whole start screen: Pip keeps to `room` and animals pass by in the open water.
 *  `update` makes what a screen needs, one small step at a time, before anything moves; `settled`
 *  says that everything has come in. `setQuality`: the quality chosen in the settings. `leave`: the
 *  start screen is left, and what the place made for it is freed. `rest`: a level is up and the canvas is off
 *  the page; it gives its picture buffers back until the next `resize`. */
/** @typedef {{ showPip(place: PlaceName, animals?: AnimalName[]): void,
 *              showPool(pool: { animals: string[], treasures: string[], sea: 'flood'|'ebb', arriving?: string }): void,
 *              at(x: number, y: number): string | null, act(key?: string): void, setQuality?(choice: 'auto'|QualityPreset): void,
 *              setCalm(calm: boolean): void, update(dt: number): void, dispose(): void, leave?(): void, rest?(): void,
 *              resize(room?: { x: number, y: number, width: number, height: number } | null): void,
 *              readonly lively: boolean, readonly settled: boolean }} StageView */

/* ---------------------------------------------------------------- the screens */

/* Written in contracts/screens.js. Each name is imported from here, as before. */
/** @typedef {import('./contracts/screens.js').Earned} Earned */
/** @typedef {import('./contracts/screens.js').Rest} Rest */
/** @typedef {import('./contracts/screens.js').PlayCallbacks} PlayCallbacks */
/** @typedef {import('./contracts/screens.js').PlayUi} PlayUi */
/** @typedef {import('./contracts/screens.js').HomeCallbacks} HomeCallbacks */
/** @typedef {import('./contracts/screens.js').SettingsCallbacks} SettingsCallbacks */
/** @typedef {import('./contracts/screens.js').PromptCallbacks} PromptCallbacks */
/** @typedef {import('./contracts/screens.js').Prompts} Prompts */
/** @typedef {import('./contracts/screens.js').Screen} Screen */
/** @typedef {import('./contracts/screens.js').InstallWay} InstallWay */


/* ---------------------------------------------------------------- sound */

/** @typedef {{ canSpeak(): boolean, silenced(): boolean, hasVoice(): boolean, onVoices(listener: () => void): void,
 *              speak(text: string): void, stop(): void }} Reader */

/** @typedef {'lift'|'land'|'swing'|'knock'|'up'|'down'|'sand'|'ebb'|'flood'|'wake'|'snore'|'pop'|'bell'|'drift'|'shine'|'douse'|'crab'|'anemone'|'no'|'stuck'
 *            |'solved'|'pool'|'treasure'|'undo'|'button'|'tick'|`animal-${AnimalSound}`} SoundName */

/**
 * Made by `audio/index.js`: `createAudio()`. `keep`: play it when a sleeping context wakes, within a
 * second. `then`: what Pip says after the effect. Pip never talks over 'ebb', 'flood', 'solved',
 * 'pool' and 'treasure'. `kind` for 'swing', 'knock', 'up' and 'down': wood sounds like wood. 'snore': a tap on a sleeper. 'drift', 'shine', 'douse': current, lamp.
 */
/** @typedef {{
 *   unlock(): void, setMuted(muted: boolean): void,
 *   setVolumes(volumes: { master: number, music: number, sfx: number }): void,
 *   scene(name: 'menu'|PlaceName): void,
 *   sfx(name: SoundName, detail?: { kind?: 'wood'|'iron'|'float', keep?: boolean,
 *       then?: { text: string, mood?: PipMood } }): void,
 *   pipSay(text: string, mood?: PipMood): void, suspend(): void, resume(): void
 * }} Audio */

export {};
