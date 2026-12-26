/**
 * Open Graph images (1200×630), drawn at build time. All text is converted to
 * glyph paths with opentype.js so sharp/librsvg renders it identically on any
 * machine — no system fonts involved. Each card carries the site's signature:
 * a lens that shows one word as its x-ray (outlines + TrueType points).
 */
import sharp from 'sharp';
import type { Font } from 'opentype.js';
import { display, label, pathData, r1 } from './fonts';
import { typeset, type Segment } from './headline';

const W = 1200;
const H = 630;
const SIGN = '#e9ecee';
const SIGNAL = '#ff8a3c';
const INK = '#15181a';
const LIGHT = '#f5f5f1';

/** A small line of text → path data. */
function textPath(text: string, x: number, y: number, size: number, tracking = 0): { d: string; width: number } {
  const font: Font = label();
  const scale = size / font.unitsPerEm;
  let cx = x;
  let d = '';
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    d += pathData(g.getPath(cx, y, size).commands);
    cx += g.advanceWidth * scale + tracking * size;
  }
  return { d, width: cx - x };
}

type Placed = { id: string; x: number; y: number };

/**
 * Lay out display lines (each an array of segments) from a top-left origin.
 * Returns glyph placements in canvas px plus the font scale used.
 */
function layout(lines: Segment[][], x0: number, top: number, size: number, lineHeight = 1.02) {
  const placed: Placed[] = [];
  const words: { text: string; x: number; y: number; w: number }[] = [];
  const scale = size / 2000;
  lines.forEach((segs, li) => {
    const h = typeset(segs);
    const baseline = top + size * 0.78 + li * size * lineHeight;
    let x = x0;
    for (const w of h.words) {
      for (const g of w.glyphs) placed.push({ id: g.id, x: x + g.x * scale, y: baseline });
      words.push({ text: w.text, x, y: baseline, w: w.units * scale });
      x += (w.units + h.space * 2000) * scale;
    }
  });
  return { placed, words, scale };
}

function glyphDefs(ids: Set<string>) {
  const defs: string[] = [];
  const font = display();
  for (const id of ids) {
    const index = Number(id.slice(1));
    const glyph = (font as unknown as { glyphs: { get(i: number): import('opentype.js').Glyph } }).glyphs.get(index);
    const d = pathData(glyph.getPath(0, 0, 2000).commands);
    let pts = '';
    let poly = '';
    for (const contour of glyph.getContours()) {
      contour.forEach((p, i) => {
        const x = Math.round(p.x);
        const y = Math.round(-p.y);
        poly += `${i === 0 ? 'M' : 'L'}${x} ${y}`;
        const s = p.onCurve ? 20 : 16;
        pts += p.onCurve
          ? `M${x - s} ${y - s}h${2 * s}v${2 * s}h${-2 * s}Z`
          : `M${x - s} ${y}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0Z`;
      });
      poly += 'Z';
    }
    defs.push(`<path id="g${id}" d="${d}"/><path id="p${id}" d="${poly}"/><path id="n${id}" d="${pts}"/>`);
  }
  return defs.join('');
}

export type OgCard = {
  eyebrow: string;
  lines: Segment[][];
  /** Index of the word (across all lines) the lens sits on. */
  lensWord?: number;
  footer: string;
  footerRight?: string;
  size?: number;
};

export async function renderOg(card: OgCard): Promise<Buffer> {
  const x0 = 72;
  const ACC = SIGNAL;
  // Fit the widest line inside the margins.
  const widest = Math.max(
    ...card.lines.map((segs) => {
      const h = typeset(segs);
      return h.words.reduce((sum, w) => sum + w.em, 0) + h.space * (h.words.length - 1);
    }),
  );
  const size = Math.min(card.size ?? 104, (W - x0 * 2) / widest);
  const top = H - 150 - size * 1.02 * card.lines.length;
  const { placed, words, scale } = layout(card.lines, x0, top, size);
  const ids = new Set(placed.map((p) => p.id));

  const surface = placed
    .map((p) => `<use href="#g${p.id}" transform="translate(${r1(p.x)} ${r1(p.y)}) scale(${scale})"/>`)
    .join('');
  const lensW = words[card.lensWord ?? 0] ?? words[0];
  const cx = r1(lensW.x + lensW.w * 0.55);
  const cy = r1(lensW.y - size * 0.3);
  const R = Math.round(size * 1.05);
  const sw = 2 / scale; // outline stroke in font units → ~2px
  const xray = placed
    .map((p) => {
      const t = `translate(${r1(p.x)} ${r1(p.y)}) scale(${scale})`;
      return (
        `<use href="#p${p.id}" transform="${t}" fill="none" stroke="${ACC}" stroke-opacity=".6" stroke-width="${r1(sw * 0.55)}"/>` +
        `<use href="#g${p.id}" transform="${t}" fill="none" stroke="${LIGHT}" stroke-width="${r1(sw)}"/>` +
        `<use href="#n${p.id}" transform="${t}" fill="${ACC}"/>`
      );
    })
    .join('');

  const base = lensW.y;

  const eyebrow = textPath(card.eyebrow, x0, 100, 30);
  const footer = textPath(card.footer, x0, H - 56, 24);
  const right = card.footerRight ? textPath(card.footerRight, 0, 0, 24) : null;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${glyphDefs(ids)}<clipPath id="lens"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
  <rect width="${W}" height="${H}" fill="${SIGN}"/>
  <path d="${eyebrow.d}" fill="${INK}"/>
  <g fill="${INK}">${surface}</g>
  <g clip-path="url(#lens)">
    <rect x="${cx - R}" y="${cy - R}" width="${2 * R}" height="${2 * R}" fill="${INK}"/>
    <path d="M${cx - R} ${base}H${cx + R}" stroke="${ACC}" stroke-width="1.2"/>
    <path d="M${cx - R} ${r1(base - 852 * scale)}H${cx + R}M${cx - R} ${r1(base - 1340 * scale)}H${cx + R}" stroke="${LIGHT}" stroke-opacity=".25" stroke-width="1"/>
    ${xray}
  </g>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="7"/>
  <path d="${footer.d}" fill="${INK}"/>
  ${right ? `<path d="${right.d}" transform="translate(${W - 72 - right.width} ${H - 56})" fill="${INK}"/>` : ''}
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: false }).toBuffer();
}
