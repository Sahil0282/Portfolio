/** Lazy images fade up as they finish loading instead of popping in. The
    eager cover is left alone, so it is never delayed. */
export function initImageDevelop() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const imgs = [...document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]')].filter((img) => !img.complete);
  if (!imgs.length) return;
  document.documentElement.classList.add('js-img');
  imgs.forEach((img) => {
    img.classList.add('is-loading');
    const done = () => img.classList.remove('is-loading');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
}
