import { expect, Page, TestInfo } from '@playwright/test';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

for (const url of [process.env.E2E_BASE_URL ?? '', process.env.E2E_MAILPIT_URL ?? '']) {
  if (/example\.com/i.test(url)) throw new Error(`refusing a production target: ${url}`);
}

export interface Locale {
  code: 'en' | 'ar';
  prefix: '' | '/ar';
  dir: 'ltr' | 'rtl';
}
export const LOCALES: Locale[] = [
  { code: 'en', prefix: '', dir: 'ltr' },
  { code: 'ar', prefix: '/ar', dir: 'rtl' },
];
export const t = (l: Locale, en: string, ar: string) => (l.code === 'en' ? en : ar);

/** Viewports narrower than Tailwind's md (768px) use the mobile menu. */
export const isNarrow = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

/** The page must not scroll sideways (a common RTL/mobile layout bug). */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `page is ${scroll}px wide in a ${client}px viewport`).toBeLessThanOrEqual(client + 1);
}

export async function expectDocumentLocale(page: Page, l: Locale): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('lang', l.code);
  await expect(page.locator('html')).toHaveAttribute('dir', l.dir);
}

/** Full-page screenshot, attached to the report and kept under screenshots/<project>/. */
export async function snap(page: Page, info: TestInfo, name: string): Promise<void> {
  const dir = join(__dirname, 'screenshots', info.project.name);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true, animations: 'disabled' });
  await info.attach(name, { path: file, contentType: 'image/png' });
}

export const uniqueEmail = (who: string, info: TestInfo) =>
  `${who}-${info.project.name}-${Date.now().toString(36)}@staging.example.invalid`;

// ---------------------------------------------------------------- mail
function emlText(raw: string): string {
  return raw.split(/\r?\n--[^\r\n]+\r?\n/).map((p) => {
    const [head, ...rest] = p.split(/\r?\n\r?\n/);
    const body = rest.join('\n\n');
    if (/base64/i.test(head)) return Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8');
    if (/quoted-printable/i.test(head)) return body.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_, x) => String.fromCharCode(parseInt(x, 16)));
    return body;
  }).join('\n');
}

async function mailTexts(address: string): Promise<string[]> {
  if (process.env.E2E_MAILPIT_URL) {
    const headers = { Authorization: `Basic ${Buffer.from(process.env.E2E_MAILPIT_AUTH ?? '').toString('base64')}` };
    const list = await (await fetch(`${process.env.E2E_MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`, { headers })).json();
    const out: string[] = [];
    for (const m of list.messages ?? []) {
      const full = await (await fetch(`${process.env.E2E_MAILPIT_URL}/api/v1/message/${m.ID}`, { headers })).json();
      out.push(`${full.Text ?? ''}\n${full.HTML ?? ''}`);
    }
    return out;
  }
  const dir = process.env.E2E_MAIL_DIR;
  if (!dir) throw new Error('set E2E_MAIL_DIR or E2E_MAILPIT_URL');
  return readdirSync(dir).map((f) => readFileSync(join(dir, f), 'utf8')).filter((r) => r.toLowerCase().includes(address.toLowerCase())).map(emlText);
}

/** The token from the newest `<path>/<token>` link mailed to `address`. */
export async function mailedToken(address: string, path: string): Promise<string> {
  for (let i = 0; i < 30; i++) {
    for (const text of await mailTexts(address)) {
      const hit = new RegExp(`${path}/([A-Za-z0-9_-]+)`).exec(text);
      if (hit) return hit[1];
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`no ${path} link mailed to ${address}`);
}

// ---------------------------------------------------------------- portal sign-in under the rate limit
/** The portal's own message for HTTP 429 (sign-in is limited to 10 per minute per address). */
const RATE_LIMITED = /Too many attempts|محاولات كثيرة/;

/**
 * Clicks the portal sign-in button. The e2e suite signs in more than ten times a
 * minute from one address; when the portal answers with its rate-limit message,
 * wait out the minute once and click again. The limit itself stays as it is.
 */
export async function submitPortalSignIn(page: Page): Promise<void> {
  const submit = page.locator('button[type="submit"]');
  await submit.click();
  const alert = page.getByRole('alert');
  const limited = await alert.filter({ hasText: RATE_LIMITED }).waitFor({ timeout: 4000 }).then(() => true, () => false);
  if (!limited) return;
  await page.waitForTimeout(62_000);
  await submit.click();
}
