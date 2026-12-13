// Capture the actual landing camera from the production build, with no UI.
// Run after changing the geometry, lighting or camera, then rebuild the site.
import { readFile } from 'node:fs/promises';
import { preview } from 'astro';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const posters = JSON.parse(await readFile('src/scene/posters.json', 'utf8'));
const server = await preview({ server: { host: '127.0.0.1', port: 4383 } });
let browser;
try {
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ reducedMotion: 'reduce', deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${server.port}/`);
  await page.waitForSelector('body.ready');
  await page.addStyleTag({
    content: 'body * { visibility: hidden !important } #world { visibility: visible !important }',
  });
  for (const { name, width, height } of posters) {
    await page.setViewportSize({ width, height });
    for (const sky of ['day', 'night']) {
      await page.locator(`[data-sky=${sky}]`).dispatchEvent('click');
      await page.waitForFunction((isNight) => document.body.classList.contains('night') === isNight, sky === 'night');
      await page.waitForFunction(() => {
        const canvas = document.getElementById('world');
        return canvas.width === innerWidth && canvas.height === innerHeight;
      });
      // Wait for the lighting change and the corresponding browser paint.
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      const path = `public/scene/${name}${sky === 'day' ? '' : '-night'}.webp`;
      const { size } = await sharp(await page.screenshot())
        .webp({ quality: 82 })
        .toFile(path);
      console.log(path, Math.round(size / 1024), 'KiB');
    }
  }
} finally {
  await browser?.close();
  await server.stop();
}
