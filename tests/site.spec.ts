import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/', '/work/', '/work/repoexplorer/', '/work/roadrakshak/', '/work/layerforge/', '/about/'];

/** Collect console errors and uncaught exceptions for a page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

/** Scroll through the page so every scroll-reveal finishes before auditing
    (axe would otherwise measure elements frozen mid-fade). */
async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 300) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(1300);
}

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} renders, has one h1, no console errors, passes axe`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page).toHaveTitle(/Sahil Dhawane/);
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBeTruthy();

      await revealAll(page);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const summary = axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
      expect(summary, summary.join('\n')).toEqual([]);
      expect(errors, errors.join('\n')).toEqual([]);
    });

    test(`${path} has no horizontal overflow`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('unknown routes return the designed 404', async ({ page }) => {
    const res = await page.goto('/this-does-not-exist/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('opaque');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test.describe('links', () => {
  test('every internal link resolves', async ({ page, request }) => {
    const seen = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')!));
      for (const href of hrefs) {
        if (!href.startsWith('/') || href.startsWith('//')) continue;
        const clean = href.split('#')[0];
        if (!clean || seen.has(clean)) continue;
        seen.add(clean);
        const res = await request.get(clean);
        expect(res.status(), `${clean} (linked from ${path})`).toBe(200);
      }
    }
    for (const asset of ['/robots.txt', '/sitemap.xml', '/og/home.png', '/favicon.svg', '/favicon.ico', '/site.webmanifest', '/Sahil-Dhawane-Resume.pdf']) {
      const res = await request.get(asset);
      expect(res.status(), asset).toBe(200);
    }
  });
});

test.describe('interactions', () => {
  test('theme toggle switches and persists', async ({ page, isMobile }) => {
    await page.goto('/');
    const html = page.locator('html');
    const before = await html.getAttribute('data-theme');
    await page.locator('[data-theme-toggle]').click();
    await expect(html).not.toHaveAttribute('data-theme', before!);
    const after = await html.getAttribute('data-theme');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', after!);
    void isMobile;
  });

  test('X-ray mode toggles with the keyboard and shows live metrics', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcut is a desktop affordance');
    await page.goto('/');
    await page.keyboard.press('x');
    await expect(page.locator('html')).toHaveAttribute('data-xray', '');
    await expect(page.locator('.xh')).toBeVisible();
    await expect(page.locator('.xh__list')).toContainText('CLS');
    await expect(page.locator('.xo__box').first()).toBeAttached();
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveAttribute('data-xray', '');
  });

  test('the hero lens appears and follows the pointer', async ({ page, isMobile }) => {
    test.skip(isMobile, 'pointer follow is desktop-only; touch parks the lens');
    await page.goto('/');
    const lens = page.locator('[data-lens]');
    await expect(lens).toHaveCSS('opacity', '1', { timeout: 5000 });
    const before = await lens.evaluate((el) => el.style.transform);
    await page.mouse.move(1100, 480, { steps: 6 });
    await page.waitForTimeout(700);
    const after = await lens.evaluate((el) => el.style.transform);
    expect(after).not.toBe(before);
    await expect(page.locator('[data-lens-readout]')).toContainText(/›|·/);
  });

  test('tracing a project lights only its layers and announces the result', async ({ page }) => {
    await page.goto('/');
    const map = page.locator('[data-stackmap]');
    const btn = map.locator('[data-proj="layerforge"]');
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(map).toHaveAttribute('data-active', 'layerforge');
    await expect(map.locator('[data-live]')).toContainText(/LayerForge used \d+ of these tools, across \d+ layers/);
    // Some layers light, some don't: the trace is selective, not all-or-nothing.
    const lit = await map.locator('.sm__layer.has-hit').count();
    const total = await map.locator('.sm__layer').count();
    expect(lit).toBeGreaterThan(0);
    expect(lit).toBeLessThan(total);
    // A second press clears it.
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await expect(map).not.toHaveAttribute('data-active', /.+/);
  });

  test('the footer wordmark and 404 lens are decorative and stay out of the accessibility tree', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer [data-ml]')).toHaveAttribute('aria-hidden', 'true');
    await page.goto('/this-does-not-exist/');
    await expect(page.locator('main [data-ml-lens]')).toHaveAttribute('aria-hidden', 'true');
    // The real heading is still the accessible one.
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(/Page not found/);
  });

  test('printing shows every heading and drops the chrome, whatever the theme', async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: 'dark' });
    const page = await ctx.newPage();
    for (const path of ['/', '/work/layerforge/', '/about/']) {
      await page.goto(path);
      await page.emulateMedia({ media: 'print' });
      // No reveal offset survives into print (guards against the minifier
      // folding the reset into a transform shorthand, as it once did).
      const offsets = await page.$$eval('.mask-line > span', (spans) =>
        spans.map((s) => getComputedStyle(s).translate).filter((t) => t !== 'none' && t !== '0px'),
      );
      expect(offsets, `${path}: headings still offset in print`).toEqual([]);
      // Dark-theme visitors still print dark text on paper.
      const body = await page.locator('body').evaluate((b) => getComputedStyle(b).color);
      expect(body, `${path}: body text colour in print`).toBe('rgb(22, 20, 15)');
      await expect(page.locator('.nav')).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
    }
    await ctx.close();
  });

  test('without JavaScript: no dead controls, and phones can still navigate', async ({ browser }) => {
    for (const viewport of [{ width: 375, height: 812 }, { width: 1280, height: 900 }]) {
      const ctx = await browser.newContext({ javaScriptEnabled: false, viewport });
      const page = await ctx.newPage();
      for (const path of ['/', '/work/roadrakshak/']) {
        await page.goto(path);
        // Every visible button outside a form would need JS to do anything.
        const dead = await page.$$eval('button', (bs) =>
          bs.filter((b) => b.offsetParent !== null && !b.closest('form')).map((b) => b.getAttribute('aria-label') || b.textContent?.trim()),
        );
        expect(dead, `${path} @${viewport.width}px: buttons that need JS`).toEqual([]);
        // The page links are reachable directly.
        await expect(page.locator('.nav__links a[href="/work/"]')).toBeVisible();
        await expect(page.locator('.nav__links a[href="/about/"]')).toBeVisible();
        // Live clocks need script; without it they'd show a "—" placeholder.
        await expect(page.locator('time[data-clock]:visible')).toHaveCount(0);
      }
      // Enlarge is a real link to the full-size image.
      await page.goto('/work/roadrakshak/');
      expect(await page.locator('.cs-zoom').getAttribute('href')).toMatch(/\.(webp|png|avif)$/);
      await ctx.close();
    }
  });

  test('"Increase contrast" strengthens secondary text and drops the grain', async ({ browser }) => {
    const read = async (contrast: 'more' | 'no-preference') => {
      const ctx = await browser.newContext({ contrast, colorScheme: 'light' });
      const page = await ctx.newPage();
      await page.goto('/');
      const r = await page.evaluate(() => ({
        meta: getComputedStyle(document.querySelector('.subtle')!).color,
        grain: getComputedStyle(document.body, '::after').display,
      }));
      await ctx.close();
      return r;
    };
    const normal = await read('no-preference');
    const more = await read('more');
    expect(normal.grain).not.toBe('none');
    expect(more.grain).toBe('none');
    expect(more.meta).not.toBe(normal.meta);
  });

  test('the email address never breaks mid-word', async ({ browser }) => {
    for (const width of [320, 375, 1024, 1280]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await ctx.newPage();
      await page.goto('/');
      // Measure with the real font: the fallback's metrics differ slightly,
      // and a measurement taken mid-swap made this check flaky once.
      await page.evaluate(() => document.fonts.ready);
      const lines = await page.locator('.contact__address').evaluate((el) => el.getClientRects().length);
      expect(lines, `email wraps at ${width}px`).toBe(1);
      await ctx.close();
    }
  });

  test('forced colours (Windows High Contrast): selected states stay visible', async ({ browser }) => {
    const ctx = await browser.newContext({ forcedColors: 'active', colorScheme: 'dark' });
    const page = await ctx.newPage();
    await page.goto('/');
    const bg = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);
    // The default topic is checked; it must not look like the others.
    expect(await bg('.cform__chip input:checked + span')).not.toBe(await bg('.cform__chip input:not(:checked) + span'));
    // A traced project's button must not look like the others.
    const btn = page.locator('[data-proj="layerforge"]');
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(await bg('[data-proj="layerforge"]')).not.toBe(await bg('[data-proj="repoexplorer"]'));
    await ctx.close();
  });

  test('mobile menu opens, traps the page behind it, and closes with Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/');
    const btn = page.locator('[data-menu-toggle]');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#nav-sheet')).toBeVisible();
    expect(await page.locator('main').evaluate((el) => (el as HTMLElement).inert)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
  });

  test('contact form validates, then sends through EmailJS', async ({ page }) => {
    let payload: Record<string, any> | null = null;
    await page.route('https://api.emailjs.com/**', async (route) => {
      payload = route.request().postDataJSON();
      await route.fulfill({ status: 200, body: 'OK' });
    });
    await page.goto('/#contact');
    const form = page.locator('[data-contact]');
    await form.locator('button[type="submit"]').click();
    await expect(page.locator('#cf-name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#cf-email-err')).not.toBeEmpty();

    await page.fill('#cf-name', 'Test Recruiter');
    await page.fill('#cf-email', 'recruiter@example.com');
    await page.fill('#cf-message', 'Hello Sahil, this is an automated test message.');
    const mode = await form.getAttribute('data-mode');
    if (mode === 'mailto') {
      // Without EmailJS keys the form hands off to the visitor's mail app.
      await page.evaluate(() => {
        (window as any).__mailto = null;
        Object.defineProperty(window, 'location', { value: { set href(v: string) { (window as any).__mailto = v; } } });
      }).catch(() => {});
    }
    await form.locator('button[type="submit"]').click();
    if (mode === 'mailto') {
      await expect(page.locator('[data-status]')).toContainText('email app', { timeout: 5000 });
      return;
    }
    await expect(page.locator('[data-status]')).toContainText('Sent', { timeout: 5000 });
    if (mode === 'emailjs') {
      expect(payload).not.toBeNull();
      expect(payload!.template_params.from_email).toBe('recruiter@example.com');
      expect(payload!.template_params.from_name).toBe('Test Recruiter');
      expect(payload!.template_params.topic).toBe('Hiring');
    }
  });

  test('screenshots open centred in the lightbox and close with Escape', async ({ page }) => {
    await page.goto('/work/repoexplorer/');
    await page.locator('[data-zoom]').first().click();
    const dialog = page.locator('[data-lightbox]');
    await expect(dialog).toBeVisible();
    const box = (await dialog.boundingBox())!;
    const vw = page.viewportSize()!.width;
    expect(Math.abs(box.x + box.width / 2 - vw / 2)).toBeLessThan(4);
    await expect(page.locator('[data-lightbox-img]')).toHaveAttribute('src', /\S/);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('each page points to its own Open Graph image', async ({ page, request }) => {
    for (const [path, og] of [['/', '/og/home.png'], ['/work/layerforge/', '/og/layerforge.png'], ['/about/', '/og/about.png']]) {
      await page.goto(path);
      const url = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(url).toContain(og);
      expect((await request.get(og)).headers()['content-type']).toContain('image/png');
    }
  });

  test('reduced motion: no intro, content visible immediately', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    expect((await page.locator('html').getAttribute('class')) ?? '').not.toContain('intro');
    await expect(page.locator('.pf__title').first()).toBeVisible();
    const opacity = await page.locator('[data-reveal]').last().evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe('1');
    await ctx.close();
  });
});
