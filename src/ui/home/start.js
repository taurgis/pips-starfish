/**
 * @file The start screen: Pip, the name, one large Play button and the small
 * ones. The top row is the same as in the other Pip games: the language, then
 * sound and settings. Until it is answered, the sound button asks about sound.
 * H1 makes it the screen of docs/design.md section 9.
 */

import { getLocale, t } from '../../i18n/index.js';
import { LOCALES } from '../../i18n/locale-list.js';
import { nextLevel } from '../../shared/campaign.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 */
export function createStart({ callbacks }) {
  const { levels, solved, updateReady } = callbacks.getState();
  // With every level solved, the journey starts again at level 1.
  const next = nextLevel(solved, levels.length);
  const { place } = levels.find((level) => level.id === next);

  const play = el('button', {
    class: 'btn btn--primary home-play', 'data-key': 'play',
    onClick: () => callbacks.onPlay(next),
  }, [
    icon('play', 'home'),
    el('span', { class: 'home-play-text' }, [
      el('span', { text: t('home.play') }),
      el('span', { class: 'home-play-level', text: t('home.level', { number: next }) }),
    ]),
  ]);

  // The language in its own name, so that it is found by someone who reads no other.
  const language = LOCALES.find((locale) => locale.id === getLocale())?.name ?? '';
  const globe = el('button', {
    class: 'btn home-lang', 'data-key': 'language',
    'aria-label': `${t('home.language')}: ${language}`, onClick: () => callbacks.onLanguage(),
  }, [icon('globe', 'home')]);

  const sound = el('button', { class: 'btn home-sound', 'data-key': 'sound' });
  function syncSound() {
    const { muted, soundChosen } = callbacks.getState();
    const asking = !soundChosen;
    sound.classList.toggle('is-asking', asking);
    if (asking) {
      sound.removeAttribute('aria-pressed');
      sound.removeAttribute('aria-label');
      sound.replaceChildren(icon('soundOn', 'home'), el('span', { text: t('home.askSound') }));
    } else {
      // A switch keeps its name; the drawing and `aria-pressed` show how it stands.
      sound.setAttribute('aria-pressed', String(!muted));
      sound.setAttribute('aria-label', t('home.soundOn'));
      sound.replaceChildren(icon(muted ? 'soundOff' : 'soundOn', 'home'));
    }
  }
  sound.addEventListener('click', () => {
    const { muted, soundChosen } = callbacks.getState();
    // A tap on the question is a yes.
    const silent = soundChosen ? !muted : false;
    callbacks.onSound(silent);
    // A hello, so that the child hears that it works.
    if (!silent) callbacks.onSfx('button');
    syncSound();
  });
  syncSound();

  const settings = el('button', {
    class: 'btn home-settings', 'data-key': 'settings', 'aria-label': t('home.settings'), onClick: () => callbacks.onSettings(),
  }, [icon('settings', 'home')]);

  const actions = [play];
  if (updateReady) {
    actions.push(el('button', { class: 'btn btn--small home-update', 'data-key': 'update', onClick: () => callbacks.onUpdate() }, [
      icon('restart', 'home'), el('span', { text: t('home.update') }),
    ]));
  }

  const stage = el('div', { class: 'home-stage' });
  const node = el('main', { class: 'home' }, [
    el('div', { class: 'home-top' }, [globe, el('div', { class: 'home-tools' }, [sound, settings])]),
    el('h1', { text: t('home.name') }),
    stage,
    el('div', { class: 'home-actions' }, actions),
  ]);
  return { node, stage, play, place };
}
