/** The sound comes back after a phone call, a locked screen or a tab that was away. */
import { stayingAliveRules } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';

stayingAliveRules({ createAudio, sounds: ['lift', 'swing', 'land', 'knock', 'up', 'down', 'solved'], line: 'Daar ligt iets voor.' });
