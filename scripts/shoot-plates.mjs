// Photographs the working parts on the home page into src/assets/plates/, for
// the hero, the rail, and for stages that can't tilt the real one.
//
//   npm run dev, then: node scripts/shoot-plates.mjs [url]
//
// Rerun after adding a working part or changing how one looks. A project
// without one uses its cover instead.
import { readdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const url = process.argv[2] ?? 'http://localhost:4321/';
const ids = readdirSync('src/components/exhibits').filter((f) => f.endsWith('.astro')).map((f) => f.slice(0, -6));
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1311, height: 952 }, deviceScaleFactor: 1.5, colorScheme: 'light' });
for (const id of ids) {
  await page.goto(`${url}#${id}`);
  await page.reload(); // arrives at the project, upright
  await page.addStyleTag({ content: '.st__front, .st__face { border-radius: 0 !important } .nav, .st__layers, .bench__rail { visibility: hidden !important }' });
  await page.waitForTimeout(6000); // it shows what it does first, then rests
  const shot = await page.locator(`#${id} .st__face`).first().screenshot();
  // The last pixels of a box with a fraction of a pixel belong to the page.
  const { width, height } = await sharp(shot).metadata();
  await sharp(shot).extract({ left: 0, top: 0, width: width - 3, height: height - 3 }).png({ compressionLevel: 9 }).toFile(`src/assets/plates/${id}.png`);
  console.log(id);
}
await browser.close();
