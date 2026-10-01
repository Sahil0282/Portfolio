/**
 * A smaller sibling of the hero lens, for glyph-set wordmarks (the footer and
 * the 404). Markup inside a [data-ml] root:
 *
 *   [data-ml-lens]     the circular aperture (moves with transform)
 *   [data-ml-content]  the x-ray copy inside it (moves with the inverse
 *                      transform, so it stays registered with the surface)
 *   [data-ml-ring]     the accent ring, with an optional [data-ml-readout]
 *
 * Fine pointers: the lens opens on hover and follows with a spring. Every
 * pointer: the first time the mark is on screen, the lens sweeps across it
 * once, then parks on [data-ml-park] if there is one, or closes. Reduced
 * motion: no sweep and no spring. Compositor-only; nothing repaints per frame.
 */
export function initMarkLens(root: HTMLElement) {
  const lens = root.querySelector<HTMLElement>('[data-ml-lens]');
  const content = root.querySelector<HTMLElement>('[data-ml-content]');
  const ring = root.querySelector<HTMLElement>('[data-ml-ring]');
  const readout = root.querySelector<HTMLElement>('[data-ml-readout]');
  if (!lens || !content || !ring) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let R = 90;
  let w = 0;
  let h = 0;
  let x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, s = 0, ts = 0;
  let raf = 0;
  let sweeping = false;
  let park: { x: number; y: number } | null = null;
  let lastWord: Element | null = null;

  const measure = () => {
    w = root.clientWidth;
    h = root.clientHeight;
    R = Math.round(Math.max(48, Math.min(130, h * 0.42)));
    root.style.setProperty('--ml-r', `${R}px`);
    const p = root.querySelector<HTMLElement>('[data-ml-park]');
    if (p) {
      const rr = root.getBoundingClientRect();
      const pr = p.getBoundingClientRect();
      park = { x: pr.left - rr.left + pr.width * 0.5, y: pr.top - rr.top + pr.height * 0.5 };
    }
  };

  const place = () => {
    const k = Math.max(s, 0.02);
    const t = `translate3d(${(x - R).toFixed(2)}px, ${(y - R).toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
    lens.style.transform = t;
    ring.style.transform = t;
    ring.classList.toggle('is-left', x + R + 260 > w);
    content.style.transform = `translate(${R}px, ${R}px) scale(${(1 / k).toFixed(5)}) translate(${(-x).toFixed(2)}px, ${(-y).toFixed(2)}px)`;
    const o = s < 0.03 ? '0' : '1';
    lens.style.opacity = o;
    ring.style.opacity = o;
  };

  const inspect = () => {
    if (!readout) return;
    const rr = root.getBoundingClientRect();
    const el = document.elementFromPoint(rr.left + x, rr.top + y)?.closest('[data-inspect]') ?? null;
    if (el === lastWord) return;
    lastWord = el;
    readout.textContent = el ? (el as HTMLElement).dataset.inspect ?? '' : '';
  };

  const loop = () => {
    raf = 0;
    if (sweeping) return;
    if (reduced) {
      x = tx;
      y = ty;
      s = ts;
    } else {
      vx = (vx + (tx - x) * 0.09) * 0.72;
      vy = (vy + (ty - y) * 0.09) * 0.72;
      x += vx;
      y += vy;
      s += (ts * (1 + Math.min(Math.hypot(vx, vy) / 120, 0.1)) - s) * 0.14;
    }
    place();
    inspect();
    if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1 || Math.abs(ts - s) > 0.002) kick();
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  const local = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  if (fine) {
    root.addEventListener('pointerenter', (e) => {
      if (sweeping) return;
      const p = local(e);
      if (ts === 0) {
        x = p.x;
        y = p.y;
      }
      tx = p.x;
      ty = p.y;
      ts = 1;
      kick();
    });
    root.addEventListener('pointermove', (e) => {
      if (sweeping) return;
      const p = local(e);
      tx = p.x;
      ty = p.y;
      ts = 1;
      kick();
    });
    root.addEventListener('pointerleave', () => {
      if (sweeping) return;
      if (park) {
        tx = park.x;
        ty = park.y;
      } else ts = 0;
      kick();
    });
  }

  // One sweep along the baseline band, the first time the mark is seen.
  const sweep = () => {
    sweeping = true;
    const y0 = h * 0.55;
    const from = { x: -R * 0.2, y: y0 };
    const to = park ?? { x: w + R * 0.2, y: y0 };
    const dur = park ? 1500 : 1900;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      x = from.x + (to.x - from.x) * e;
      // a gentle arc, so it reads as a hand-held glass rather than a scanner
      y = from.y + (to.y - from.y) * e - Math.sin(e * Math.PI) * h * 0.12;
      s = park ? Math.min(1, t * 4) : Math.sin(Math.min(1, t * 1.05) * Math.PI) ** 0.35;
      place();
      inspect();
      if (t < 1) requestAnimationFrame(step);
      else {
        sweeping = false;
        tx = x;
        ty = y;
        ts = park ? 1 : 0;
        s = park ? 1 : 0;
        place();
        if (readout && !park) readout.textContent = '';
      }
    };
    requestAnimationFrame(step);
  };

  const start = () => {
    measure();
    if (park) {
      x = tx = park.x;
      y = ty = park.y;
    }
    place();
    new ResizeObserver(() => {
      measure();
      if (park && !sweeping) {
        x = tx = park.x;
        y = ty = park.y;
      }
      place();
    }).observe(root);
    if (reduced) {
      if (park) {
        s = ts = 1;
        place();
        inspect();
      }
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setTimeout(sweep, 250);
      },
      { threshold: 0.7 },
    );
    io.observe(root);
  };
  (document.fonts?.ready ?? Promise.resolve()).then(start);
}
