// Turns the RoadRakshak data into what the site needs:
//   public/roads.bin                 every segment, 10 bytes each, worst score first
//   src/data/roads.json              highway names, band counts, the map's shape
//   src/assets/projects/roads.webp   the plain map, shown before any script runs
//
//   node scripts/build-roads.mjs <path to a RoadRakshak checkout>
//
// The road shapes are real (OpenStreetMap, ODbL). The conditions behind the
// scores are demo data the project generates, so nothing here may present a
// score as a fact about a real road.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const repo = process.argv[2];
if (!repo) throw new Error('Pass the path to a RoadRakshak checkout.');
const app = path.join(repo, 'road-health-system');

// The registry CSV scatters its positions at random inside each district. The
// map file has the real ones, so take the shapes from there.
const map = JSON.parse(fs.readFileSync(path.join(app, 'public/all_highways_segments_conditions.json'), 'utf8'));
const shapes = new Map(Object.values(map).flatMap((roads) => Object.entries(roads).map(([id, s]) => [id, s.coordinates])));
const rows = fs
  .readFileSync(path.join(app, 'Cibil_Score_Model/final_road_cibil_scores.csv'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => line.split(','))
  .map((c) => ({ line: shapes.get(c[2]), highway: c[3], score: Number(c[13]) }))
  .filter((r) => r.line)
  .sort((a, b) => a.score - b.score);

const W = 8192;
const lon = rows.flatMap((r) => [r.line[0][0], r.line.at(-1)[0]]);
const lat = rows.flatMap((r) => [r.line[0][1], r.line.at(-1)[1]]);
const box = { l: Math.min(...lon), r: Math.max(...lon), b: Math.min(...lat), t: Math.max(...lat) };
const squash = Math.cos((((box.b + box.t) / 2) * Math.PI) / 180);
const k = W / ((box.r - box.l) * squash);
const H = Math.round((box.t - box.b) * k);
const X = (v) => Math.round((v - box.l) * squash * k);
const Y = (v) => Math.round((box.t - v) * k);

const names = [...new Set(rows.map((r) => r.highway))].sort();
const n = rows.length;
const out = Buffer.alloc(n * 10);
const xy = new Uint16Array(n * 2);
let d = '';
rows.forEach((r, i) => {
  const x = X(r.line[0][0]), y = Y(r.line[0][1]);
  const dx = X(r.line.at(-1)[0]) - x, dy = Y(r.line.at(-1)[1]) - y;
  xy[i * 2] = x;
  xy[i * 2 + 1] = y;
  out.writeInt16LE(dx, n * 4 + i * 4);
  out.writeInt16LE(dy, n * 4 + i * 4 + 2);
  out.writeUInt8(Math.floor(r.score), n * 8 + i);
  out.writeUInt8(names.indexOf(r.highway), n * 9 + i);
  d += `M${x} ${y}l${dx} ${dy}`;
});
Buffer.from(xy.buffer).copy(out, 0);
fs.writeFileSync('public/roads.bin', out);

const at = Array.from({ length: 101 }, (_, s) => rows.filter((r) => r.score < s).length);
fs.writeFileSync(
  'src/data/roads.json',
  JSON.stringify({ count: n, highways: names.map((x) => (/^\d/.test(x) ? `NH${x}` : x.replace(/\s+/g, ''))), width: W, height: H, below: at }),
);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1600"><path d="${d}" fill="none" stroke="#141414" stroke-width="13" stroke-linecap="round"/></svg>`;
await sharp(Buffer.from(svg), { unlimited: true }).webp({ quality: 60, alphaQuality: 70, effort: 6 }).toFile('src/assets/projects/roads.webp');
console.log(`${n} segments, ${names.length} highways, map ${W}×${H}, below 40: ${at[40]}, below 60: ${at[60]}`);
