import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { manifest, offline } from 'pips-engine/page/install.mjs';
import { unsupportedPlugin } from 'pips-engine/page/plugin.mjs';
import { privacy } from './tools/privacy/plugin.mjs';

export default defineConfig({
  base: './',
  build: {
    target: ['es2021', 'safari15'],
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: (id) => /node_modules[\\/]three[\\/]/.test(id) }],
        },
      },
    },
  },
  plugins: [
    privacy(),
    // The script for old browsers, `unsupported.js`, comes from the engine with this game's name.
    unsupportedPlugin('Starfish', { words: { es: { reload: 'Recargar' } } }),
    VitePWA({
      // 'prompt': a new version waits; src/platform/pwa.js decides when to apply it,
      // so a child is never reloaded in the middle of a level.
      registerType: 'prompt',
      // Without this the virtual register module makes `vite dev` answer HTTP 500.
      devOptions: { enabled: true },
      includeManifestIcons: false,
      manifest: manifest({
        folder: 'pips-starfish',
        name: "Pip's Starfish",
        shortName: 'Starfish',
        description: 'A 3D starfish puzzle for children. No ads, no tracking, plays offline.',
        colour: '#1d6f91',
        // What the browser shows before it installs the game (tools/brand/screenshots.mjs).
        screenshots: [
          { src: 'screenshots/level-upright.jpg', sizes: '1080x1920', type: 'image/jpeg', form_factor: 'narrow', label: 'A level in the kelp forest' },
          { src: 'screenshots/start-upright.jpg', sizes: '1080x1920', type: 'image/jpeg', form_factor: 'narrow', label: 'Pip in the sea' },
          { src: 'screenshots/level-wide.jpg', sizes: '1920x1080', type: 'image/jpeg', form_factor: 'wide', label: 'A level in the treasure cave' },
          { src: 'screenshots/map-wide.jpg', sizes: '1920x1080', type: 'image/jpeg', form_factor: 'wide', label: 'The map of the sea' },
        ],
      }),
      workbox: offline(),
    }),
  ],
});
