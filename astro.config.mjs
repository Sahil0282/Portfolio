// @ts-check
import { defineConfig } from 'astro/config';

// Static, zero-JS-by-default output. See SPEC.md §9.
// - Small stylesheets are inlined into <head> to avoid render-blocking (helps LCP).
// - No integrations: no UI framework, no Tailwind, no animation lib.
export default defineConfig({
  output: 'static',
  site: 'https://example.com', // [TODO: set custom domain or the vercel.app URL]
  build: {
    // Inline all CSS into <head>: single page, ~3KB gzip — removes the one
    // render-blocking stylesheet request and helps LCP. (SPEC.md §10)
    inlineStylesheets: 'always',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
});
