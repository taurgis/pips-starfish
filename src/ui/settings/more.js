/**
 * @file Says on a card that scrolls whether there is more below, as
 * `data-more`: a phone shows no scroll bar until a finger is already moving.
 */

/** Less than this left is the padding, not something to read. */
const LEFT = 8;

/**
 * @param {HTMLElement} card already holding what it will hold: a page that is
 *   drawn anew in it changes its size, and that is seen
 * @returns {() => void} stops watching
 */
export function watchMore(card) {
  const view = card.ownerDocument?.defaultView;
  if (!view?.ResizeObserver) return () => {};
  const update = () => {
    const more = card.scrollTop + card.clientHeight < card.scrollHeight - LEFT;
    if (card.hasAttribute('data-more') !== more) card.toggleAttribute('data-more', more);
  };
  const sizes = new view.ResizeObserver(update);
  for (const element of [card, ...card.children]) sizes.observe(element);
  card.addEventListener('scroll', update, { passive: true });
  return () => sizes.disconnect();
}
