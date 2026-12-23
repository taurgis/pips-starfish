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
 */
/** @typedef {{ id: number, place: PlaceName, holes: Point[], stars: number[], pieces: Piece[],
 *              moon?: true, sea?: 'flood'|'ebb',
 *              asleep?: number[], current?: 'left'|'right',
 *              bell?: Point, lamp?: number, crab?: number, anemones?: number[],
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
 * Pip's help, one step further each time. 1: this piece can go next. 2: this starfish has to move,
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
 */
/** @typedef {{ level: Level, readonly state: State, readonly solved: boolean,
 *              readonly open: number[], covers(hole: number): number|null, canLift(hole: number): boolean,
 *              play(move: Move): Turn | null, undo(): boolean, again(): boolean,
 *              think(ms: number): boolean, readonly hopeless: boolean|null, readonly because: string|null,
 *              help(): Help, stays?(): number[]|null, readonly helped: number, readonly turns: number, readonly backs: number,
 *              readonly canUndo: boolean }} Session */

/* ---------------------------------------------------------------- the picture */

/** @typedef {'high'|'balanced'|'saver'} QualityPreset */

/** Made by `render/engine/Engine.js`: `createEngine(canvas, { quality })`. `nextLevel` is the one
 *  moment at which automatic quality may go up. `render(false)` is a picture at the resting rate. */
/** @typedef {{ canvas: HTMLCanvasElement, renderer: any, scene: any, camera: any,
 *   readonly preset: QualityPreset, readonly width: number, readonly height: number,
 *   resize(): void, setQuality(preset: QualityPreset): void, nextLevel(): void,
 *   setBackground(color: number): void, render(lively?: boolean): void, dispose(): void }} Engine */

/**
 * One place of the journey (`render/places/<name>.js`). `build` gives everything that stays from
 * level to level. `front` gives what belongs to one level: the holes and the porthole in the wall.
 * `sea`: how its water looks (`sky`, `far`: upper sky and far land). `steps`: `build`, in pieces.
 */
/** @typedef {{ name: PlaceName, build(preset: QualityPreset): any,
 *              front(level: Level, preset: QualityPreset): any,
 *              sea: { deep: number, shallow: number, air: number, tides: boolean, sky?: number, far?: number },
 *              steps?(preset: QualityPreset): Iterable<() => unknown> }} Place */

/** The water of every place (`render/sea/index.js`): `createSea(preset)`. `set` puts the waterline at
 *  a height in world units. The board moves it; pieces, animals and Pip only ask `height`. */
/** @typedef {{ object: any, look(place: Place): void, set(y: number): void, readonly height: number,
 *              update(dt: number, calm: boolean): void, dispose(): void }} Sea */

/** @typedef {'grip'|'push'|'bump'|'puff'|'splash'|'step'|'flap'|'out'} AnimalSound */
/**
 * One animal (`render/animals/<name>.js`): `createAnimal(name, { preset, at, floor })`, with `at` the
 * middle of its porthole and `floor` the height of the sand. `pose` sets every part from the time
 * alone, so it can be stopped, skipped and replayed. 'wait': behind the glass. 'out': `t` seconds
 * after it was freed, ready at `long`. 'sit' and 'swim': in the tide pool. `sounds`: when it makes
 * which sound on the way out. With `calm` it does not travel: it is simply there.
 */
/** @typedef {{ object: any, long: number, sounds: [number, AnimalSound][],
 *              pose(what: 'wait'|'out'|'sit'|'swim', t: number, calm?: boolean): void,
 *              dispose(): void }} Animal */

/** Space in CSS pixels that the buttons take, which the camera keeps free. */
/** @typedef {{ top: number, right: number, bottom: number, left: number }} Insets */
/** A point in viewport CSS pixels, like `event.clientX` and `clientY`. */
/** @typedef {{ x: number, y: number }} ScreenPoint */

/** What a finger can land on: a starfish (by her hole), a hole, the bubble of a piece, or Pip. */
/** @typedef {{ star: number } | { hole: number } | { bubble: number } | 'pip'} Target */

