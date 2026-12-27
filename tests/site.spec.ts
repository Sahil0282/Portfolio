import { existsSync, readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/', '/work/', '/work/repoexplorer/', '/work/roadrakshak/', '/work/layerforge/', '/work/natter/', '/work/swipeclean/', '/about/'];

/** Collect console errors and uncaught exceptions for a page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

/** Scroll through the page so lazy images and the map have loaded. */
async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 300) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 50));
    }
    // Back by way of the projects, so the first one is in front again and the
    // others are put away, as they are for a visitor.
    document.querySelector('[data-bench]')?.scrollIntoView({ behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 200));
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(1300);
}

const IDS = ['repoexplorer', 'roadrakshak', 'layerforge'];

/** Puts a project in front, from its line on the rail. */
async function bring(page: Page, id: string) {
  await page.evaluate(() => document.querySelector('[data-bench]')!.scrollIntoView({ behavior: 'instant' }));
  await page.locator(`[data-bench] [data-tab][href="#${id}"]`).click();
  await expect(page.locator('[data-stage][data-on]')).toHaveId(id);
  await page.waitForTimeout(900);
}
/** Scrolls to a point in a project's turn: 0 it has arrived, 1 the next one has. */
const turn = (page: Page, k: number, at: number) =>
  page.evaluate(([k, at]) => {
    const el = document.querySelector<HTMLElement>('[data-bench]')!;
    const units = Number(getComputedStyle(el).getPropertyValue('--units'));
    scrollTo({ top: el.offsetTop + ((el.offsetHeight - innerHeight) * (k + at)) / units, behavior: 'instant' });
  }, [k, at]);
