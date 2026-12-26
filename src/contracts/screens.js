/**
 * @file The types of the screens (docs/architecture.md section 2). Part of the
 * contract: `src/contracts.js` names each of them again, so import them from there.
 */

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Turn} Turn */
/** @typedef {import('../contracts.js').Help} Help */
/** @typedef {import('../contracts.js').Target} Target */
/** @typedef {import('../contracts.js').ScreenPoint} ScreenPoint */
/** @typedef {import('../contracts.js').PipMood} PipMood */
/** @typedef {import('../contracts.js').Insets} Insets */
/** @typedef {import('../contracts.js').AnimalName} AnimalName */
/** @typedef {import('../contracts.js').StageView} StageView */
/** @typedef {import('../contracts.js').SoundName} SoundName */
/** @typedef {import('../contracts.js').QualityPreset} QualityPreset */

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
 * `boardTap` is asked next at a tap on Pip's button, with where the finger came down (CSS pixels):
 * true when it lies nearer to something on the board than to Pip, which then got the tap.
 * `showPart`: the picture on the card at the end of a part, its animal swimming into the pool, put
 * into `parent`; the answer takes it away again. `everyone`: the last level of the journey is solved,
 * and the picture is the whole pool.
 */
/** @typedef {{
 *   onUndo(): void, onRestart(): void, onMoon(): void, onHelp(): Help|null, onHand(at: Target|null): void,
 *   onNext(): void, onOther(): void, onAgain(): void, onHome(): void, onMap(): void,
 *   onMoreTime(granted: () => void): void,
 *   known(idea: string): number, onKnown(idea: string, times: number): void,
 *   onReadAloud(text: string): void, canReadAloud(): boolean, readingSilenced(): boolean, onSoundOn(): void,
 *   leftHanded(): boolean, locate(what: Target): ScreenPoint,
 *   onPipSay(text: string, mood: PipMood): void, skip(): boolean,
 *   boardTap?(x: number, y: number): boolean,
 *   showPart?(parent: HTMLElement, part: number, everyone?: boolean): () => void
 * }} PlayCallbacks */

/** `sync` after every change. `moon`: how the sea stands when there is a moon, else null: then there
 *  is no button. `open`: how many holes are free. `lifted`: a starfish is up. `isNew` at a start:
 *  never solved before, so the buttons that are not of use yet stay away (docs/onboarding.md).
 *  `turned` after the picture of a turn, for what Pip says about it. `refused`: a tap that could not
 *  do anything, why, and what was tapped. `hopeless`: it cannot be won from here, and which idea has its own words for that. `freeing`: the animal is getting out,
 *  the buttons make room. `covers`: what a card takes of the screen that the board must stay clear of.
 *  In `solved`, `last`: nothing comes after this level. */
/** @typedef {{
 *   start(level: Level, resumed?: boolean, isNew?: boolean): void,
 *   sync(state: { canUndo: boolean, moon: 'flood'|'ebb'|null, open: number, lifted: boolean }): void,
 *   turned(turn: Turn, seenBefore: boolean): void,
 *   refused(why: 'covered'|'asleep'|'held'|'full', what?: { star: number }|{ piece: number }|null): void,
 *   hopeless(on: boolean, because?: string|null): void, freeing(animal: AnimalName | null): void,
 *   solved(result: { isNew: boolean, last: boolean, rest: Rest, earned: Earned|null, other: number|null }): void,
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

export {};
