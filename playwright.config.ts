import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end checks against the production build.
 *   npm test            build, then serve dist/ and run everything
 *   npm run test:only   re-run against the existing dist/
 * First run on a new machine: `npx playwright install chromium`.
 */
const PORT = 4329;

export default defineConfig({
  testDir: 'tests',
  outputDir: 'tests/.artifacts',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    // Serves the already-built dist/ (npm test builds first). --ignore-lock
    // lets it start even if an earlier preview server left its lock file.
    command: `npx astro preview --host 127.0.0.1 --port ${PORT} --ignore-lock`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
