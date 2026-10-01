/**
 * X-ray HUD + element overlay. Loaded on demand the first time X-ray mode is
 * switched on. Everything it shows is measured from the live page:
 *   - LCP and CLS via PerformanceObserver (buffered, so history is included)
 *   - requests and bytes from the Resource Timing API
 *   - DOM size, frame rate, viewport
 * Elements marked with [data-x="label"] get a dashed box and a label with
 * their rendered size, drawn in an overlay layer (like devtools), so the page
 * itself is never restyled or re-laid-out.
 */

const html = document.documentElement;
let root: HTMLElement | null = null;
let overlay: HTMLElement | null = null;
let raf = 0;
let resizeObs: ResizeObserver | null = null;
let lcp = 0;
let cls = 0;
let observing = false;

const kb = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`);

function observeVitals() {
  if (observing || typeof PerformanceObserver === 'undefined') return;
  observing = true;
  try {
    new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1);
      if (last) lcp = last.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!e.hadRecentInput) cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
}

function transfer() {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  const bucket = { js: [0, 0], css: [0, 0], font: [0, 0], img: [0, 0], other: [0, 0] } as Record<string, [number, number]>;
  let total = nav ? nav.encodedBodySize : 0;
  let count = nav ? 1 : 0;
  for (const r of res) {
    const size = r.encodedBodySize || r.transferSize || 0;
    const path = r.name.split('?')[0];
    const type = /\.m?js$/.test(path)
      ? 'js'
      : /\.css$/.test(path)
        ? 'css'
        : /\.(woff2?|ttf|otf)$/.test(path)
          ? 'font'
          : /\.(avif|webp|png|jpe?g|svg|gif)$/.test(path) || r.initiatorType === 'img'
            ? 'img'
            : 'other';
    bucket[type][0] += 1;
    bucket[type][1] += size;
    total += size;
    count += 1;
  }
  return { total, count, bucket };
}

function row(k: string, v: string) {
  return `<div class="xh__row"><dt>${k}</dt><dd>${v}</dd></div>`;
}

let frames = 0;
let fps = 0;
let fpsStart = performance.now();

function tick(now: number) {
  frames++;
  if (now - fpsStart >= 1000) {
    fps = Math.round((frames * 1000) / (now - fpsStart));
    frames = 0;
    fpsStart = now;
    render();
  }
  raf = requestAnimationFrame(tick);
}

function render() {
  if (!root) return;
  const t = transfer();
  const b = t.bucket;
  const dl = root.querySelector('.xh__list');
  if (!dl) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  dl.innerHTML =
    row('LCP', lcp ? `${Math.round(lcp)} ms` : '—') +
    row('CLS', cls.toFixed(3)) +
    row('Requests', `${t.count} · ${kb(t.total)}`) +
    row('JS', `${b.js[0]} · ${kb(b.js[1])}`) +
    row('CSS', b.css[0] ? `${b.css[0]} · ${kb(b.css[1])}` : 'inlined') +
    row('Fonts', `${b.font[0]} · ${kb(b.font[1])}`) +
    row('Images', `${b.img[0]} · ${kb(b.img[1])}`) +
    row('DOM', `${document.getElementsByTagName('*').length.toLocaleString('en-US')} nodes`) +
    row('Frame rate', `${fps || '—'} fps`) +
    row('Viewport', `${innerWidth}×${innerHeight} @${Math.round(devicePixelRatio * 100) / 100}x`) +
    row('Motion', reduced ? 'reduced' : 'full') +
    row('Theme', `${html.dataset.theme ?? 'system'} → inverted`);
  const fpsEl = root.querySelector('.xh__fps');
  if (fpsEl) fpsEl.textContent = `${fps || '—'} fps`;
}

function drawOverlay() {
  if (!overlay) return;
  const sx = scrollX;
  const sy = scrollY;
  const frag = document.createDocumentFragment();
  document.querySelectorAll<HTMLElement>('[data-x]').forEach((el) => {
    if (el.closest('[inert], [hidden]')) return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const box = document.createElement('div');
    box.className = 'xo__box';
    box.style.cssText = `left:${r.left + sx}px;top:${r.top + sy}px;width:${r.width}px;height:${r.height}px`;
    const label = document.createElement('span');
    label.className = 'xo__label';
    let extra = '';
    const img = el.matches('img')
      ? (el as HTMLImageElement)
      : el.matches('figure, picture')
        ? el.querySelector('img')
        : null;
    if (img && img.naturalWidth) {
      const ext = (img.currentSrc.split('?')[0].match(/\.(\w+)$/) || [])[1];
      extra = ` · src ${img.naturalWidth}×${img.naturalHeight}${ext ? ' ' + ext : ''}`;
    }
    label.textContent = `${el.dataset.x} · ${Math.round(r.width)}×${Math.round(r.height)}${extra}`;
    box.append(label);
    frag.append(box);
  });
  overlay.replaceChildren(frag);
  overlay.style.height = `${document.documentElement.scrollHeight}px`;
}

let pending = 0;
const scheduleOverlay = () => {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(drawOverlay);
};

export function mount() {
  observeVitals();
  if (!root) {
    root = document.createElement('aside');
    root.className = 'xh';
    root.setAttribute('aria-label', 'X-ray: live page metrics');
    root.innerHTML = `
      <div class="xh__head">
        <button class="xh__title" type="button" aria-expanded="true">
          <span class="xh__dot" aria-hidden="true"></span>X-ray <span class="xh__fps"></span>
        </button>
        <button class="xh__close" type="button" aria-label="Exit X-ray mode">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
        </button>
      </div>
      <dl class="xh__list"></dl>
      <p class="xh__foot">Measured live from this page. Press <kbd>X</kbd> or <kbd>Esc</kbd> to exit.</p>`;
    const title = root.querySelector<HTMLButtonElement>('.xh__title')!;
    title.addEventListener('click', () => {
      const open = root!.classList.toggle('is-collapsed') === false;
      title.setAttribute('aria-expanded', String(open));
    });
    root.querySelector('.xh__close')!.addEventListener('click', () => {
      import('./xray').then((m) => m.setXray(false));
    });
    if (matchMedia('(max-width: 40em)').matches) {
      root.classList.add('is-collapsed');
      title.setAttribute('aria-expanded', 'false');
    }
  }
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'xo';
    overlay.setAttribute('aria-hidden', 'true');
  }
  document.body.append(overlay, root);
  render();
  drawOverlay();
  document.fonts?.ready.then(scheduleOverlay);
  addEventListener('resize', scheduleOverlay);
  addEventListener('load', scheduleOverlay);
  resizeObs = new ResizeObserver(scheduleOverlay);
  resizeObs.observe(document.body);
  fpsStart = performance.now();
  frames = 0;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tick);
}

export function unmount() {
  cancelAnimationFrame(raf);
  resizeObs?.disconnect();
  removeEventListener('resize', scheduleOverlay);
  root?.remove();
  overlay?.remove();
}