/** Moments the board reports while a turn plays, so that sound stays in step with the picture.
 *  'knock': a piece comes to rest against a starfish. 'up' and 'down': a piece leaves. 'sand': it
 *  falls while the sea is out. 'out': the animal makes `sound`. */
/** @typedef {'lift'|'land'|'swing'|'knock'|'up'|'down'|'sand'|'ebb'|'flood'|'wake'|'pop'|'bell'|'drift'|'shine'|'douse'|'crab'|'anemone'|'out'} Cue */

/** @typedef {'talk'|'cheer'|'point'|'oops'|'tired'|'wave'|'shake'} PipMood */

/** Pip as a figure (`render/pip/Pip.js`): `createPip({ preset })`. Package PM owns how he moves.
 *  `look`: he turns his head to this point of the world, and `point` points there; null lets him look
 *  round by himself. `wet`: how far he is under water, 0 to 1. Then he wears his helmet and floats a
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
 * `prepare` does ahead what the first level needs, in steps of at most 50 ms; `ahead` the same for a
 * place or a level that is to come, without showing it. `rehearse`, only under a cover: draw it once.
 * `lively`: something moves, every frame is drawn. Otherwise 30 pictures a second, none when `calm`.
 * Any movement the board cannot see for itself asks for frames with `stir`.
 */
/** @typedef {{
 *   load(level: Level, state: State, place: Place): void, show(state: State): void,
 *   play(turn: Turn, onCue?: (cue: Cue, detail?: CueDetail) => void): Promise<void>, finish(): void,
 *   lift(hole: number, open: number[]): void, carry(x: number, y: number): number | null, drop(): void,
 *   refuse(what: { star: number } | { piece: number }): void,
 *   at(x: number, y: number): Target | null, help(help: Help | null): void, hand(at: Target | null): void, sag?(pieces: number[]): void,
 *   free(onCue?: (cue: Cue, detail?: CueDetail) => void): Promise<void>, skip(): void, party(): void,
 *   arrive(newPlace?: boolean): Promise<void>, rest(): Promise<void>,
 *   screenOf(what: Target): ScreenPoint,
 *   prepare(level: Level, place: Place): Iterable<() => unknown>,
 *   ahead(place: Place, level?: Level): Iterable<() => unknown>,  rehearse?(level: Level, state: State, place: Place): Iterable<() => unknown>,
 *   setCalm(calm: boolean): void, setQuality(preset: QualityPreset): void, setInsets(insets: Insets): void,
 *   pipMood(mood: PipMood): void, update(dt: number): void,
 *   readonly lively: boolean, readonly calm: boolean, stir(seconds?: number): void, dispose(): void
 * }} Board */
/** @typedef {{ kind?: 'wood'|'iron'|'float', piece?: number, hole?: number, sound?: AnimalSound }} CueDetail */

/** Made by `input/TapInput.js`: `createTapInput(canvas, handlers)`. One finger, others are ignored.
 *  `onMove` only after it moved 14 CSS pixels, once a frame. `onCancel`: the system took the finger.
 *  The keyboard uses the same calls: arrows walk along `stops`, Enter or space is a tap. */
/** @typedef {{ onDown(x: number, y: number): void, onMove(x: number, y: number): void,
 *              onUp(x: number, y: number, moved: boolean): void, onCancel(): void,
 *              stops(): ScreenPoint[], onMoon(): void, onBack(): void }} TapHandlers */
/** @typedef {{ setEnabled(enabled: boolean): void, release(): void, dispose(): void }} TapInput */

/** The start screen's Pip and the tide pool, in one canvas (`render/stage/StageView.js`).
 *  `showPip`: Pip in the colours of `place`, with up to three animals that live in the pool. `showPool`:
 *  all of them, sitting at ebb and swimming at flood. `at`: the animal or treasure under a finger.
 *  `update` makes what a screen needs, one small step at a time, before anything moves; `settled`
 *  says that everything has come in. `setQuality`: the quality chosen in the settings. */
