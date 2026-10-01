/**
 * Build-time access to static font instances (src/assets/fonts/build). Used to
 * typeset the lens headline, draw Open Graph images and the favicon. These
 * files are read from disk during `astro build` and never shipped.
 */
import fs from 'node:fs';
import path from 'node:path';
import opentype, { type Font } from 'opentype.js';

const DIR = path.resolve(process.cwd(), 'src/assets/fonts/build');
const cache = new Map<string, Font>();

function load(file: string): Font {
  let font = cache.get(file);
  if (!font) {
    const buf = fs.readFileSync(path.join(DIR, file));
    font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
    cache.set(file, font);
  }
  return font;
}

export const displayRoman = () => load('newsreader-display.ttf');
export const displayItalic = () => load('newsreader-display-italic.ttf');
export const mono = () => load('jetbrains-mono-500.ttf');

/** Round to one decimal — plenty at 2000 units/em, and keeps markup small. */
export const r1 = (n: number) => Math.round(n * 10) / 10;

/** opentype path commands → compact SVG path data. Drops zero-length lines. */
export function pathData(commands: import('opentype.js').PathCommand[]): string {
  let d = '';
  let lx = NaN;
  let ly = NaN;
  for (const c of commands) {
    switch (c.type) {
      case 'M':
        d += `M${r1(c.x!)} ${r1(c.y!)}`;
        break;
      case 'L':
        if (r1(c.x!) === r1(lx) && r1(c.y!) === r1(ly)) continue;
        d += `L${r1(c.x!)} ${r1(c.y!)}`;
        break;
      case 'Q':
        d += `Q${r1(c.x1!)} ${r1(c.y1!)} ${r1(c.x!)} ${r1(c.y!)}`;
        break;
      case 'C':
        d += `C${r1(c.x1!)} ${r1(c.y1!)} ${r1(c.x2!)} ${r1(c.y2!)} ${r1(c.x!)} ${r1(c.y!)}`;
        break;
      case 'Z':
        d += 'Z';
        break;
    }
    if (c.type !== 'Z') {
      lx = c.x!;
      ly = c.y!;
    }
  }
  return d;
}
