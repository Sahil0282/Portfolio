/**
 * Theme toggle. The initial theme is applied before first paint by the inline
 * script in Base.astro (saved choice → system preference). This module wires
 * the toggle buttons, persists explicit choices and follows the system while
 * the visitor hasn't chosen.
 */
import { centerOf, revealCircle } from './reveal-circle';

type Theme = 'light' | 'dark';
const html = document.documentElement;
const media = matchMedia('(prefers-color-scheme: dark)');

const current = (): Theme => (html.dataset.theme === 'dark' ? 'dark' : 'light');

function saved(): Theme | null {
  try {
    const v = localStorage.getItem('theme');
    return v === 'dark' || v === 'light' ? v : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme) {
  html.dataset.theme = theme;
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(theme === 'dark'));
  });
  // Keep the browser chrome in step with the page (and with X-ray inversion).
  syncThemeColor();
}

export function syncThemeColor() {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
  if (meta) meta.content = getComputedStyle(document.body).backgroundColor;
}

export function initTheme() {
  apply(current());
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next: Theme = current() === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', next);
      } catch {}
      const [x, y] = centerOf(btn);
      revealCircle(() => apply(next), x, y);
    });
  });
  media.addEventListener('change', (e) => {
    if (!saved()) apply(e.matches ? 'dark' : 'light');
  });
}
