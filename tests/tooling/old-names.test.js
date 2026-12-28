/** Nothing of the game this one was copied from is left in what is shipped. */
import { oldNameRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

const OLD = /firefl|vuurvlieg|lantern|lantaarn|light jar|lichtpot|hedgehog|night map/i;

/** The credit is for the code, and the comment in the contract says where types come from. */
oldNameRules({ repo, old: (line) => OLD.test(line), credit: /Pip[’']s Fireflies|pips-fireflies/ });
