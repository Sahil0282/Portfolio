/**
 * Runs a DOM update inside a View Transition that reveals the new state as a
 * growing circle from (x, y) — the "lens" transition shared by the theme
 * switch and X-ray mode. Falls back to an instant swap when View Transitions
 * are unsupported or the visitor prefers reduced motion.
 */
export function revealCircle(update: () => void, x = innerWidth / 2, y = innerHeight / 2): Promise<void> {
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('startViewTransition' in document) || reduced || document.visibilityState !== 'visible') {
    update();
    return Promise.resolve();
  }
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  html.classList.add('vt-circle');
  const vt = (document as Document & { startViewTransition: (cb: () => void) => ViewTransition }).startViewTransition(update);
  vt.ready
    .then(() => {
      html.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 680, easing: 'cubic-bezier(0.7, 0, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
  return vt.finished.finally(() => html.classList.remove('vt-circle'));
}

/** Center of an element, for starting a reveal from a button. */
export function centerOf(el: Element | null | undefined): [number, number] {
  if (!el) return [innerWidth / 2, innerHeight / 2];
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}
