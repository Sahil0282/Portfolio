/**
 * Scroll reveals, count-up numbers and magnetic buttons. All three are
 * progressive: without JS (or with reduced motion) content is simply there.
 */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Scroll reveals. Targets are [data-reveal-group] containers (their [data-r]
 * children are choreographed in CSS), standalone [data-r] elements outside any
 * group, and the legacy [data-reveal]. Each gets .is-in once, as it enters.
 */
export function initReveals() {
  const html = document.documentElement;
  const targets = [
    ...document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-group]'),
    ...[...document.querySelectorAll<HTMLElement>('[data-r]')].filter((el) => !el.closest('[data-reveal-group]')),
  ];
  if (!targets.length || reduced() || !('IntersectionObserver' in window)) return;
  // Anything already on screen at load is shown as-is (page-load motion comes
  // from [data-enter]), so the first paint is never followed by a flash.
  const vh = innerHeight;
  targets.forEach((el) => {
    if (el.getBoundingClientRect().top < vh * 0.92) el.classList.add('is-in');
  });
  html.classList.add('js-reveal');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.01 },
  );
  targets.forEach((el) => {
    if (!el.classList.contains('is-in')) io.observe(el);
  });
}

/** Lazy images fade up as they finish loading instead of popping in. The
    eager / high-priority cover is left alone so LCP is never delayed. */
export function initImageDevelop() {
  if (reduced()) return;
  const html = document.documentElement;
  const imgs = [...document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]')].filter(
    (img) => !img.complete,
  );
  if (!imgs.length) return;
  html.classList.add('js-img');
  imgs.forEach((img) => {
    img.classList.add('is-loading');
    const done = () => img.classList.remove('is-loading');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
}

/**
 * [data-count] animates the first number inside it from 0 when it scrolls
 * into view. The final text is in the HTML (no-JS readers and crawlers see
 * the real value), and the element is aria-hidden next to a visually hidden
 * copy, so screen readers never hear the digits mid-count.
 */
export function initCounters() {
  const els = document.querySelectorAll<HTMLElement>('[data-count]');
  if (!els.length || reduced() || !('IntersectionObserver' in window)) return;
  const run = (el: HTMLElement) => {
    const text = el.textContent ?? '';
    const m = text.match(/\d[\d,]*(\.\d+)?/);
    if (!m) return;
    const raw = m[0];
    const target = parseFloat(raw.replace(/,/g, ''));
    const decimals = m[1] ? m[1].length - 1 : 0;
    const commas = raw.includes(',');
    const before = text.slice(0, m.index);
    const after = text.slice((m.index ?? 0) + raw.length);
    const dur = Math.min(1600, 700 + Math.log10(target + 1) * 260);
    const start = performance.now();
    const fmt = (v: number) => {
      const s = v.toFixed(decimals);
      return commas ? Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals }) : s;
    };
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = before + fmt(target * eased) + after;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = text;
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          run(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
}

/** [data-magnetic] buttons lean toward a nearby cursor, then spring back. */
export function initMagnetic() {
  if (reduced() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    const strength = 0.28;
    const animate = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) raf = requestAnimationFrame(animate);
      else if (tx === 0 && ty === 0) el.style.transform = '';
    };
    const kick = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(animate);
    };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength * 1.4;
      kick();
    });
    el.addEventListener('pointerleave', () => {
      tx = 0;
      ty = 0;
      kick();
    });
  });
}
