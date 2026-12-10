import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests against a RUNNING site:
 *   E2E_BASE_URL   http://localhost:4200 (local dev server) or the Railway staging URL
 *   E2E_SITE_USER / E2E_SITE_PASSWORD   staging's HTTP basic auth (optional)
 *   E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD   a website admin
 *   E2E_MAIL_DIR or E2E_MAILPIT_URL + E2E_MAILPIT_AUTH   where vendor e-mails land
 * See tests/e2e/README.md. Production URLs are refused (helpers.ts).
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:4200';
const httpCredentials = process.env.E2E_SITE_USER
  ? { username: process.env.E2E_SITE_USER, password: process.env.E2E_SITE_PASSWORD ?? '' }
  : undefined;

export default defineConfig({
  testDir: './specs',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: Number(process.env.E2E_WORKERS ?? 2),
  retries: 0,
  reporter: [['list'], ['html', { outputFolder: 'report', open: 'never' }], ['json', { outputFile: 'report/results.json' }]],
  use: {
    baseURL,
    httpCredentials,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet-webkit', use: { ...devices['iPad (gen 7)'] } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
});
