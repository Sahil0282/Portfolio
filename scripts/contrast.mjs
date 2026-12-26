// WCAG contrast report for the design tokens.
//
//   npm run contrast
//
// Reads the light-dark() pairs from src/styles/tokens.css and measures every text colour against the surfaces
// it's used on, plus the fixed colours inside the three exhibits. Exits
// non-zero if a text pair falls below 4.5:1 (or a graphics pair below 3:1).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const css = fs.readFileSync(path.join(root, 'src/styles/tokens.css'), 'utf8');

const tokens = {};
for (const m of css.matchAll(/--([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/gi)) {
  tokens[m[1]] = { light: m[2].toLowerCase(), dark: m[3].toLowerCase() };
}

// ── colour maths ────────────────────────────────────────────────────────────
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = (h) => {
  const [r, g, b] = hex2rgb(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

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
  for (const fg of ['fg', 'fg-2', 'fg-3', 'accent-fg', 'bad', 'ok']) {
    for (const bg of ['bg', 'bg-2']) check(`--${fg} on --${bg}`, t(fg), t(bg));
  }
  check('--focus on --bg', t('focus'), t('bg'), 3);
}
rows.push('\nEXHIBITS AND PLATES');
check('Text on the signal', '#24120a', '#ff8a3c');
check('RepoExplorer text on mint', '#12241a', '#cfe9d1');
check('RepoExplorer hint on mint', '#2f4a39', '#cfe9d1');
check('RepoExplorer number on its mark', '#12241a', '#ffa24d');
for (const [name, c] of [['keyword', '#0b4f7d'], ['string', '#7a3410'], ['comment', '#4c6354'], ['line number', '#54695b']]) check(`RepoExplorer ${name} on green bar`, c, '#e6f3e5');
check('RoadRakshak score', '#ff8a3c', '#171b1e');
check('RoadRakshak small print', '#b4b4ae', '#171b1e');
check('LayerForge text on blue', '#06283d', '#cfe6f2');
check('LayerForge small print on blue', '#2c4d61', '#cfe6f2');
check('LayerForge chosen share on blue', '#d9480f', '#cfe6f2', 3);

console.log(rows.join('\n'));
console.log(failed ? `\n${failed} pair(s) below the minimum.` : '\nAll pairs pass.');
process.exit(failed ? 1 : 0);
