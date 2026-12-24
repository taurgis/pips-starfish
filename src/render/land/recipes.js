/**
 * @file What lies far off in each place. Three rises, near to far, and what stands
 * on them. `x` from the middle of the board, `size` in world units before distance.
 */

/** Rolling ground. */
const roll = (base, high, a, b, shift = 0) => (x) => base + Math.sin(x * a + shift) * high + Math.sin(x * b + shift * 2.3) * high * 0.45;
/** Points that climb and drop, like ice or rock. */
const peaks = (base, high, a, shift = 0) => (x) => base + Math.abs(Math.sin(x * a + shift)) ** 1.4 * high + Math.sin(x * a * 2.7 + shift) * high * 0.12;

/** The same few things again and again, with their own sizes. */
const spread = (kind, xs, size, colours, more = {}) => xs.map((x, i) => ({
  kind, x, size: size * (0.8 + 0.4 * Math.abs(Math.sin(x * 3.7))), colour: colours[i % colours.length], ...more,
}));

export const LANDS = {
  reef: {
    rises: [
      { colours: ['#e7c98a', '#d9b877', '#efd69c'], crest: roll(-3.3, 0.25, 0.55, 1.3, 1), things: [
        ...spread('dome', [-7.6, -4.7, 4.4, 8.6], 0.8, ['#ff9a8b', '#c58bff', '#ffc23e']),
        // The turquoise one to the left: the name stands on the right.
        ...spread('branches', [-6.2, -3.9, 5.7, 7.2], 1.3, ['#5fd0c0', '#ffa552', '#ff7fa8', '#ffa552']),
        ...spread('ribbon', [-8.6, -5.4, 6.4, 9.6], 1.8, ['#2fa583', '#3fb86a'])] },
      { colours: ['#d8a7a0', '#c98fae', '#e2b98c'], crest: roll(-2.7, 0.45, 0.42, 1.1, 3), things: [
        { kind: 'arch', x: 6.6, size: 2.2, colour: '#b98f8a' },
        ...spread('dome', [-9.4, -6.8, -4.4, 4.2, 10], 0.9, ['#e88fb0', '#f0b070', '#a98be0']),
        ...spread('branches', [-8, -5.4, 9], 1.6, ['#ff8fa8', '#c58bff'])] },
      { colours: ['#7fb0b8', '#8fa9c4', '#79a6b0'], crest: peaks(-2.3, 1.5, 0.3, 0.9), things: [] },
    ],
  },
  wreck: {
    rises: [
      { colours: ['#b9a5c9', '#a792bb', '#c7b2cf'], crest: roll(-3.3, 0.25, 0.5, 1.2, 2), things: [
        ...spread('dome', [-7.8, -4.4, 5.2, 8.8], 0.7, ['#8d7f9e', '#a68fb0']),
        ...spread('branches', [-5.8, 6.6], 1.3, ['#e07fb8', '#ff9f9a']),
        ...spread('ribbon', [-6.8, -3.8, 4.4, 7.6], 1.9, ['#4d8f9a', '#8a6fc0'])] },
      { colours: ['#8b78ad', '#7a6a9e', '#9a86b4'], crest: roll(-2.8, 0.4, 0.4, 1.1, 0), things: [
        ...spread('post', [4.4, 5.6, 6.7], 3.1, ['#5a4678'], { lean: 0.5 }),
        ...spread('post', [-6.4], 4.2, ['#5a4678'], { lean: -0.9 }),
        ...spread('dome', [-8.4, -4.6, 8.6], 0.9, ['#6e5c94', '#8472a8'])] },
      { colours: ['#66589a', '#5c5092', '#7164a4'], crest: peaks(-2.4, 1.7, 0.27, 2), things: [] },
    ],
  },
  kelp: {
    rises: [
      { colours: ['#9bb06a', '#879f5c', '#adbd78'], crest: roll(-3.35, 0.25, 0.5, 1.2, 4), things: [
        ...spread('ribbon', [-9, -7.6, -6.1, -4.6, 4.5, 5.7, 7.2, 8.8], 4.6, ['#6f9f3c', '#8fae3f', '#57923f']),
        ...spread('dome', [-5.2, 6.4], 0.7, ['#a9875a', '#7f9455'])] },
      { colours: ['#6f9a62', '#5f8c5a', '#7ea86a'], crest: roll(-2.9, 0.35, 0.45, 1.1, 1), things: [
        ...spread('ribbon', [-10, -8.4, -7, -5.7, -4.4, 4.2, 5.3, 6.6, 8, 9.4], 6.2, ['#5b9a4a', '#77a848', '#4a8a4c'])] },
      { colours: ['#4f8a66', '#478060', '#5a9670'], crest: roll(-2.3, 0.5, 0.35, 0.9, 2), things: [
        ...spread('ribbon', [-11, -9.5, -8, -6.6, -5.2, 5, 6.4, 7.8, 9.2, 10.7], 7.5, ['#4c8f5c', '#5a9b5c'])] },
    ],
  },
  grotto: {
    rises: [
      { colours: ['#8a63b0', '#9a70b8', '#6f62ac'], crest: roll(-3.3, 0.25, 0.6, 1.4, 1), things: [
        ...spread('spike', [-6.4, -4.4, 4.8, 7.4], 1.2, ['#7fe0f0', '#c08bff', '#8bd0ff']),
        ...spread('dome', [-8, 6], 0.8, ['#c9a95a', '#e0c070'])] },
      { colours: ['#5b4bb4', '#4a45a6', '#6a58c0'], crest: roll(-2.8, 0.5, 0.5, 1.2, 3), things: [
        { kind: 'arch', x: -6.6, size: 2.9, colour: '#5d62a0' }, { kind: 'arch', x: 6.9, size: 3.6, colour: '#565b98' },
        ...spread('spike', [-4.2, 4.3, 9.4], 1.6, ['#6fb8e8', '#a080f0'])] },
      { colours: ['#423a9a', '#3a3290', '#5044a8'], crest: peaks(-2, 2.6, 0.33, 0.4), things: [] },
    ],
  },
  deep: {
    rises: [
      { colours: ['#403a94', '#353c8c', '#4e40a0'], crest: roll(-3.3, 0.28, 0.55, 1.3, 2), things: [
        ...spread('post', [-7.2, -4.6, 5, 7.8], 1.3, ['#3a4a78'], { glow: '#8bf0e0', wide: 0.07 }),
        ...spread('dome', [-6, 6.4], 0.8, ['#48558a'])] },
      { colours: ['#31297e', '#2a2b72', '#3b2f8a'], crest: roll(-2.7, 0.5, 0.42, 1.2, 0), things: [
        ...spread('post', [-8.4, -5.4, 4.6, 6.6, 9], 2, ['#2c3866'], { glow: '#ffb86a', wide: 0.16 })] },
      { colours: ['#282064', '#22215a', '#302470'], crest: peaks(-2.1, 2.3, 0.3, 1.5), things: [] },
    ],
  },
  ice: {
    rises: [
      { colours: ['#e6f1fb', '#d3e4f3', '#f4faff'], crest: roll(-3.3, 0.25, 0.5, 1.2, 5), things: [
        ...spread('spike', [-7.6, -4.6, 5.2, 8], 1.5, ['#d6ebfa', '#c4def4'])] },
      { colours: ['#bcd6ec', '#aecbe4', '#cbe0f1'], crest: roll(-2.8, 0.4, 0.4, 1.1, 2), things: [
        ...spread('spike', [-9, -6.4, -5.2, 4.6, 6.8, 9.6], 2.6, ['#c2dcf2', '#b2d0ec'])] },
      { colours: ['#a4c2e0', '#97b8da', '#b2cde6'], crest: peaks(-2.1, 2.8, 0.36, 1), things: [] },
    ],
  },
  harbour: {
    rises: [
      { colours: ['#d9a06c', '#c98f60', '#e4ae78'], crest: roll(-3.3, 0.25, 0.5, 1.2, 0), things: [
        ...spread('dome', [-7.4, -4.4, 5, 8.2], 0.7, ['#a86f56', '#8f6a6a']),
        ...spread('ribbon', [-6.2, 6.4], 1.6, ['#8a9a4a'])] },
      { colours: ['#a8706c', '#98666c', '#b87c70'], crest: roll(-2.8, 0.35, 0.4, 1.1, 3), things: [
        ...spread('post', [-9, -7.6, -6.2, -4.8, 4.6, 6, 7.4, 8.8], 3.6, ['#6a4650', '#745058'], { wide: 0.2 })] },
      { colours: ['#7a5f88', '#6e587f', '#876a90'], crest: roll(-2.1, 0.7, 0.3, 0.9, 1), things: [] },
    ],
  },
};
