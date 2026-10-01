/**
 * X-ray mode: the whole page inverts and shows how it's built — the grid,
 * element outlines labelled with their real rendered sizes, and a HUD of live
 * performance numbers. Toggle with the nav button, the hero lens, or "X".
 * The HUD code is only downloaded the first time X-ray mode is switched on.
 */
import { revealCircle } from './reveal-circle';
import { syncThemeColor } from './theme';

const html = document.documentElement;
let hud: Promise<typeof import('./xray-hud')> | null = null;

export const isXray = () => html.hasAttribute('data-xray');

function persist(on: boolean) {
  try {
    if (on) sessionStorage.setItem('xray', '1');
    else sessionStorage.removeItem('xray');
  } catch {}
}

function sync(on: boolean) {
  document.querySelectorAll<HTMLButtonElement>('[data-xray-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
  });
  if (on) {
    hud ??= import('./xray-hud');
    hud.then((m) => m.mount()).catch(() => {});
  } else {
    hud?.then((m) => m.unmount()).catch(() => {});
  }
  syncThemeColor();
  dispatchEvent(new CustomEvent('xray:change', { detail: { on } }));
}

export function setXray(on: boolean, x?: number, y?: number) {
  if (on === isXray()) return;
  persist(on);
  revealCircle(
    () => {
      html.toggleAttribute('data-xray', on);
      sync(on);
    },
    x,
    y,
  );
}

export function toggleXray(x?: number, y?: number) {
  setXray(!isXray(), x, y);
}

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

export function initXray() {
  // The head script may already have restored X-ray mode for this session.
  sync(isXray());
  document.querySelectorAll<HTMLButtonElement>('[data-xray-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = btn.getBoundingClientRect();
      toggleXray(r.left + r.width / 2, r.top + r.height / 2);
    });
  });
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
    if (e.key === 'x' || e.key === 'X') {
      e.preventDefault();
      toggleXray();
    } else if (e.key === 'Escape' && isXray()) {
      setXray(false);
    }
  });
}
