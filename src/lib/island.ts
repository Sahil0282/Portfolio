/**
 * Build-time procedural island generator.
 *
 * Each project renders as a surveyed landmass on the chart: a coastline, a
 * dashed drying line just offshore, nested topographic contours, a small
 * station network inland, and depth soundings in the surrounding water.
 * Deterministic per seed (the project id), so every build draws the same
 * chart. Runs in Astro frontmatter — zero runtime cost.
 *
 * ViewBox contract: "-130 -104 260 212".
 */

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Closed Catmull-Rom spline → cubic bezier path. */
function closedSpline(pts: [number, number][]): string {
  const n = pts.length;
  const f = (v: number) => v.toFixed(1);
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}

export type IslandArt = {
  coast: string; // outer coastline
  drying: string; // dashed ring just off the coast
  contours: string[]; // nested topo rings, outer → inner
  stations: [number, number][]; // surveyed points inland
  network: string; // dashed polyline linking the stations
  soundings: { x: number; y: number; v: string }[]; // depth marks in the water
  labelY: number; // y for the landmass name label
};

/**
 * Open-water depth contours for the background chart paper: nested irregular
 * rings centred on (0,0), larger and looser than island contours. Same
 * deterministic machinery, used at very low opacity behind everything.
 */
export function makeContours(seed: string, rings: number, R: number): string[] {
  const rand = mulberry32(hashString(seed));
  const K = 12;
  let prof = Array.from({ length: K }, () => 0.66 + rand() * 0.5);
  for (let s = 0; s < 2; s++) {
    prof = prof.map((p, i) => (prof[(i + K - 1) % K] + 2 * p + prof[(i + 1) % K]) / 4);
  }
  const out: string[] = [];
  for (let r = 0; r < rings; r++) {
    const scale = 1 - r * (0.82 / rings);
    const pts: [number, number][] = prof.map((p, i) => {
      const a = (i / K) * Math.PI * 2;
      const j = 1 + (rand() - 0.5) * 0.2;
      const rr = R * p * scale * j;
      return [Math.cos(a) * rr, Math.sin(a) * rr * 0.72];
    });
    out.push(closedSpline(pts));
  }
  return out;
}

export function makeIsland(seed: string): IslandArt {
  const rand = mulberry32(hashString(seed));
  const K = 14; // radial resolution
  const R = 86; // base radius (viewBox units)

  // Radial profile, smoothed twice so coasts read organic, not noisy.
  let prof = Array.from({ length: K }, () => 0.62 + rand() * 0.55);
  for (let s = 0; s < 2; s++) {
    prof = prof.map((p, i) => (prof[(i + K - 1) % K] + 2 * p + prof[(i + 1) % K]) / 4);
  }

  const ring = (scale: number, jitter: number): [number, number][] =>
    prof.map((p, i) => {
      const a = (i / K) * Math.PI * 2;
      const j = 1 + (rand() - 0.5) * jitter;
      const r = R * p * scale * j;
      return [Math.cos(a) * r, Math.sin(a) * r * 0.8]; // squashed — charts read landscape
    });

  const coastPts = ring(1, 0.1);
  const coast = closedSpline(coastPts);
  const drying = closedSpline(coastPts.map(([x, y]) => [x * 1.08, y * 1.08]));
  const contours = [0.74, 0.53, 0.34].map((s) => closedSpline(ring(s, 0.18)));

  // Station network: three surveyed points inland, linked.
  const stations: [number, number][] = Array.from({ length: 3 }, () => {
    const a = rand() * Math.PI * 2;
    const rr = 0.12 + rand() * 0.34;
    return [Math.cos(a) * R * rr, Math.sin(a) * R * rr * 0.8];
  });
  const network =
    'M ' + stations.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');

  // Depth soundings scattered in the water off the coast.
  const soundings: IslandArt['soundings'] = [];
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2;
    const k = Math.floor((a / (Math.PI * 2)) * K) % K;
    const rr = 1.18 + rand() * 0.32;
    const x = Math.cos(a) * R * prof[k] * rr;
    const y = Math.sin(a) * R * prof[k] * rr * 0.8;
    if (Math.abs(x) > 121 || Math.abs(y) > 86) continue;
    soundings.push({ x: Math.round(x), y: Math.round(y), v: String(Math.round(2 + rand() * 38)) });
  }

  const maxY = Math.max(...coastPts.map((p) => p[1]));
  return {
    coast,
    drying,
    contours,
    stations,
    network,
    soundings,
    labelY: Math.min(maxY * 1.08 + 16, 102),
  };
}
