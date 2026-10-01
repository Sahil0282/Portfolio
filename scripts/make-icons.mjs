// Generates the favicon set in public/ from the Newsreader "S" glyph:
//   favicon.svg (adapts to dark tabs), favicon.ico (32px), apple-touch-icon.png,
//   icon-192.png, icon-512.png, icon-maskable-512.png, site.webmanifest.
// Run: npm run icons   (outputs are committed; rerun only to change the mark)
import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = (f) => path.join(root, 'public', f);
const buf = fs.readFileSync(path.join(root, 'src/assets/fonts/build/newsreader-display.ttf'));
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

const INK = '#16140f';
const PAPER = '#f2efe8';
const ACCENT = '#e0421f';

/** The "S", centred in a 64-unit box, as path data. */
function glyphS(box = 64, capPx = 38) {
  const g = font.charToGlyph('S');
  const size = (capPx / font.tables.os2.sCapHeight) * font.unitsPerEm;
  const bb = g.getBoundingBox();
  const s = size / font.unitsPerEm;
  const w = (bb.x2 - bb.x1) * s;
  const h = (bb.y2 - bb.y1) * s;
  const x = (box - w) / 2 - bb.x1 * s - 2; // nudge left to leave room for the dot
  const y = (box + h) / 2 + bb.y1 * s; // baseline so the glyph box is centred
  return g.getPath(x, y, size).toPathData(2);
}

const S = glyphS();
const mark = (bg, fg, { radius = 14, pad = 0 } = {}) => {
  const k = (64 - pad * 2) / 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${radius}" fill="${bg}"/>
  <g transform="translate(${pad} ${pad}) scale(${k})">
    <path d="${S}" fill="${fg}"/>
    <circle cx="48.5" cy="47" r="4.25" fill="${ACCENT}"/>
  </g>
</svg>`;
};

// SVG favicon with a dark-tab variant.
fs.writeFileSync(
  out('favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <style>.b{fill:${INK}}.f{fill:${PAPER}}@media (prefers-color-scheme:dark){.b{fill:${PAPER}}.f{fill:${INK}}}</style>
  <rect class="b" width="64" height="64" rx="14"/>
  <path class="f" d="${S}"/>
  <circle cx="48.5" cy="47" r="4.25" fill="${ACCENT}"/>
</svg>
`,
);

const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();

const [p32, p180, p192, p512, pMask] = await Promise.all([
  png(mark(INK, PAPER), 32),
  png(mark(INK, PAPER, { radius: 0 }), 180),
  png(mark(INK, PAPER), 192),
  png(mark(INK, PAPER), 512),
  png(mark(INK, PAPER, { radius: 0, pad: 10 }), 512),
]);
fs.writeFileSync(out('apple-touch-icon.png'), p180);
fs.writeFileSync(out('icon-192.png'), p192);
fs.writeFileSync(out('icon-512.png'), p512);
fs.writeFileSync(out('icon-maskable-512.png'), pMask);

// ICO container holding one 32×32 PNG.
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0);
entry.writeUInt8(32, 1);
entry.writeUInt8(0, 2);
entry.writeUInt8(0, 3);
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(p32.length, 8);
entry.writeUInt32LE(22, 12);
fs.writeFileSync(out('favicon.ico'), Buffer.concat([header, entry, p32]));

fs.writeFileSync(
  out('site.webmanifest'),
  JSON.stringify(
    {
      name: 'Sahil Dhawane — Full-stack developer',
      short_name: 'Sahil Dhawane',
      start_url: '/',
      display: 'browser',
      background_color: PAPER,
      theme_color: PAPER,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ) + '\n',
);
console.log('icons written to public/');
