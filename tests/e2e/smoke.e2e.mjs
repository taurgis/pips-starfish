/** The built game starts in a real browser without errors. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

let server;
let browser;

before(async () => {
  server = await preview({ preview: { port: 4174, strictPort: false } });
  browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

test('the built game starts and the loading screen goes', { timeout: 60_000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector('#loading.is-done', { state: 'attached' });
  assert.deepEqual(problems, []);
  await page.close();
});
