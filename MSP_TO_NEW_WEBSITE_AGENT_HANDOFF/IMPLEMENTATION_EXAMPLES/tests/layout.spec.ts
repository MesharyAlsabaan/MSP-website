import { expect, test } from '@playwright/test';
import { expectDocumentLocale, expectNoHorizontalOverflow, LOCALES, snap } from '../helpers';

/** Public pages: they load, carry the right language and direction, fit the viewport. */
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'about', path: '/about' },
  { name: 'services', path: '/services' },
  { name: 'service-architecture', path: '/services/architectural-design' },
  { name: 'projects', path: '/projects' },
  { name: 'project-detail', path: '/projects/<a-published-slug>' },
  { name: 'team', path: '/team' },
  { name: 'blog', path: '/blog' },
  { name: 'contact', path: '/contact' },
  { name: 'faq', path: '/faq' },
  { name: 'careers', path: '/careers' },
  { name: 'vendors-login', path: '/vendors' },
  { name: 'vendors-register', path: '/vendors/register' },
];

for (const l of LOCALES) {
  test.describe(`layout (${l.code})`, () => {
    for (const p of PAGES) {
      test(`${p.name}: loads, ${l.dir}, no sideways scroll`, async ({ page }, info) => {
        const path = `${l.prefix}${p.path === '/' && l.prefix ? '' : p.path}` || '/';
        const res = await page.goto(path);
        expect(res?.status(), `HTTP status of ${path}`).toBeLessThan(400);
        await expectDocumentLocale(page, l);
        const h1 = page.locator('h1').first();
        await expect(h1).toBeVisible();
        expect(await h1.evaluate((e) => getComputedStyle(e).direction)).toBe(l.dir);
        await page.waitForLoadState('networkidle');
        await expectNoHorizontalOverflow(page);
        await snap(page, info, `${l.code}-${p.name}`);
      });
    }
  });
}
