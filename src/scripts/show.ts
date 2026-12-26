/**
 * Lets a working part on the home page show what it does when its project
 * arrives, because most visitors only scroll. It plays once, and stops for good
 * the moment somebody touches it.
 *
 * `play` gets a `wait` that rejects once it has been stopped, so a show is just
 * a few awaits in a row.
 */
export function showOnce(root: HTMLElement, play: (wait: (ms: number) => Promise<void>) => Promise<void>) {
  let live = true;
  const stop = () => (live = false);
  ['pointerdown', 'keydown', 'focusin'].forEach((type) => root.addEventListener(type, stop, { once: true, passive: true }));
  const wait = (ms: number) => new Promise<void>((go, no) => setTimeout(() => (live ? go() : no()), ms));
  root.addEventListener('arrive', () => live && play(wait).catch(() => {}), { once: true });
}
