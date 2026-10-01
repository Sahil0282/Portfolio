/** Small human details: Sahil's local time and copy-to-clipboard email. */

/** [data-clock] shows the current time in the given IANA zone, every 15s. */
export function initClock() {
  const els = document.querySelectorAll<HTMLElement>('[data-clock]');
  if (!els.length) return;
  const update = () => {
    els.forEach((el) => {
      const tz = el.dataset.clock || 'Asia/Kolkata';
      try {
        el.textContent = new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: tz,
        }).format(new Date());
      } catch {}
    });
  };
  update();
  setInterval(update, 15000);
}

/** [data-copy="text"] copies text and flips its label to "Copied". */
export function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    const label = btn.querySelector<HTMLElement>('[data-copy-label]');
    const original = label?.textContent ?? '';
    let timer = 0;
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy ?? '';
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        // Clipboard blocked (http, old browser): select a temporary field.
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.append(ta);
        ta.select();
        try {
          ok = document.execCommand('copy');
        } catch {}
        ta.remove();
      }
      btn.classList.toggle('is-copied', ok);
      if (label) label.textContent = ok ? 'Copied' : 'Press ⌘C';
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = original;
      }, 1800);
    });
  });
}
