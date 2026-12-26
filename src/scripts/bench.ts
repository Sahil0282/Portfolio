/**
 * The projects on the home page (components/Bench.astro). Scrolling moves
 * everything there by itself; nothing here runs while it does. This keeps track
 * of whose turn it is, and answers choices: a name on the rail, a link to a
 * project, a plate pulled out to be read.
 */
import { calm, move, pageTop, pinned, zones } from './zones';

const bench = document.querySelector<HTMLElement>('[data-bench]');

if (bench) {
  const all = <T extends HTMLElement>(sel: string) => [...bench.querySelectorAll<T>(sel)];
  const stages = all('[data-stage]');
  const tabs = all<HTMLAnchorElement>('[data-tab]');
  const strip = bench.querySelector<HTMLElement>('[data-tabs]')!;
  const phase = (k: number, name: string) => bench.querySelector<HTMLElement>(`[data-zone="${name}"][data-k="${k}"]`);
  let now = 0;

  // Waiting off to the side, a project's pictures don't count as nearly in
  // sight, so the browser would only fetch them as they slide in. Fetch them
  // one project ahead, once the visitor is on the way here.
  let close = false;
  const fetchNear = () => close && all<HTMLImageElement>('[data-near] img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
  const coming = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      coming.disconnect();
      close = true;
      fetchNear();
      knock(stages[now]);
    },
    { rootMargin: '60%' },
  );
  coming.observe(bench);

  // A demo on free hosting may be asleep, and takes up to a minute to wake. Knock
  // when its project comes up, so it is ready by the time somebody presses it.
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  const knock = (s: HTMLElement) => {
    const url = s.dataset.wake;
    if (!url || !close || local) return;
    delete s.dataset.wake;
    fetch(url, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {});
  };

  // ── Whose turn it is ──────────────────────────────────────────────────
  function mark(k: number) {
    now = k;
    stages.forEach((s, i) => {
      s.toggleAttribute('data-on', i === k);
      s.toggleAttribute('data-near', Math.abs(i - k) < 2);
      s.toggleAttribute('data-past', i < k);
    });
    fetchNear();
    knock(stages[k]);
    tabs.forEach((t, i) => (i === k ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
    const t = tabs[k].parentElement!;
    if (t.offsetLeft < strip.scrollLeft || t.offsetLeft + t.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: move() });
    }
  }
  /** The layer that has stepped forward, of the project that is open. */
  function read(k: number, i: number) {
    stages[k].querySelectorAll('[data-layer]').forEach((li, n) => li.toggleAttribute('data-read', n === i));
  }
  // The time a stack stands open is shared by its layers.
  const turns: HTMLElement[] = [];
  stages.forEach((s, k) => {
    const open = phase(k, 'open');
    const layers = s.querySelectorAll('[data-layer]');
    layers.forEach((_, i) => {
      const z = document.createElement('i');
      z.dataset.read = String(i);
      z.dataset.k = String(k);
      z.setAttribute('aria-hidden', 'true');
      z.style.cssText = `position:absolute;inset:${(i / layers.length) * 100}% auto auto 0;width:1px;height:${100 / layers.length}%`;
      open!.append(z);
      turns.push(z);
    });
  });
  zones([...all('[data-zone]'), ...turns], (z, inside) => {
    const k = Number(z.dataset.k);
    const i = z.dataset.read;
    if (i !== undefined) {
      if (inside) read(k, Number(i));
      else if (stages[k].querySelector(`[data-layer]:nth-child(${Number(i) + 1})[data-read]`)) read(k, -1);
      return;
    }
    if (z.dataset.zone === 'on') return inside && mark(k);
    stages[k].toggleAttribute(`data-${z.dataset.zone}`, inside);
    // It has arrived and stands upright: its working part shows what it does,
    // once, by itself (see scripts/show.ts).
    if (z.dataset.zone === 'shut' && inside && pinned() && !calm.matches) stages[k].querySelectorAll('.ex').forEach((x) => x.dispatchEvent(new CustomEvent('arrive')));
    if (z.dataset.zone === 'open' && !inside && out && stages[k].contains(out.li)) release();
  });

  /** Scrolls to where a project works (`shut`) or stands open. */
  function go(k: number, at: 'shut' | 'open', behavior = move()) {
    const z = phase(k, at) ?? phase(k, 'on')!;
    if (!pinned()) return stages[k].scrollIntoView({ behavior });
    scrollTo({ top: pageTop(z) + z.offsetHeight * (at === 'open' ? 0.12 : 0.35), behavior });
  }

  // Tabbing into something that is out of sight brings it into place.
  bench.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement;
    const k = stages.findIndex((s) => s.contains(el));
    if (k < 0 || !pinned()) return;
    const s = stages[k];
    if (el.closest('[data-layer]')) {
      if (!s.hasAttribute('data-open')) go(k, 'open', 'instant');
    } else if (!s.hasAttribute('data-on') || (el.closest('[data-front]') && s.hasAttribute('data-tilt'))) go(k, 'shut', 'instant');
  });

  // ── One plate, pulled out to be read ──────────────────────────────────
  const REST = `translate(-50%, -50%) translate(var(--dx), calc((var(--i) - var(--c)) * var(--gap) - var(--rise))) rotateX(var(--tip)) rotateZ(var(--turn)) scale(var(--fit))`;
  const READ = `translate(-50%, -50%) translate(var(--read), calc(var(--rise) * -1)) rotateX(0deg) rotateZ(0deg) scale(var(--out-fit))`;
  let out: { li: HTMLElement; motion: Animation } | null = null;
  const button = (li: HTMLElement) => li.querySelector<HTMLButtonElement>('.st__pull')!;

  function release() {
    if (!out) return;
    const { li, motion } = out;
    out = null;
    li.removeAttribute('data-out');
    li.parentElement!.removeAttribute('data-pulled');
    button(li).setAttribute('aria-pressed', 'false');
    motion.playbackRate = -1.25;
    motion.play();
    motion.finished.then(() => motion.cancel(), () => {});
  }
  function pull(li: HTMLElement) {
    const again = out?.li === li;
    release();
    if (again) return;
    const stage = li.closest<HTMLElement>('[data-stage]')!;
    // The top plate is the working part: it stands up by itself.
    if (pinned() && li === li.parentElement!.firstElementChild) return go(stages.indexOf(stage), 'shut');
    const plate = li.querySelector<HTMLElement>('.st__plate')!;
    plate.getAnimations().forEach((a) => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition) && a.cancel());
    li.setAttribute('data-out', '');
    li.parentElement!.setAttribute('data-pulled', '');
    button(li).setAttribute('aria-pressed', 'true');
    const motion = plate.animate([{ transform: REST }, { transform: READ }], {
      delay: calm.matches ? 0 : 90,
      duration: calm.matches ? 1 : 560,
      easing: 'cubic-bezier(0.6, 0, 0.2, 1)',
      fill: 'both',
    });
    out = { li, motion };
    // In the page, the figure may have scrolled off above its labels.
    if (!pinned()) {
      const top = li.parentElement!.getBoundingClientRect().top;
      if (top < 0) scrollBy({ top: top - 72, behavior: move() });
    }
  }
  all('[data-pull]').forEach((span) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'st__pull';
    b.setAttribute('aria-pressed', 'false');
    b.title = 'Pull this layer out';
    b.append(...span.childNodes);
    span.replaceWith(b);
    const li = b.closest<HTMLElement>('[data-layer]')!;
    b.addEventListener('click', () => pull(li));
    li.querySelector('.st__plate')!.addEventListener('click', () => (!pinned() || li.closest('[data-stage]')!.hasAttribute('data-open')) && pull(li));
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && out) release();
  });

  // ── Links to a project, from anywhere on the page or another one ──────
  const find = (hash: string) => (hash ? stages.findIndex((s) => `#${s.id}` === hash) : -1);
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
    const k = a ? find(a.hash) : -1;
    if (k < 0 || e.defaultPrevented) return;
    e.preventDefault();
    history.replaceState(history.state, '', a!.hash);
    go(k, 'shut');
  });
  const arrive = () => {
    const k = find(location.hash);
    if (k >= 0) go(k, 'shut', 'instant');
  };
  addEventListener('hashchange', arrive);
  mark(now);
  arrive();
  // Until the page has loaded the browser keeps going to the element itself,
  // and that is the top of the section for every project.
  if (location.hash && document.readyState !== 'complete') {
    let moved = false;
    ['wheel', 'touchstart', 'keydown'].forEach((type) => addEventListener(type, () => (moved = true), { once: true, passive: true }));
    addEventListener('load', () => setTimeout(() => moved || arrive()), { once: true });
  }
}