/** @typedef {{ showPip(place: PlaceName, animals?: AnimalName[]): void,
 *              showPool(pool: { animals: AnimalName[], treasures: string[], sea: 'flood'|'ebb' }): void,
 *              at(x: number, y: number): string | null, dance(key?: string): void, setQuality?(choice: 'auto'|QualityPreset): void,
 *              setCalm(calm: boolean): void, update(dt: number): void, resize(): void, dispose(): void,
 *              readonly lively: boolean, readonly settled: boolean }} StageView */

/* ---------------------------------------------------------------- the screens */

/** What a solved level brought, never more than one: a part of ten that is finished, so that its
 *  animal comes to live in the pool, or a treasure for a clever moment (a name from core/feats.js). */
/** @typedef {{ part: number } | { feat: string }} Earned */
/** Today's time is used up, it is time for a short break, or neither. */
/** @typedef {'limit'|'break'|null} Rest */

/**
 * Made by `ui/play/index.js`: `createPlayUi(root, callbacks)`.
 * The coach (`ui/play/coach.js`) decides what Pip says and when he helps. `onHelp` asks the game for
 * the next step of help, shows it and gives it back, or null when there is nothing to help with
 * (the level is just being won). `known(idea)` says how often an idea went well
 * without help, 0 to 9 (from 2 on it is known), and `onKnown` stores it. `onHand` shows where a
 * finger can tap. `onRestart` puts the level back to its start, `onAgain` plays a solved one again.
 * `skip` is asked first at a tap on Pip or the bubble: true when the tap ended the
 * animal's way out, and then it does nothing else.
 */
/** @typedef {{
 *   onUndo(): void, onRestart(): void, onMoon(): void, onHelp(): Help|null, onHand(at: Target|null): void,
 *   onNext(): void, onOther(): void, onAgain(): void, onHome(): void, onMap(): void,
 *   onMoreTime(granted: () => void): void,
 *   known(idea: string): number, onKnown(idea: string, times: number): void,
 *   onReadAloud(text: string): void, canReadAloud(): boolean, readingSilenced(): boolean,
 *   leftHanded(): boolean, locate(what: Target): ScreenPoint,
 *   onPipSay(text: string, mood: PipMood): void, skip(): boolean
 * }} PlayCallbacks */

/** `sync` after every change. `moon`: how the sea stands when there is a moon, else null: then there
 *  is no button. `open`: how many holes are free. `lifted`: a starfish is up. `isNew` at a start:
 *  never solved before, so the buttons that are not of use yet stay away (docs/onboarding.md).
 *  `turned` after the picture of a turn, for what Pip says about it. `refused`: a tap that could not
 *  do anything, and why. `hopeless`: it cannot be won from here, and which idea has its own words for that. `freeing`: the animal is getting out,
 *  the buttons make room. `covers`: what a card takes of the screen that the board must stay clear of.
 *  In `solved`, `last`: nothing comes after this level. `more`: but the journey goes on in a later
 *  version. */
/** @typedef {{
 *   start(level: Level, resumed?: boolean, isNew?: boolean): void,
 *   sync(state: { canUndo: boolean, moon: 'flood'|'ebb'|null, open: number, lifted: boolean }): void,
 *   turned(turn: Turn, seenBefore: boolean): void,
 *   refused(why: 'covered'|'asleep'|'held'|'full'): void,
 *   hopeless(on: boolean, because?: string|null): void, freeing(animal: AnimalName | null): void,
 *   solved(result: { isNew: boolean, last: boolean, rest: Rest, earned: Earned|null, other: number|null, more?: boolean }): void,
 *   pipSays(key: string, mood?: PipMood): void, pipSaysAfter(key: string, mood?: PipMood): void,
 *   pipAt(point: ScreenPoint): void, hold(held: boolean): void, covers(): Partial<Insets> | null,
 *   update(dt: number): void, close(): void
 * }} PlayUi */

/** Made by `ui/home/index.js`: `createHome(root, callbacks)`; `open('start'|'map'|'pool')`.
 *  `onLayer` puts a screen on the device's back button and returns what takes it off again.
 *  `onSettled`: the figures of the start screen have all come in, so heavy work may start. */
