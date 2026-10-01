// Full-page screenshots of every page at several widths, in light and dark.
// Used for the visual audit (screenshots/before, screenshots/after).
//
//   node scripts/screenshots.mjs --base http://127.0.0.1:4331 --out screenshots/after
//   options: --pages /,/about/  --widths 375,1280  --themes light,dark
//            --format webp|png  --quality 72  --max-width 1440
//
// Needs a running server (npm run preview) and Playwright's Chromium
// (npx playwright install chromium).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1]?.startsWith('--') ? 'true' : all[i + 1]]);
    return acc;
  }, []),
);
const base = args.base ?? 'http://127.0.0.1:4321';
const out = args.out ?? 'screenshots/latest';
const pages = (args.pages ?? '/,/work/,/work/repoexplorer/,/work/roadrakshak/,/work/layerforge/,/about/,/404-preview/').split(',');
const widths = (args.widths ?? '375,768,1280,1920').split(',').map(Number);
const themes = (args.themes ?? 'light,dark').split(',');
const format = args.format ?? 'webp';
const quality = Number(args.quality ?? 72);
const maxWidth = Number(args['max-width'] ?? 1440);

fs.mkdirSync(out, { recursive: true });
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '-'));

const browser = await chromium.launch();
for (const theme of themes) {
  for (const width of widths) {
    const touch = width < 1024;
    const context = await browser.newContext({
      viewport: { width, height: touch ? Math.round(width * 2.1) : Math.round(width * 0.62) },
      deviceScaleFactor: 1,
      colorScheme: theme,
      hasTouch: touch,
      isMobile: touch && width < 700,
    });
    // Skip the once-per-session intro so every capture shows the settled page.
    await context.addInitScript(() => sessionStorage.setItem('intro', '1'));
    const page = await context.newPage();
    for (const p of pages) {
      await page.goto(base + p, { waitUntil: 'networkidle' });
      // Scroll through so every scroll-reveal finishes, then return to top.
      await page.evaluate(async () => {
        const h = document.documentElement.scrollHeight;
        for (let y = 0; y < h; y += 350) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 70));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
      // Let one-shot motion finish (the footer wordmark's lens sweep starts
      // when the scroll-through reaches the bottom and takes ~2 s).
      await page.waitForTimeout(2600);
      const png = await page.screenshot({ fullPage: true });
      let img = sharp(png);
      if (width > maxWidth) img = img.resize({ width: maxWidth });
      const file = path.join(out, `${slug(p)}-${width}-${theme}.${format}`);
      if (format === 'webp') await img.webp({ quality }).toFile(file);
      else await img.png().toFile(file);
      console.log('wrote', file);
    }
    await context.close();
  }
}
await browser.close();
