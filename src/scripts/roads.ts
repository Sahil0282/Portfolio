/**
 * The 16,312 road segments of RoadRakshak (public/roads.bin, made by
 * scripts/build-roads.mjs), loaded once for the RoadRakshak exhibit. Segments are sorted worst score first, so "everything
 * below 40" is simply the first few hundred.
 */
import info from '../data/roads.json';

export const MAP = { width: info.width, height: info.height };
export const TOTAL = info.count;
/** below[s] is how many segments score under s. */
export const below: number[] = info.below;

export type Roads = { xy: Uint16Array; d: Int16Array; score: Uint8Array; highway: Uint8Array };

let loading: Promise<Roads> | null = null;
export function loadRoads(): Promise<Roads> {
  loading ??= fetch('/roads.bin')
    .then((res) => {
      if (!res.ok) throw new Error(`roads.bin: ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buf) => {
      const n = TOTAL;
      return {
        xy: new Uint16Array(buf, 0, n * 2),
        d: new Int16Array(buf, n * 4, n * 2),
        score: new Uint8Array(buf, n * 8, n),
        highway: new Uint8Array(buf, n * 9, n),
      };
    })
    .catch((error) => {
      loading = null; // so the next visitor action can try again
      throw error;
    });
  return loading;
}

/** Sizes a canvas to its box and returns a context in map units. */
export function fit(canvas: HTMLCanvasElement, sharpness = 1) {
  const css = canvas.clientWidth;
  const w = Math.max(1, Math.round(css * Math.min(devicePixelRatio || 1, 2) * sharpness));
  const h = Math.round((w * MAP.height) / MAP.width);
  if (canvas.width !== w) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const scale = w / MAP.width;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineCap = 'round';
  return { ctx, px: MAP.width / css }; // px: one CSS pixel, in map units
}

export function stroke(ctx: CanvasRenderingContext2D, r: Roads, from: number, to: number, color: string, width: number) {
  ctx.beginPath();
  for (let i = from; i < to; i++) {
    const x = r.xy[i * 2];
    const y = r.xy[i * 2 + 1];
    ctx.moveTo(x, y);
    ctx.lineTo(x + r.d[i * 2], y + r.d[i * 2 + 1]);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
