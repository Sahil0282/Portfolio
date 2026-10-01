/**
 * The lens headline typesetter.
 *
 * At build time we lay out a short headline word by word from the real glyph
 * outlines of Newsreader (display optical size), and emit:
 *   - one <path> per unique glyph (the filled "surface" and the x-ray outline
 *     both <use> it, so the two layers are geometrically identical),
 *   - the glyph's TrueType control polygon and its on-/off-curve points,
 *     drawn as zero-length strokes so they stay a constant screen size,
 *   - per-word widths in em, so the browser wraps words like normal text.
 *
 * Kerning comes from the font's GPOS table; ligatures from opentype.js.
 * Units: font units (2000/em), y pointing down (SVG), baseline at y = 0.
 */
import type { Font, Glyph } from 'opentype.js';
import { displayItalic, displayRoman, pathData, r1 } from './fonts';

export type Segment = { text: string; italic?: boolean; break?: boolean };

/** The line box, in font units: 1560 above the baseline, 480 below (1.02em). */
export const ASC = 1560;
export const DESC = 480;
/** Display tracking: −0.008em. */
const TRACK = -16;

export type GlyphDef = {
  id: string; // e.g. "r71" (roman glyph index 71)
  d: string; // outline
  poly: string; // control polygon (straight lines between consecutive points)
  on: string; // on-curve points as zero-length subpaths
  off: string; // off-curve points as zero-length subpaths
  points: number;
};

export type Word = {
  text: string;
  italic: boolean;
  /** Advance width in font units (kerning + tracking applied). */
  units: number;
  /** Width in em. */
  em: number;
  glyphs: { id: string; x: number; adv: number }[];
  points: number;
  breakAfter: boolean;
};

export type Headline = {
  words: Word[];
  defs: GlyphDef[];
  upm: number;
  /** Space between words, in em. */
  space: number;
  /** Line height (em) and guide positions as fractions of the line box. */
  lineHeight: number;
  guides: { cap: number; x: number; base: number };
  /** Widest explicitly-broken line, in em, including trailing spaces. */
  longest: number;
  label: string;
};

const cache = new Map<string, Headline>();

export function typeset(segments: Segment[]): Headline {
  const key = JSON.stringify(segments);
  const hit = cache.get(key);
  if (hit) return hit;

  const roman = displayRoman();
  const italic = displayItalic();
  const upm = roman.unitsPerEm;
  const defs = new Map<string, GlyphDef>();
  const words: Word[] = [];

  for (const seg of segments) {
    const font = seg.italic ? italic : roman;
    const prefix = seg.italic ? 'i' : 'r';
    const parts = seg.text.trim().split(/\s+/);
    parts.forEach((text, i) => {
      const w = setWord(font, prefix, text, defs);
      w.italic = !!seg.italic;
      w.breakAfter = !!seg.break && i === parts.length - 1;
      words.push(w);
    });
  }

  const spaceUnits = roman.charToGlyph(' ').advanceWidth + TRACK;
  const space = spaceUnits / upm;

  // Longest explicit line (for fit-to-width sizing). Every word carries a
  // trailing space as margin, so a line's width includes one space per word.
  let longest = 0;
  let line = 0;
  words.forEach((w, i) => {
    line += w.em + space;
    if (w.breakAfter || i === words.length - 1) {
      longest = Math.max(longest, line);
      line = 0;
    }
  });

  const os2 = roman.tables.os2;
  const box = ASC + DESC;
  const out: Headline = {
    words,
    defs: [...defs.values()],
    upm,
    space: r4(space),
    lineHeight: r4(box / upm),
    guides: {
      cap: r4((ASC - os2.sCapHeight) / box),
      x: r4((ASC - os2.sxHeight) / box),
      base: r4(ASC / box),
    },
    longest: r4(longest),
    label: segments.map((s) => s.text.trim()).join(' '),
  };
  cache.set(key, out);
  return out;
}

function setWord(font: Font, prefix: string, text: string, defs: Map<string, GlyphDef>): Word {
  const glyphs = font.stringToGlyphs(text);
  const placed: Word['glyphs'] = [];
  let x = 0;
  let points = 0;
  glyphs.forEach((g, i) => {
    if (i > 0) x += font.getKerningValue(glyphs[i - 1], g) + TRACK;
    const id = `${prefix}${g.index}`;
    if (!defs.has(id)) defs.set(id, defineGlyph(id, g, font.unitsPerEm));
    points += defs.get(id)!.points;
    placed.push({ id, x: r1(x), adv: g.advanceWidth });
    x += g.advanceWidth;
  });
  return {
    text,
    italic: false,
    units: r1(x),
    em: r4(x / font.unitsPerEm),
    glyphs: placed,
    points,
    breakAfter: false,
  };
}

function defineGlyph(id: string, glyph: Glyph, upm: number): GlyphDef {
  const d = pathData(glyph.getPath(0, 0, upm).commands);
  let poly = '';
  let on = '';
  let off = '';
  let points = 0;
  for (const contour of glyph.getContours()) {
    if (!contour.length) continue;
    contour.forEach((p, i) => {
      const x = Math.round(p.x);
      const y = Math.round(-p.y);
      poly += `${i === 0 ? 'M' : 'L'}${x} ${y}`;
      if (p.onCurve) on += `M${x} ${y}h0`;
      else off += `M${x} ${y}h0`;
      points++;
    });
    poly += 'Z';
  }
  return { id, d, poly, on, off, points };
}

const r4 = (n: number) => Math.round(n * 10000) / 10000;

/** viewBox for a word: its advance width × the line box. */
export const wordViewBox = (w: Word) => `0 ${-ASC} ${Math.max(1, Math.ceil(w.units))} ${ASC + DESC}`;
