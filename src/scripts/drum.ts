/**
 * The drum of skills (components/Drum.astro) turns with the scroll by itself.
 * This notes which slat is in front, so its story shows, and takes a click on a
 * group's name there.
 */
import { move, pageTop, pinned, zones } from './zones';

const drum = document.querySelector<HTMLElement>('[data-drum]');

if (drum) {
  const says = [...drum.querySelectorAll<HTMLElement>('[data-skill]')];
  const slats = [...drum.querySelectorAll<HTMLElement>('[data-slat]')];
  const names = [...drum.querySelectorAll<HTMLElement>('[data-name]')];
  const tabs = [...drum.querySelectorAll<HTMLAnchorElement>('[data-tab]')];
  const groups = tabs.map((t) => drum.querySelector<HTMLElement>(t.hash)!);
  const [first, last] = [Number(drum.dataset.first), Number(drum.dataset.last)];
  const step = (last - first) / Math.max(1, says.length - 1);

  // Browsers without scroll timelines turn the drum a slat at a time.
  const reel = CSS.supports('animation-timeline: view()') ? null : drum.querySelector<HTMLElement>('[data-reel]');
  let now = 0;
  const mark = (i: number) => {
    // Only the two that change: this runs in the middle of a scroll.
    [says, slats, names].forEach((set) => {
      set[now].removeAttribute('data-on');
      set[i].setAttribute('data-on', '');
    });
    now = i;
    reel?.style.setProperty('--now', String(i));
    tabs.forEach((t, n) => {
      const here = groups[n].contains(says[i]);
      if (here !== t.hasAttribute('aria-current')) here ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
    });
  };

  // One marker per slat, along the distance the drum is pinned for.
  const track = document.createElement('div');
  track.setAttribute('aria-hidden', 'true');
  track.style.cssText = 'position:absolute;inset:0 auto auto 0;width:1px;height:var(--travel);visibility:hidden';
  const marks = says.map((_, i) => {
    const m = document.createElement('i');
    // The first and the last reach a screen past the section, for anyone who
    // comes to it from a jump.
    const top = i ? `${(first + step * (i - 0.5)) * 100}%` : '-100svh';
    const end = i < says.length - 1 ? `${(1 - first - step * (i + 0.5)) * 100}%` : '-100svh';
    m.style.cssText = `position:absolute;left:0;width:1px;top:${top};bottom:${end}`;
    m.dataset.i = String(i);
    track.append(m);
    return m;
  });
  drum.prepend(track);
  zones(marks, (m, inside) => inside && mark(Number(m.dataset.i)));

  tabs.forEach((t, n) =>
    t.addEventListener('click', (e) => {
      if (!pinned()) return;
      e.preventDefault();
      const i = says.findIndex((s) => groups[n].contains(s));
      scrollTo({ top: pageTop(drum) + (drum.offsetHeight - innerHeight) * (first + step * i), behavior: move() });
    }),
  );
}