/** @typedef {{
 *   getState(): { solved: number[], feats: string[], newest: Earned|null, muted: boolean,
 *                 soundChosen: boolean, updateReady: boolean, levels: Pick<Level, 'id'|'place'|'dots'>[],
 *                 quality?: 'auto'|QualityPreset },
 *   onPlay(levelId: number): void, onSettings(): void, onLanguage(): void, onSound(muted: boolean): void,
 *   onUpdate(): void, onSfx(name: SoundName): void, onReadAloud(text: string): void, canReadAloud(): boolean,
 *   onLayer(kind: string, onBack: () => void): () => void, createStage(canvas: HTMLCanvasElement): StageView,
 *   onSettled?(): void
 * }} HomeCallbacks */

/**
 * What `ui/settings/` asks of `app/`. `getSave` is read on every redraw, `onChange` applies and
 * stores a patch at once. `onImport` answers 'ok', 'invalid' or 'storage_failed'. `privacyPage`
 * is the address of the privacy page, absent or '' while there is none: then no link is shown.
 *
 * @typedef {{
 *   getSave(): Record<string, any>,
 *   onChange(patch: Record<string, any>): void,
 *   onReset(): void,
 *   onExport(): string,
 *   onImport(text: string): 'ok'|'invalid'|'storage_failed',
 *   storageWorks(): boolean,
 *   hasVoice(): boolean,
 *   onVoices(listener: () => void): void,
 *   onSfx(name: SoundName): void,
 *   installWay(): InstallWay,
 *   offlineReady(): boolean,
 *   onInstall(): void,
 *   onInstallChange(listener: () => void): void,
 *   crashAvailable(): boolean,
 *   privacyPage?(): string,
 *   onExtraTime(): void,
 *   onLayer(kind: string, onBack: () => void): () => void,
 *   onClose(): void
 * }} SettingsCallbacks */

/** What `ui/prompts/` asks of `app/`. `privacyPage` as for the settings. */
/**
 * @typedef {{
 *   onLayer(kind: string, onBack: () => void): () => void,
 *   onReadAloud(text: string): void, canReadAloud(): boolean, privacyPage?(): string
 * }} PromptCallbacks */

/**
 * Made by `ui/prompts/index.js`: `createPrompts(callbacks)`, what lies over the start screen.
 * `tired`: today's time is up; `onMoreTime` leads to the sum. `added`: more time was given.
 * `askGrownUp` runs `onPass` only after the right answer. `crash`: the question after a crash.
 *
 * @typedef {{
 *   askGrownUp(onPass: () => void): void,
 *   tired(actions: { onMoreTime(): void }): void,
 *   added(actions: { onPlay(): void }): void,
 *   crash(answers?: { onGrownups(): void, onNo(): void }): void
 * }} Prompts */

/** Made by `ui/settings/index.js`: `createSettings(root, callbacks)`; `open('settings'|'grownups'|'language')`.
 *  `open('grownups', { part })` asks the sum, then opens 'time', 'game', 'saves', 'access' or 'about'. */
/** @typedef {{ open(name: string, options?: { part?: string }): void, close(): void }} Screen */

/** The device's own way to install the game (`platform/install.js`). */
/** @typedef {'prompt'|'ios'|'browser'|'installed'} InstallWay */


/* ---------------------------------------------------------------- sound */

/** @typedef {{ canSpeak(): boolean, silenced(): boolean, hasVoice(): boolean, onVoices(listener: () => void): void,
 *              speak(text: string): void, stop(): void }} Reader */

/** @typedef {'lift'|'land'|'swing'|'knock'|'up'|'down'|'sand'|'ebb'|'flood'|'wake'|'snore'|'pop'|'bell'|'drift'|'shine'|'douse'|'crab'|'anemone'|'no'|'stuck'
 *            |'solved'|'pool'|'treasure'|'undo'|'button'|`animal-${AnimalSound}`} SoundName */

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