/** Scrolls to a point along the drum's turn, 0 to 1. */
const spin = (page: Page, at: number) =>
  page.evaluate((at) => {
    const el = document.querySelector<HTMLElement>('[data-drum]')!;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * at, behavior: 'instant' });
  }, at);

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

  for (const path of ['/', '/about/', '/work/repoexplorer/']) {
    test(`${path} passes axe in the dark as well`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: 'dark' });
      const page = await ctx.newPage();
      await page.goto(path);
      await revealAll(page);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const summary = axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
      expect(summary, summary.join('\n')).toEqual([]);
      await ctx.close();
    });
  }

  test('unknown routes return the designed 404', async ({ page }) => {
    const res = await page.goto('/this-does-not-exist/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('opaque');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test.describe('projects under this domain', () => {
  const { rewrites, headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { rewrites: { source: string; destination: string }[]; headers: { source: string }[] };
  const paths = [...new Set(rewrites.map((r) => r.source.split('/')[1]))];

  test('each path is passed on whole, and to the same path there', () => {
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) {
      const to = Object.fromEntries(rewrites.filter((r) => r.source.split('/')[1] === p).map((r) => [r.source, new URL(r.destination)]));
      expect(Object.keys(to).sort()).toEqual([`/${p}`, `/${p}/(.*)`]); // ":path*" would miss the bare slash
      expect(to[`/${p}`].protocol).toBe('https:');
      expect(to[`/${p}`].pathname).toBe(`/${p}`);
      expect(to[`/${p}/(.*)`].href).toBe(`${to[`/${p}`].href}/$1`);
      expect(headers.map((h) => h.source)).toContain(`/${p}/(.*)`);
    }
  });

  test('no path hides a page or a file of the portfolio', () => {
    // Vercel serves its own files first, so a clash would hide the project.
    for (const p of paths) for (const own of [`dist/${p}`, `dist/${p}.html`, `public/${p}`]) expect(existsSync(own), own).toBe(false);
  });

  test('every link into this domain leads to a page or a project', async ({ page, request }) => {
    for (const path of PAGES) {
      await page.goto(path);
      for (const href of await page.$$eval('a[href^="https://www.sahildhawane.in/"]', (as) => as.map((a) => (a as HTMLAnchorElement).href))) {
        const { pathname } = new URL(href);
        if (!paths.includes(pathname.split('/')[1])) expect((await request.get(pathname)).status(), href).toBe(200);
      }
      // Nobody is sent to an address that now has a path here.
      const old = rewrites.map((r) => new URL(r.destination).hostname);
      expect(await page.$$eval('a[href]', (as, old) => as.map((a) => (a as HTMLAnchorElement).hostname).filter((h) => old.includes(h)), old)).toEqual([]);
    }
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

  test('scrolling alone shows every project and every layer, nothing pressed', async ({ page }) => {
    test.slow();
    await page.goto('/');
    await page.evaluate(() => document.querySelector('[data-bench]')!.scrollIntoView({ behavior: 'instant' }));
    const seen: string[] = [];
    const end = await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>('[data-bench]')!;
      return el.offsetTop + el.offsetHeight - innerHeight;
    });
    for (let y = await page.evaluate(() => scrollY); y < end; y += 40) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
      await page.waitForTimeout(40);
      const now = await page.evaluate(() => {
        const s = document.querySelector('[data-stage][data-on]')!;
        const li = s.querySelector('[data-read]');
        return li ? `${s.id}: ${li.querySelector('.st__pull')!.textContent}` : s.id;
      });
      if (seen.at(-1) !== now) seen.push(now);
    }
    const layers = await page.$$eval('[data-stage]', (all) => all.flatMap((s) => [...s.querySelectorAll('.st__pull')].map((b) => `${s.id}: ${b.textContent}`)));
    expect(layers.length).toBeGreaterThanOrEqual(12);
    expect(seen.filter((x) => x.includes(':'))).toEqual(layers);
    expect([...new Set(seen.map((x) => x.split(':')[0]))]).toEqual([...IDS, 'more-projects']);
  });

  test('the projects take a set distance, however many there are', async ({ page, isMobile }) => {
    await page.goto('/');
    const read = () =>
      page.locator('[data-bench]').evaluate((el) => {
        const screens = (n: number) => ((el as HTMLElement).style.setProperty('--units', String(n)), (el as HTMLElement).offsetHeight / innerHeight);
        const now = (el as HTMLElement).offsetHeight / innerHeight;
        return { now, five: screens(4.82), most: screens(5.45) };
      });
    const { now, five, most } = await read();
    expect(now).toBeLessThan(isMobile ? 5.8 : 5.05);
    expect(five).toBeCloseTo(isMobile ? 5.7 : 5, 1);
    expect(most).toBeCloseTo(five, 2);
  });

  test('a project arrives upright, comes apart, and leaves sideways', async ({ page, isMobile }) => {
    await page.goto('/');
    const stage = page.locator('#roadrakshak');
    const plate = stage.locator(isMobile ? '.st__layer:nth-child(2) .st__plate' : '[data-front]');
    const box = () => plate.evaluate((el) => {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      const x = new DOMMatrix(getComputedStyle(el.closest('.st__slot')!).transform).e / innerWidth;
      return { upright: Math.abs(m.b) < 0.001 && Math.abs(m.c) < 0.001, x: Math.round(x * 10) / 10 + 0 };
    });
    await turn(page, 0, 0.6);
    await expect.poll(async () => (await box()).x).toBeGreaterThan(0.9);
    await turn(page, 1, 0.05);
    await expect.poll(box).toEqual({ upright: true, x: 0 });
    await turn(page, 1, 0.65);
    await expect.poll(box).toEqual({ upright: false, x: 0 });
    for (const name of await stage.locator('.st__label').all()) await expect(name).toHaveCSS('opacity', '1');
    await turn(page, 2, 0.05);
    await expect.poll(async () => (await box()).x).toBeLessThan(-0.9);
    await expect(page.locator('[data-stage][data-on]')).toHaveId('layerforge');
  });

  test('scrolling is followed by the browser, not by a script', async ({ page }) => {
    // The CSS minifier once folded the timeline into the shorthand, which
    // browsers drop: it worked in dev and stood still in the build.
    await page.goto('/');
    for (const sel of ['#repoexplorer .st__layer:nth-child(2) .st__plate', '#repoexplorer .st__slot', '[data-reel]']) {
      const timelines = await page.locator(sel).first().evaluate((el) => el.getAnimations().map((a) => a.timeline?.constructor.name));
      expect(timelines, sel).toContain('ViewTimeline');
    }
  });

  test('a project can also be reached from its name, a link, or the Tab key', async ({ page, isMobile }) => {
    await page.goto('/');
    const on = page.locator('[data-stage][data-on]');
    await bring(page, 'roadrakshak');
    await expect(page.locator('[data-tab][href="#roadrakshak"]')).toHaveAttribute('aria-current', 'true');
    expect(new URL(page.url()).hash).toBe('#roadrakshak');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.locator('.hero__item[href="#layerforge"]').evaluate((a: HTMLElement) => a.click());
    await expect(on).toHaveId('layerforge');
    await expect(page.locator('#st-layerforge')).toBeInViewport();
    await page.goto('/work/');
    await page.goto('/#roadrakshak');
    await expect(on).toHaveId('roadrakshak');
    await expect(page.locator('#st-roadrakshak')).toBeInViewport();
    // Tabbing into something out of sight brings it there, ready to use.
    await page.locator('.lf [role="tab"]').first().focus();
    await expect(on).toHaveId('layerforge');
    await expect(page.locator('.lf [role="tab"]').first()).toBeInViewport();
    if (!isMobile) {
      await turn(page, 0, 0.7);
      await page.locator('.rx__cite').first().focus();
      await expect(page.locator('#repoexplorer')).not.toHaveAttribute('data-tilt', '');
    }
  });

  test('a layer can be pulled out and read, then put back', async ({ page }) => {
    await page.goto('/');
    await turn(page, 1, 0.65);
    await page.waitForTimeout(500);
    const layer = page.locator('#roadrakshak [data-layer]').nth(2);
    const button = layer.getByRole('button', { name: 'The scoring engine' });
    const flat = () => layer.locator('.st__plate').evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).b) < 0.001);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(flat).toBe(true);
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(flat).toBe(false);
  });

  test('open, nothing overlaps or runs off common screens', async ({ page, isMobile }) => {
    test.slow();
    const sizes = isMobile ? [[360, 640], [390, 664], [412, 839], [806, 900]] : [[1024, 700], [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1300]];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const [k, id] of IDS.entries()) {
        // Upright: the working part fits on its plate.
        await turn(page, k, 0.05);
        await page.waitForTimeout(200);
        const cut = await page.locator(`#${id} .st__front .ex`).evaluate((el) => {
          const face = el.closest('.st__face')!.getBoundingClientRect();
          return [...el.querySelectorAll('p, button, input, canvas, pre')]
            .filter((e) => !e.closest('.rx__code') && getComputedStyle(e).visibility === 'visible' && e.getClientRects().length)
            .filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > face.bottom + 1 || r.top < face.top - 1 || r.right > face.right + 1; })
            .map((e) => e.className || e.tagName);
        });
        expect(cut, `${id} working part at ${width}x${height}`).toEqual([]);

        await turn(page, k, 0.65);
        await page.waitForTimeout(250);
        const bad = await page.locator(`#${id}`).evaluate((el, small) => {
          const out: string[] = [];
          const box = (e: Element) => e.getBoundingClientRect();
          const rail = box(document.querySelector('.bench__rail')!);
          const labels = [...el.querySelectorAll(small ? '.st__name' : '.st__label')].map(box);
          labels.forEach((r, i) => {
            if (r.right > innerWidth || r.bottom > rail.top) out.push(`label ${i} off screen`);
            if (i && r.top < labels[i - 1].bottom - 1) out.push(`label ${i} overlaps the one above by ${labels[i - 1].bottom - r.top}`);
          });
          if (labels[0].top < box(el.querySelector('.st__side')!).bottom) out.push('first label runs into the links');
          const plates = [...el.querySelectorAll(small ? '.st__plate' : '[data-front], .st__layer:not(:first-child) .st__plate')];
          if (box(plates[0]).left < -8) out.push('plate off the left edge');
          if (box(plates.at(-1)!).bottom > rail.bottom) out.push('last plate off the bottom');
          if (small) {
            const say = [...el.querySelectorAll('.st__what')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); });
            if (Math.max(...say.map((r) => r.bottom)) > rail.top + 4) out.push('a sentence runs into the rail');
            if (box(plates.at(-1)!).bottom > say[0].top) out.push('last plate covers the sentence');
          }
          // The top plate must not cover the end of the question.
          const q = document.createRange();
          q.selectNodeContents(el.querySelector('.st__q')!);
          const r = q.getBoundingClientRect();
          const front = el.querySelector(small ? '.st__plate' : '[data-front]') as HTMLElement;
          front.style.pointerEvents = 'auto';
          for (const x of [r.left + 4, r.left + r.width / 2, r.right - 6]) if (document.elementFromPoint(x, r.top + r.height / 2)?.closest('[data-front], .st__plate')) out.push('plate covers the question');
          front.style.pointerEvents = '';
          return out;
        }, isMobile);
        expect(bad, `${id} at ${width}x${height}`).toEqual([]);
        if (isMobile) continue;
        await page.locator(`#${id} .st__pull`).nth(1).click();
        await page.waitForTimeout(800);
        const clear = await page.locator(`#${id}`).evaluate((el) => {
          const plate = el.querySelector('[data-out] .st__plate')!.getBoundingClientRect();
          return { left: plate.left >= 0, right: plate.right <= el.querySelector('.st__label')!.getBoundingClientRect().left };
        });
        expect(clear, `${id} layer pulled out at ${width}x${height}`).toEqual({ left: true, right: true });
        await page.keyboard.press('Escape');
      }
    }
  });

  test('RepoExplorer exhibit: each number marks the lines behind it', async ({ page }) => {
    await page.goto('/');
    const marked = page.locator('.rx__line.is-on');
    await expect(marked).toHaveCount(9);
    const third = page.locator('.rx__cite').nth(2);
    await third.click();
    await expect(third).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.rx__cite[aria-pressed="true"]')).toHaveCount(1);
    await expect(marked).toHaveCount(12);
    await expect(marked.first()).toHaveAttribute('data-n', '146');
    await expect(page.locator('[data-rx-lines]')).toHaveText('lines 146–157 marked');
  });

  test('RoadRakshak exhibit: the slider counts and lights the roads, by keyboard too', async ({ page }) => {
    await page.goto('/');
    await bring(page, 'roadrakshak');
    const range = page.locator('[data-rr-range]');
    await range.scrollIntoViewIfNeeded();
    // It has just shown what it does, and is back where it started.
    await expect(page.locator('.rr__out')).toContainText('221 of 16,312', { timeout: 8000 });
    await range.focus();
    await page.keyboard.press('End');
    await expect(page.locator('[data-rr-count]')).toHaveText('16,312');
    // The map really is drawn: some of its pixels are signal orange.
    const lit = () =>
      page.locator('[data-rr-canvas]').evaluate((c: HTMLCanvasElement) => {
        const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
        let n = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i] > 240 && data[i + 1] > 110 && data[i + 1] < 165 && data[i + 2] < 90) n++;
        return n;
      });
    await expect.poll(lit).toBeGreaterThan(1000);
    const all = await lit();
    await page.keyboard.press('Home');
    await expect(page.locator('[data-rr-count]')).toHaveText('1');
    await expect.poll(lit).toBeLessThan(all / 10);
  });

  test('RoadRakshak exhibit: says so when the map fails, and can try again', async ({ page }) => {
    let fail = true;
    await page.route('**/roads.bin', (route) => (fail ? route.abort() : route.continue()));
    await page.goto('/');
    await bring(page, 'roadrakshak');
    const missing = page.locator('[data-rr-missing]');
    await expect(missing).toBeVisible();
    fail = false;
    await missing.getByRole('button').click();
    await expect(missing).toBeHidden();
  });

  test('LayerForge exhibit: findings are tabs, with arrow keys', async ({ page }) => {
    await page.goto('/');
    await bring(page, 'layerforge');
    const tabs = page.locator('.lf [role="tab"]');
    await tabs.first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel', { name: /deleted too late/ })).toBeVisible();
    await expect(page.locator('.lf__seg.is-on')).toHaveAttribute('data-seg', 'ghost');
    await page.keyboard.press('End');
    await expect(page.locator('.lf__panel[data-on]')).toContainText('sk_liv…');
  });

  test('scrolling turns the drum past every skill, and each says what it did', async ({ page }) => {
    test.slow();
    await page.goto('/');
    const count = await page.locator('[data-skill]').count();
    expect(count).toBeGreaterThan(20);
    const seen: number[] = [];
    for (let i = 0; i < count; i++) {
      await spin(page, 0.03 + (0.94 * i) / (count - 1));
      await expect(page.locator('[data-skill][data-on]')).toHaveAttribute('data-skill', String(i));
      // The slat that faces you is the one being talked about.
      const front = await page.locator('[data-reel]').evaluate((reel) => {
        const m = new DOMMatrix(getComputedStyle(reel).transform);
        const n = Number(getComputedStyle(reel).getPropertyValue('--n'));
        return ((((Math.atan2(m.m23, m.m22) * n) / (2 * Math.PI)) % n) + n) % n;
      });
      expect(Math.min(Math.abs(front - i), Math.abs(front - i - (await page.locator('.slat').count())))).toBeLessThan(0.2);
      seen.push(i);
    }
    const says = await page.$$eval('.say', (lis) => lis.map((li) => ({ name: li.querySelector('.say__name')!.firstChild!.textContent!.trim(), uses: li.querySelectorAll('.say__use').length, text: li.querySelector('.say__use')!.textContent!.trim().length })));
    for (const x of says) expect(x.uses && x.text > 20, x.name).toBeTruthy();
    expect(await page.$$eval('[data-slat]', (all) => all.map((x) => x.querySelector('b')!.textContent))).toEqual(says.map((x) => x.name));
  });

  test('landing further down and scrolling back up finds everything in its place', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.querySelector('#recognition')!.scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(300);
    await page.goto('/about/');
    await page.goBack();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(3000);
    const nudge = (sel: string, edge: 'top' | 'bottom', px: number) =>
      page.evaluate(([sel, edge, px]) => {
        const r = document.querySelector(sel as string)!.getBoundingClientRect();
        scrollTo({ top: scrollY + (edge === 'top' ? r.top - innerHeight : r.bottom) + (px as number), behavior: 'instant' });
      }, [sel, edge, px] as const);
    // Just the end of each section in sight, coming from below.
    await nudge('[data-drum]', 'bottom', -200);
    await expect(page.locator('[data-skill]').last()).toHaveAttribute('data-on', '');
    await nudge('[data-bench]', 'bottom', -200);
    await expect(page.locator('[data-stage][data-on]')).toHaveId('more-projects');
    await expect(page.locator('#more-projects')).toHaveCSS('opacity', '1');
    // And just the start, jumped to from the end.
    await nudge('[data-drum]', 'top', 200);
    await expect(page.locator('[data-skill][data-on]')).toHaveAttribute('data-skill', '0');
    await nudge('[data-bench]', 'top', 200);
    await expect(page.locator('[data-stage][data-on]')).toHaveId(IDS[0]);
  });

  test('every skill can be scanned at once, with the one in front marked', async ({ page, isMobile }) => {
    await page.goto('/');
    await spin(page, 0.4);
    const list = page.locator(isMobile ? '.drum__below .index' : '.drum__beside .index');
    if (isMobile) await list.scrollIntoViewIfNeeded();
    await expect(list).toBeInViewport();
    const onDrum = await page.$$eval('[data-slat] b', (all) => all.map((b) => b.textContent));
    const listed = await list.locator('dd span').allTextContents();
    for (const name of [...onDrum, 'SQL', 'MongoDB', 'OOP']) expect(listed).toContain(name);
    // Everything on the drum says what it is for.
    for (const say of await page.locator('.say').all()) expect((await say.locator('.say__use').first().textContent())!.trim().length).toBeGreaterThan(20);
    for (const name of ['Claude Code', 'Codex', 'MCP', 'Flutter']) expect(listed).toContain(name);
    for (const name of ['Swift', 'SwiftUI', 'Dart', 'Firebase']) expect(listed).not.toContain(name);
    if (!isMobile) await expect(list.locator('[data-on]')).toHaveText(await page.locator('.say[data-on] .say__name').evaluate((el) => el.firstChild!.textContent!.trim()));
  });

  test('each project shows what it does when it arrives, once, and stops when touched', async ({ page }) => {
    await page.goto('/');
    await turn(page, 1, 0.04);
    const range = page.locator('[data-rr-range]');
    await expect.poll(() => range.inputValue().then(Number), { intervals: [60] }).toBeGreaterThan(50);
    await expect.poll(() => range.inputValue(), { timeout: 8000 }).toBe('40');
    await turn(page, 2, 0.04);
    const second = page.locator('.lf [role="tab"]').nth(1);
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await page.locator('.lf [role="tab"]').nth(2).click();
    await page.waitForTimeout(2600);
    await expect(page.locator('.lf [role="tab"]').nth(2)).toHaveAttribute('aria-selected', 'true');
  });

  test('the side projects come last, share one slide, and play by themselves', async ({ page }) => {
    await page.goto('/');
    const slide = page.locator('#more-projects');
    await turn(page, IDS.length, 0.05);
    await expect(page.locator('[data-stage][data-on]')).toHaveId('more-projects');
    await expect(slide.getByRole('heading', { level: 4 })).toHaveText(['Natter', 'SwipeClean']);
    for (const link of await slide.locator('.side__links a').all()) await expect(link).toBeInViewport({ ratio: 1 });
    // The one taken twice ends up in the Bin, and the last message arrives.
    await expect(slide.locator('[data-sc-bin]')).toHaveText('1 in the Bin, 1.8 MB', { timeout: 9000 });
    await expect(slide.locator('.nt__row').last()).toBeVisible();
    await expect(slide.locator('[data-nt-list]')).toContainText('saturday 7pm');
    await page.goto('/work/');
    await expect(page.locator('.wi__name')).toHaveText(['RepoExplorer', 'RoadRakshak', 'LayerForge', 'Natter', 'SwipeClean']);
  });

  test('every slide passes axe while it is on screen, in both themes', async ({ browser }) => {
    test.slow();
    for (const colorScheme of ['light', 'dark'] as const) {
      const ctx = await browser.newContext({ colorScheme });
      const page = await ctx.newPage();
      await page.goto('/');
      for (const [k, at] of [[0, 0.05], [1, 0.65], [2, 0.65], [3, 0.2]] as const) {
        await turn(page, k, at);
        await page.waitForTimeout(700);
        const axe = await new AxeBuilder({ page }).include('[data-stage][data-on]').withTags(['wcag2a', 'wcag2aa']).analyze();
        const summary = axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join(' | ')}`);
        expect(summary, `slide ${k}, ${colorScheme}: ${summary.join('\n')}`).toEqual([]);
      }
      await ctx.close();
    }
  });

  test('SwipeClean: left keeps, right deletes, a small nudge does neither, and undo undoes', async ({ page }) => {
    await page.goto('/');
    await turn(page, IDS.length, 0.05);
    const phone = page.locator('[data-sc]');
    const left = phone.locator('[data-sc-left]');
    const bin = phone.locator('[data-sc-bin]');
    await phone.locator('[data-sc-do="keep"]').click(); // touching it stops the show
    await expect(left).toHaveText('25');
    const swipe = async (dx: number, steps = 8) => {
      const b = (await phone.locator('[data-sc-deck]').boundingBox())!;
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx * b.width, y, { steps });
      await page.waitForTimeout(120);
      await page.mouse.up();
    };
    await swipe(0.6);
    await expect(left).toHaveText('24');
    await expect(bin).toContainText('1 in the Bin');
    await swipe(-0.6);
    await expect(left).toHaveText('23');
    await expect(bin).toContainText('1 in the Bin');
    await swipe(0.08, 12);
    await expect(left).toHaveText('23');
    const undo = phone.getByRole('button', { name: 'Undo' });
    await undo.click();
    await undo.click();
    await expect(left).toHaveText('25');
    await expect(bin).toHaveText('Bin is empty');
  });

  test('Natter: a message goes from Sending to Sent to Seen', async ({ page }) => {
    await page.goto('/');
    await turn(page, IDS.length, 0.05);
    const chat = page.locator('[data-nt]');
    const send = chat.getByRole('button', { name: 'Send the next message' });
    // Each state only lasts a moment, so they are written down as they come.
    await chat.evaluate((el) => {
      const seen: string[] = ((window as any).__states = []);
      new MutationObserver(() => {
        const now = el.querySelector('.nt__row:last-child .nt__state')?.textContent ?? '';
        if (now && seen.at(-1) !== now) seen.push(now);
      }).observe(el, { subtree: true, childList: true, characterData: true });
    });
    await send.click();
    const mine = chat.locator('.nt__row').last();
    await expect(mine).toContainText('perfect. bring an appetite');
    await expect(mine.locator('.nt__state')).toHaveText('Seen');
    expect((await page.evaluate(() => (window as any).__states as string[])).slice(-3)).toEqual(['Sending…', 'Sent', 'Seen']);
    await expect(send).toBeEnabled();
    await send.click();
    await expect(chat.locator('.nt__state')).toHaveCount(1);
    await expect(chat.locator('.nt__row').last()).toContainText('and an umbrella');
    await expect(chat.locator('.nt__state')).toHaveText('Seen');
    await expect(send).toBeDisabled();
  });

  test('what you type in the contact form can be read, in both themes', async ({ browser }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      const ctx = await browser.newContext({ colorScheme });
      const page = await ctx.newPage();
      await page.goto('/#contact');
      for (const id of ['#cf-name', '#cf-email', '#cf-message']) {
        const ratio = await page.locator(id).evaluate((el) => {
          const px = (c: string) => {
            const x = document.createElement('canvas').getContext('2d')!;
            x.fillStyle = c;
            x.fillRect(0, 0, 1, 1);
            return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          };
          const lum = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
          const [a, b] = [lum(px(getComputedStyle(el).color)), lum(px(getComputedStyle(el).backgroundColor))].sort((m, n) => n - m);
          return (a + 0.05) / (b + 0.05);
        });
        expect(ratio, `${id} in ${colorScheme}`).toBeGreaterThan(7);
      }
      await ctx.close();
    }
  });

  test('the drum: a group can be jumped to, and it never grows past its limit', async ({ page }) => {
    await page.goto('/');
    await spin(page, 0);
    await page.locator('[data-drum] [data-tab][href="#skills-tools"]').click();
    await expect(page.locator('[data-skill][data-on] .say__name')).toContainText('Docker');
    await expect(page.locator('[data-drum] [data-tab][href="#skills-tools"]')).toHaveAttribute('aria-current', 'true');
    const many = await page.locator('[data-drum]').evaluate((el) => {
      (el as HTMLElement).style.setProperty('--count', '200');
      return (el as HTMLElement).offsetHeight / innerHeight;
    });
    expect(many).toBeCloseTo(2.5, 1);
  });

  test('no slat is too small for its name, and no story runs off', async ({ page, isMobile }) => {
    for (const [width, height] of isMobile ? [[360, 640], [390, 664], [806, 900]] : [[1024, 700], [1280, 720], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      await spin(page, 0.5);
      const bad = await page.evaluate(() => {
        const rail = document.querySelector('.drum__rail')!.getBoundingClientRect().top;
        return [
          ...[...document.querySelectorAll<HTMLElement>('.slat')].filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => `${s.textContent!.trim()} on its slat`),
          ...[...document.querySelectorAll<HTMLElement>('.say')].filter((s) => {
            const r = document.createRange();
            r.selectNodeContents(s);
            const b = r.getBoundingClientRect();
            return b.bottom > rail + 6 || b.right > innerWidth;
          }).map((s) => `${s.textContent!.trim().slice(0, 30)}: story`),
        ];
      });
      expect(bad, `at ${width}x${height}`).toEqual([]);
    }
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
      expect(body, `${path}: body text colour in print`).toBe('rgb(21, 24, 26)');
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
        // Nothing hides behind the scrolling: every project and skill is there.
        if (path === '/') {
          for (const id of IDS) await expect(page.locator(`#st-${id}`)).toBeVisible();
          for (const skill of await page.locator('.say').all()) await expect(skill).toBeVisible();
        }
        // Live clocks need script; without it they'd show a "—" placeholder.
        await expect(page.locator('time[data-clock]:visible')).toHaveCount(0);
      }
      // Enlarge is a real link to the full-size image.
      await page.goto('/work/roadrakshak/');
      expect(await page.locator('.cs-zoom').getAttribute('href')).toMatch(/\.(webp|png|avif)$/);
      await ctx.close();
    }
  });

  test('"Increase contrast" strengthens secondary text', async ({ browser }) => {
    const read = async (contrast: 'more' | 'no-preference') => {
      const ctx = await browser.newContext({ contrast, colorScheme: 'light' });
      const page = await ctx.newPage();
      await page.goto('/');
      const color = await page.locator('.tl__where').first().evaluate((el) => getComputedStyle(el).color);
      await ctx.close();
      return color;
    };
    expect(await read('more')).not.toBe(await read('no-preference'));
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
    for (const title of await page.locator('.st__title').all()) await expect(title).toBeVisible();
    for (const skill of await page.locator('.say').all()) await expect(skill).toHaveCSS('opacity', '1');
    await expect(page.locator('.rc__rank').last()).toBeVisible();
    await ctx.close();
  });
});
