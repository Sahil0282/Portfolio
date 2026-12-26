/**
 * Tells you which stretch of a pinned section the page is in, without
 * listening to scroll: each stretch is marked by an empty element as long as
 * it lasts, and the browser reports when the top of the screen enters or
 * leaves one.
 */
export function zones(marks: HTMLElement[], change: (mark: HTMLElement, inside: boolean) => void) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => change(e.target as HTMLElement, e.isIntersecting)), {
    rootMargin: '0px 0px -100% 0px',
  });
  marks.forEach((m) => io.observe(m));
}

/** Set on <html> before first paint by layouts/Base.astro: the screen is tall
    enough, and motion is welcome, so the two long sections hold still while
    you scroll through them. */
export const pinned = () => document.documentElement.classList.contains('pin');

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const move = (): ScrollBehavior => (calm.matches ? 'instant' : 'smooth');
/** An element's distance from the top of the page. */
export const pageTop = (el: Element) => el.getBoundingClientRect().top + scrollY;
