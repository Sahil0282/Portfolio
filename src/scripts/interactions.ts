/**
 * Pointer interactions for fine pointers only (mouse / trackpad), all off under
 * reduced motion and on touch screens:
 *   - [data-tilt]   a scene that leans toward the cursor; [data-depth] layers
 *                   inside it parallax by depth, and a soft light follows.
 *   - [data-cursor] areas where the cursor becomes a label badge ("View").
 * Everything moves with transform only, smoothed by a critically-damped lerp.
 */
const canHover = () =>
  matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initTilt() {
  if (!canHover()) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((host) => {
    const scene = host.querySelector<HTMLElement>('[data-tilt-target]') ?? host;
    const layers = [...host.querySelectorAll<HTMLElement>('[data-depth]')];
    const light = host.querySelector<HTMLElement>('[data-tilt-light]');
    const max = Number(host.dataset.tilt) || 5;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, w = 1, h = 1;

    const frame = () => {
      x += (tx - x) * 0.1;
      y += (ty - y) * 0.1;
      scene.style.transform = `perspective(1400px) rotateX(${(-y * max).toFixed(3)}deg) rotateY(${(x * max).toFixed(3)}deg)`;
      for (const l of layers) {
        const d = Number(l.dataset.depth) || 1;
        l.style.translate = `${(x * 14 * d).toFixed(2)}px ${(y * 10 * d).toFixed(2)}px`;
      }
      if (light) light.style.translate = `${(x * w * 0.9).toFixed(1)}px ${(y * h * 0.9).toFixed(1)}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0008 ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    host.addEventListener('pointerenter', () => {
      const r = host.getBoundingClientRect();
      w = r.width;
      h = r.height;
      host.classList.add('is-tilting');
    });
    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    });
    host.addEventListener('pointerleave', () => {
      tx = 0;
      ty = 0;
      host.classList.remove('is-tilting');
      kick();
    });
  });
}

export function initCursor() {
  const zones = document.querySelectorAll<HTMLElement>('[data-cursor]');
  if (!zones.length || !canHover()) return;
  const badge = document.createElement('div');
  badge.className = 'cursor-badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<span class="cursor-badge__label"></span>';
  document.body.append(badge);
  document.documentElement.classList.add('has-cursor');
  const label = badge.querySelector<HTMLElement>('.cursor-badge__label')!;
  let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
  const frame = () => {
    x += (tx - x) * 0.22;
    y += (ty - y) * 0.22;
    badge.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  zones.forEach((zone) => {
    zone.addEventListener('pointerenter', (e) => {
      label.textContent = zone.dataset.cursor || 'View';
      x = tx = e.clientX;
      y = ty = e.clientY;
      badge.classList.add('is-on');
      kick();
    });
    zone.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      kick();
    });
    zone.addEventListener('pointerleave', () => badge.classList.remove('is-on'));
    zone.addEventListener('pointerdown', () => badge.classList.add('is-down'));
    zone.addEventListener('pointerup', () => badge.classList.remove('is-down'));
  });
  addEventListener('scroll', () => badge.classList.remove('is-on'), { passive: true });
}
