/**
 * @file Every animal of the game, where it lives and which part of ten brings it
 * to Pip's tide pool (docs/design.md sections 7 and 8). Pure facts.
 *
 * There are twenty parts and sixteen kinds, so four kinds come twice: the second
 * one is small.
 */

/** @typedef {import('../contracts.js').PlaceName} PlaceName */

/** `parts`: the parts that bring it, the first time full size and the second time small. */
/** @typedef {{ name: string, place: PlaceName, parts: number[] }} AnimalFact */

/** @type {(name: string, place: PlaceName, ...parts: number[]) => AnimalFact} */
const animal = (name, place, ...parts) => Object.freeze({ name, place, parts });

export const ANIMALS = Object.freeze([
  animal('octopus', 'reef', 1, 11),
  animal('crab', 'reef', 2, 14),
  animal('turtle', 'reef', 5, 17),
  animal('puffer', 'reef', 8, 20),
  animal('seahorse', 'wreck', 3),
  animal('ray', 'wreck', 4),
  animal('otter', 'kelp', 6),
  animal('cuttlefish', 'kelp', 7),
  animal('moray', 'grotto', 9),
  animal('lobster', 'grotto', 10),
  animal('jellyfish', 'deep', 12),
  animal('anglerfish', 'deep', 13),
  animal('penguin', 'ice', 15),
  animal('seal', 'ice', 16),
  animal('dolphin', 'harbour', 18),
  animal('flounder', 'harbour', 19),
]);

/** The animal that a finished part brings to the pool.
 *  @param {number} part from 1 @returns {{ name: string, small: boolean } | null} */
export function animalOfPart(part) {
  const found = ANIMALS.find((entry) => entry.parts.includes(part));
  return found ? { name: found.name, small: found.parts[0] !== part } : null;
}
