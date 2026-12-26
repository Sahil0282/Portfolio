// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

/**
 * The public URL of the site. Used for canonical links, Open Graph image URLs,
 * the sitemap and robots.txt. Resolution order:
 *   1. SITE_URL           — set this once you have a custom domain
 *   2. Vercel             — VERCEL_PROJECT_PRODUCTION_URL (set automatically)
 *   3. Netlify            — URL (set automatically)
 *   4. local fallback     — http://localhost:4321
 */
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  process.env.URL ||
  'http://localhost:4321';

const fontDir = './src/assets/fonts';

export default defineConfig({
  site,
  output: 'static',
  // Directory output (/work/layerforge/index.html) is served as-is by Vercel,
  // Netlify, Cloudflare and GitHub Pages. Internal links always end in "/";
  // 'ignore' keeps file endpoints like /og/home.png and /robots.txt exact.
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  devToolbar: { enabled: false },
  image: {
    // Screenshots are big PNGs; Astro emits AVIF/WebP at the widths we ask for.
    responsiveStyles: false,
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Mona Sans',
      cssVariable: '--font-text',
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
      options: {
        variants: [{ src: [`${fontDir}/mona.woff2`], weight: '400 700', stretch: '100% 116%', style: 'normal' }],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      options: {
        variants: [{ src: [`${fontDir}/jetbrains-mono.woff2`], weight: '400 600', style: 'normal' }],
      },
    },
  ],
});
