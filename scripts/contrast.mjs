// WCAG contrast report for the design tokens and the per-project colours.
//
//   npm run contrast
//
// Reads the light-dark() pairs in src/styles/tokens.css and each project's
// `accent` from src/content/projects/*.md, then derives --p-ink / --p-bright
// (and --p-strong) exactly as tokens.css does (OKLCH relative colour) and
// measures every text
// colour against the surfaces it's used on. Exits non-zero if any text pair
// falls below 4.5:1 (or a graphics pair below 3:1).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const css = fs.readFileSync(path.join(root, 'src/styles/tokens.css'), 'utf8');

const tokens = {};
for (const m of css.matchAll(/--([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/gi)) {
  tokens[m[1]] = { light: m[2].toLowerCase(), dark: m[3].toLowerCase() };
}
// Ink chapters on a dark page use these literal surfaces (base.css .ink).
const INK_LIFTED = '#1b1916';

// ── colour maths ────────────────────────────────────────────────────────────
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const rgb2hex = (c) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const delin = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const luminance = (h) => {
  const [r, g, b] = hex2rgb(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// OKLab / OKLCH (Björn Ottosson)
function toOklch(h) {
  const [r, g, b] = hex2rgb(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: Math.atan2(B, A) };
}
function fromOklch({ l: L, c, h }) {
  // Reduce chroma until the colour fits sRGB (what browsers do, roughly).
  for (let k = c; k >= 0; k -= 0.002) {
    const A = k * Math.cos(h);
    const B = k * Math.sin(h);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (rgb.every((v) => v >= -0.0005 && v <= 1.0005)) return rgb2hex(rgb.map(delin));
  }
  return rgb2hex([L, L, L].map(delin));
}
// tokens.css: --p-ink / --p-bright
const pInkLight = (p) => { const o = toOklch(p); return fromOklch({ ...o, l: Math.min(o.l, 0.62) - 0.2 }); };
const pInkDark = (p) => { const o = toOklch(p); return fromOklch({ l: Math.min(Math.max(o.l, 0.55) + 0.18, 0.84), c: o.c * 0.85, h: o.h }); };
const pBrightDark = (p) => { const o = toOklch(p); return fromOklch({ ...o, l: o.l + 0.12 }); };
const pStrongLight = (p) => { const o = toOklch(p); return fromOklch({ ...o, l: Math.min(o.l, 0.6) }); };

// ── checks ──────────────────────────────────────────────────────────────────
const rows = [];
let failed = 0;
const check = (label, fg, bg, min = 4.5) => {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed++;
  rows.push(`${ok ? '  ' : '✗ '}${label.padEnd(44)} ${fg} on ${bg}  ${r.toFixed(2).padStart(5)} : 1  (≥ ${min})`);
};

for (const scheme of ['light', 'dark']) {
  rows.push(`\n${scheme.toUpperCase()}`);
  const t = (k) => tokens[k][scheme];
  for (const fg of ['fg', 'fg-2', 'fg-3', 'accent-fg']) {
    for (const bg of ['bg', 'bg-2']) check(`--${fg} on --${bg}`, t(fg), t(bg));
  }
  check('--accent on --bg (graphics, large text)', t('accent'), t('bg'), 3);
}
rows.push('\nINK CHAPTERS ON A DARK PAGE (lifted surface)');
for (const fg of ['fg', 'fg-2', 'accent-fg']) check(`--${fg} on ink ${INK_LIFTED}`, tokens[fg].dark, INK_LIFTED);
check('--fg-3 (lifted #9d978b) on ink', '#9d978b', INK_LIFTED);

const dir = path.join(root, 'src/content/projects');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const accent = src.match(/^accent:\s*['"]?(#[0-9a-fA-F]{6})/m)?.[1]?.toLowerCase();
  if (!accent) continue;
  const name = f.replace(/\.md$/, '');
  rows.push(`\nPROJECT ${name} (${accent})`);
  check(`--p-ink (light) on --bg`, pInkLight(accent), tokens.bg.light);
  check(`--p-ink (light) on --bg-2`, pInkLight(accent), tokens['bg-2'].light);
  check(`--p-ink (dark) on --bg`, pInkDark(accent), tokens.bg.dark);
  check(`--p-ink (dark) on lifted ink`, pInkDark(accent), INK_LIFTED);
  check(`--p-bright (dark) on --bg (trace readout)`, pBrightDark(accent), tokens.bg.dark);
  check(`--p-bright (dark) on lifted ink`, pBrightDark(accent), INK_LIFTED);
  check(`--p-strong (light) on --bg (graphics)`, pStrongLight(accent), tokens.bg.light, 3);
  check(`white icon on --p-strong (light)`, '#ffffff', pStrongLight(accent), 3);
}

console.log(rows.join('\n'));
console.log(failed ? `\n${failed} pair(s) below the minimum.` : '\nAll pairs pass.');
process.exit(failed ? 1 : 0);
